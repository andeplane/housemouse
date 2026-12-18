// Adapted from the generated TypeScript boundary checker for the Vite client.
import ts from 'typescript'
import fs from 'node:fs'
import { posix as path } from 'node:path'
import { pathToFileURL } from 'node:url'

// Match exact Vite specifiers, without normalizing aliases, query strings or ../ detours.
// Rules and house assets each own their internals. Only these public entries cross roots.
const rules = '../rules/src/app/main.ts'
const catalog = '../house/collection/catalog.ts'
const rounded = 'three/addons/geometries/RoundedBoxGeometry.js'
const merge = 'three/addons/utils/BufferGeometryUtils.js'
const modules = new Map([
  [
    'main.ts',
    [
      'three',
      rules,
      catalog,
      './style.css',
      './adventure.ts',
      './campaign.ts',
      'type ./chapter.ts',
      './opening.ts',
      './kitchen.ts',
      './train.ts',
      './pirates.ts',
      './bath.ts',
      './drain.ts',
      './garden.ts',
      './heat.ts',
      './finale.ts',
      './morning.ts',
      './storyui.ts',
      './cast.ts',
      './exploration.ts',
      './figures.ts',
      './house.ts',
      './input.ts',
      './map.ts',
      './movement.ts',
      './playthings.ts',
      './shipplay.ts',
      './piano.ts',
      './scenery.ts',
      './sound.ts',
      './toys.ts',
      './tumble.ts',
      './wardrobe.ts',
    ],
  ],
  [
    'adventure.ts',
    [
      'three',
      rules,
      './toys.ts',
      './map.ts',
      './scenery.ts',
      './vacuum.ts',
      'type ./sound.ts',
      'type ./movement.ts',
    ],
  ],
  [
    'cast.ts',
    ['three', catalog, './figures.ts', './toys.ts', './movement.ts', './map.ts', './exploration.ts'],
  ],
  [
    'exploration.ts',
    ['three', rounded, catalog, './movement.ts', './map.ts', './figures.ts', './toys.ts', './sound.ts'],
  ],
  ['figures.ts', ['three', './wardrobe.ts']],
  ['wardrobe.ts', ['three']],
  ['house.ts', ['three', 'meshoptimizer', './map.ts', 'type ./movement.ts']],
  ['map.ts', ['./furniture.ts', './outdoors.ts', 'type ./movement.ts']],
  ['furniture.ts', ['type ./movement.ts']],
  ['outdoors.ts', ['type ./movement.ts']],
  ['movement.ts', []],
  ['sweep.ts', ['type ./movement.ts']],
  ['vacuum.ts', ['three', catalog, './sweep.ts', 'type ./movement.ts', 'type ./sound.ts']],
  ['piano.ts', ['three', rounded, merge, './map.ts', 'type ./movement.ts', 'type ./sound.ts']],
  ['scenery.ts', ['three', rounded, merge, './map.ts', 'type ./movement.ts']],
  ['sound.ts', []],
  ['toys.ts', ['three', rounded, merge]],
  ['tumble.ts', ['three', merge, 'type ./movement.ts', 'type ./sound.ts']],
  ['playthings.ts', ['three', 'type ./movement.ts', 'type ./sound.ts']],
  ['shipplay.ts', ['three', catalog, 'type ./movement.ts', 'type ./sound.ts']],
  ['campaign.ts', ['three', 'type ./chapter.ts', 'type ./movement.ts', 'type ./sound.ts']],
  ['chapter.ts', ['type three', 'type ./movement.ts', 'type ./sound.ts', 'type ./map.ts']],
  ['storyui.ts', []],
  ['opening.ts', ['three', rounded, './figures.ts', 'type ./chapter.ts', 'type ./map.ts']],
  ['kitchen.ts', ['three', rounded, './map.ts', 'type ./chapter.ts']],
  ['train.ts', ['three', rounded, './figures.ts', './toys.ts', 'type ./chapter.ts', 'type ./map.ts']],
  [
    'pirates.ts',
    ['three', rounded, './exploration.ts', './figures.ts', './toys.ts', 'type ./chapter.ts', 'type ./map.ts'],
  ],
  ['bath.ts', ['three', rounded, './toys.ts', 'type ./chapter.ts', 'type ./map.ts']],
  ['drain.ts', ['three', 'type ./chapter.ts', 'type ./movement.ts', 'type ./sound.ts']],
  ['garden.ts', ['three', 'type ./chapter.ts']],
  ['heat.ts', ['three', 'type ./movement.ts']],
  ['finale.ts', ['three', rounded, merge, './figures.ts', './toys.ts', 'type ./chapter.ts', 'type ./map.ts']],
  ['morning.ts', ['three', rounded, merge, catalog, './figures.ts', 'type ./chapter.ts', 'type ./map.ts']],
  ['input.ts', ['./input.css']],
  ['input.css', []],
  [
    'style.css',
    [
      '@fontsource/lilita-one/latin-400.css',
      '@fontsource/fredoka/latin-500.css',
      '@fontsource/fredoka/latin-600.css',
    ],
  ],
])


