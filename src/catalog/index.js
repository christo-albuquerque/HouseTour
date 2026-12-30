import { openings } from './openings.js';
import { furniture } from './furniture.js';
import { fixtures } from './fixtures.js';
import { items } from './items.js';
import { planExtras } from './planExtras.js';

/** All placeable objects, grouped into the 6 requested categories. */
export const catalog = {
  ...openings,
  ...furniture,
  ...fixtures,
  ...items,
  ...planExtras,
};

export const categories = ['Window', 'Door', 'Furniture', 'Item', 'Plug point', 'Water tap'];

export function byCategory(category) {
  return Object.values(catalog).filter((def) => def.category === category);
}

export function getDef(type) {
  const def = catalog[type];
  if (!def) throw new Error(`Unknown catalog type: ${type}`);
  return def;
}
