// The house plan is composed from one module per room. Ground floor rooms have `level: 0`,
// first floor rooms `level: 1`. Add a room by importing it here and appending it to the list.
import bedroomNorth from './bedroomNorth.js';
import bathNorth from './bathNorth.js';
import bathSouth from './bathSouth.js';
import bedroomSouth from './bedroomSouth.js';
import corridor from './corridor.js';
import kitchen from './kitchen.js';
import dining from './dining.js';
import living from './living.js';
import backKitchen from './backKitchen.js';
import stairs from './stairs.js';
import garage from './garage.js';
import greenhouse from './greenhouse.js';

import bedroomNorthFirst from './bedroomNorthFirst.js';
import bathNorthFirst from './bathNorthFirst.js';
import bathSouthFirst from './bathSouthFirst.js';
import bedroomSouthFirst from './bedroomSouthFirst.js';
import corridorFirst from './corridorFirst.js';
import kitchenFirst from './kitchenFirst.js';
import livingFirst from './livingFirst.js';
import storeRoom from './storeRoom.js';
import stairHallFirst from './stairHallFirst.js';
import terrace from './terrace.js';

export const rooms = [
  // Ground floor
  bedroomNorth, bathNorth, bathSouth, bedroomSouth, corridor,
  kitchen, dining, living, backKitchen, stairs, garage, greenhouse,
  // First floor
  bedroomNorthFirst, bathNorthFirst, bathSouthFirst, bedroomSouthFirst, corridorFirst,
  kitchenFirst, livingFirst, storeRoom, stairHallFirst, terrace,
];