// Player-facing modules share the language helper. It has no game dependencies.
modules.set('i18n.ts', [])
modules.set('localize-markup.ts', ['./language-selector.css'])
modules.set('language-selector.css', [])
modules.get('main.ts').push('./localize-markup.ts')
for (const file of [
  'adventure.ts', 'bath.ts', 'cast.ts', 'drain.ts', 'exploration.ts', 'figures.ts',
  'finale.ts', 'garden.ts', 'heat.ts', 'input.ts', 'kitchen.ts', 'localize-markup.ts', 'main.ts',
  'morning.ts', 'opening.ts', 'pirates.ts', 'playthings.ts', 'shipplay.ts', 'storyui.ts',
  'train.ts', 'tumble.ts', 'vacuum.ts',
]) modules.get(file).push('./i18n.ts')

function permitted(file, spec, typeOnly) {
  const allowed = modules.get(file)
  if (typeOnly && allowed.includes('type ' + spec)) return true
  if (
    (file === 'figures.ts' || file === 'wardrobe.ts') &&
    /^three\/addons\/(?:[a-zA-Z][\w-]*\/)*[a-zA-Z][\w-]*\.js$/.test(spec)
  )
    return true
  return !spec.startsWith('type ') && allowed.includes(spec)
}

function typedList(bindings) {
  return !!bindings?.elements?.length && bindings.elements.every((part) => part.isTypeOnly)
}

function onlyTypes(node) {
  if (ts.isImportTypeNode(node)) return true
  if (ts.isExportDeclaration(node)) return node.isTypeOnly || typedList(node.exportClause)
  const clause = node.importClause
  return clause?.isTypeOnly || (!clause?.name && typedList(clause?.namedBindings))
}

function inspectStyles(file, source, problems) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '')
  for (const [statement] of css.matchAll(/@import\b[^;]*/gi)) {
    const direct = /^@import\s+(['"])([^'"]+)\1\s*$/.exec(statement)
    if (!direct || !permitted(file, direct[2], false)) problems.push(file + ' Forbidden import ' + statement)
  }
}

function inspect(file, source, { edges, problems }) {
  if (!modules.has(file)) return problems.push('Unregistered source ' + file)
  if (file.endsWith('.css')) return inspectStyles(file, source, problems)
  const src = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
  function reject(node, reason) {
    const { line } = src.getLineAndCharacterOfPosition(node.getStart(src))
    problems.push(file + ':' + (line + 1) + ' ' + reason)
  }
  function edge(node, literal) {
    if (!literal || !ts.isStringLiteralLike(literal)) return reject(node, 'Use a literal module path.')
    const spec = literal.text
    const local = spec.startsWith('./')
    const target = spec.slice(2)
    // Report cycles even if one of the edges also goes against the allowed direction.
    if (local && edges.has(target)) edges.get(file).add(target)
    if (!permitted(file, spec, onlyTypes(node))) return reject(node, 'Forbidden import ' + spec)
    if (local && !edges.has(target)) reject(node, 'Missing target ' + target)
  }
  function visit(node) {
    if (ts.isImportDeclaration(node) || (ts.isExportDeclaration(node) && node.moduleSpecifier)) {
      edge(node, node.moduleSpecifier)
    } else if (ts.isImportTypeNode(node)) {
      edge(node, node.argument.literal)
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      edge(node, node.arguments[0])
    } else if (ts.isImportEqualsDeclaration(node) || (ts.isIdentifier(node) && node.text === 'require')) {
      reject(node, 'CommonJS is outside this graph. Use ESM.')
    } else if (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword) {
      // The client reads import.meta.env.BASE_URL. Glob discovery belongs to the catalogue.
      if (!ts.isPropertyAccessExpression(node.parent) || node.parent.name.text !== 'env') {
        reject(node, 'Only import.meta.env is available in the client.')
      }
    }
    ts.forEachChild(node, visit)
  }
  if (src.referencedFiles.length || src.typeReferenceDirectives.length || src.libReferenceDirectives.length) {
    problems.push(file + ' cannot add ambient references.')
  }
  visit(src)
}

export function check(sources) {
  const problems = []
  const edges = new Map(Array.from(sources.keys(), (file) => [file, new Set()]))
  if (!edges.has('main.ts')) problems.push('Missing entry main.ts')
  for (const [file, source] of sources) inspect(file, source, { edges, problems })
  const done = new Set()
  const stack = new Set()
  function walk(file) {
    if (done.has(file)) return
    if (stack.has(file)) {
      problems.push('Dependency cycle: ' + [...stack, file].join(' -> '))
      return
    }
    stack.add(file)
    for (const target of edges.get(file)) walk(target)
    stack.delete(file)
    done.add(file)
  }
  for (const file of edges.keys()) walk(file)
  return problems
}

function readSources(root, files = new Map(), cursor = '') {
  for (const item of fs.readdirSync(path.join(root, cursor), { withFileTypes: true })) {
    const file = path.join(cursor, item.name)
    if (item.isDirectory()) readSources(root, files, file)
    else if (item.isFile()) files.set(file, fs.readFileSync(path.join(root, file), 'utf8'))
    else throw new Error('Unexpected source entry ' + file)
  }
  return files
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!fs.lstatSync('src').isDirectory()) throw new Error('Expected a source directory.')
  const sources = readSources('src')
  const problems = check(sources)
  if (problems.length) throw new Error(problems.join('\n'))
  console.log('Browser architecture checks passed for ' + sources.size + ' modules.')
}
