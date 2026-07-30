import cats from "../data/cats.json";
import locations from "../data/locations.json";
import items from "../data/items.json";
import templates from "../data/clues.json";
import type { Answer, Clue } from "../types/game";

const pick = <T,>(values: T[]): T => values[Math.floor(Math.random() * values.length)];
const fill = (template: string, key: string, value: string) => template.replace(`{${key}}`, value);

export const createMystery = (): { answer: Answer; clues: Clue[] } => {
  const answer = { catId: pick(cats).id, locationId: pick(locations).id, itemId: pick(items).id };
  const clues: Clue[] = [];
  cats.filter(x => x.id !== answer.catId).forEach((cat, i) => clues.push({
    id: `cat-${cat.id}`, kind: "cat", text: fill(templates.catNotCulprit[i % templates.catNotCulprit.length], "cat", cat.name)
  }));
  locations.filter(x => x.id !== answer.locationId).forEach((location, i) => clues.push({
    id: `location-${location.id}`, kind: "location", text: fill(templates.locationNot[i % templates.locationNot.length], "location", location.name)
  }));
  items.filter(x => x.id !== answer.itemId).forEach((item, i) => clues.push({
    id: `item-${item.id}`, kind: "item", text: fill(templates.itemNot[i % templates.itemNot.length], "item", item.name)
  }));
  for (let i = 0; i < 6; i++) clues.push({
    id: `flavor-${i}`, kind: "flavor", text: fill(templates.flavor[i % templates.flavor.length], "number", String(i + 1))
  });
  return { answer, clues: clues.sort(() => Math.random() - .5) };
};
