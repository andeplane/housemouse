import { advance, newGame } from "housemouse-rules";

const events = [
  { type: "pickup" }, { type: "contact", time: 0 },
  { type: "contact", time: 0.1 }, { type: "key", index: 1 },
  { type: "key", index: 0 }, { type: "key", index: 2 }
];
for (const mode of ["story", "free"]) {
  console.log(events.reduce(advance, newGame(mode)));
}
