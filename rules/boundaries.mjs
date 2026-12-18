import ts from "typescript";
import fs from "node:fs";
import { posix as path } from "node:path";
import { pathToFileURL } from "node:url";

// Each owner has one public entry. Private files can grow without editing this table.
const entries = new Map([
  ["app", "app/main.ts"],
  ["run", "run/advance.ts"]
]);
const owner = file => file.split("/")[0];
const domain = file => file === "run/domain.ts" || file.startsWith("run/domain/");

function permitted(from, to) {
  if (domain(from)) return domain(to);
  if (owner(from) === owner(to)) return true;
  return from === entries.get("app") && to === entries.get("run");
}

function inspect(file, source, edges, problems) {
  if (!entries.has(owner(file)) || !/^(?:[a-zA-Z][\w-]*\/)+[a-zA-Z][\w-]*\.ts$/.test(file)) {
    problems.push("Unregistered source " + file + ". Use an owned folder and a .ts module.");
    return;
  }
  const src = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  function reject(node, why) {
    const { line } = src.getLineAndCharacterOfPosition(node.getStart(src));
    problems.push(file + ":" + (line + 1) + " " + why);
  }
  function edge(node, literal) {
    if (!literal || !ts.isStringLiteralLike(literal)) {
      return reject(node, "Use a literal module path.");
    }
    const spec = literal.text;
    // Node resolves ESM as URLs. Reject encoded separators, suffixes and aliases.
    if (!/^(?:\.\/|(?:\.\.\/)+)(?:[a-zA-Z][\w-]*\/)*[a-zA-Z][\w-]*\.js$/.test(spec)) {
      return reject(node, "Forbidden import " + spec + ". Use a direct relative .js path.");
    }
    const target = path.join(path.dirname(file), spec).replace(/\.js$/, ".ts");
    if (!permitted(file, target)) {
      return reject(node, "Forbidden import " + spec + ". Use the public run operation in app/main.ts.");
    }
    if (!edges.has(target)) return reject(node, "Missing target " + target);
    edges.get(file).add(target);
  }
  function visit(n) {
    if (ts.isImportDeclaration(n) || (ts.isExportDeclaration(n) && n.moduleSpecifier)) {
      edge(n, n.moduleSpecifier);
    } else if (ts.isImportTypeNode(n)) {
      edge(n, n.argument.literal);
    } else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) {
      edge(n, n.arguments[0]);
    } else if (ts.isImportEqualsDeclaration(n) || (ts.isIdentifier(n) && n.text === "require")) {
      reject(n, "CommonJS is outside this graph. Use ESM.");
    }
    ts.forEachChild(n, visit);
  }
  if (src.referencedFiles.length || src.typeReferenceDirectives.length || src.libReferenceDirectives.length) {
    problems.push(file + " cannot add ambient references.");
  }
  visit(src);
}

export function check(sources) {
  const problems = [];
  const edges = new Map(Array.from(sources.keys(), file => [file, new Set()]));
  for (const file of entries.values()) if (!edges.has(file)) problems.push("Missing entry " + file);
  for (const [file, source] of sources) inspect(file, source, edges, problems);

  const done = new Set();
  const stack = new Set();
  function walk(file) {
    if (done.has(file)) return;
    if (stack.has(file)) {
      problems.push("Dependency cycle: " + [...stack, file].join(" -> "));
      return;
    }
    stack.add(file);
    for (const target of edges.get(file)) walk(target);
    stack.delete(file);
    done.add(file);
  }
  for (const file of edges.keys()) walk(file);
  return problems;
}

function readSources(root, files = new Map(), cursor = "") {
  for (const item of fs.readdirSync(path.join(root, cursor), { withFileTypes: true })) {
    const file = path.join(cursor, item.name);
    if (item.isDirectory()) readSources(root, files, file);
    else if (item.isFile()) files.set(file, fs.readFileSync(path.join(root, file), "utf8"));
    else throw new Error("Unexpected source entry " + file);
  }
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!fs.lstatSync("src").isDirectory()) throw new Error("Expected a source directory.");
  const sources = readSources("src");
  const problems = check(sources);
  if (problems.length) throw new Error(problems.join("\n"));
  console.log("Architecture checks passed for " + sources.size + " modules.");
}
