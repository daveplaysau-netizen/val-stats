import { breakdownPage } from './breakdown.js';

export const render = breakdownPage({
  title: 'Stats by map',
  sub: (n) => `How you perform on each map across your last ${n} matches.`,
  field: 'mapId',
  nameOf: (content, id) => content.mapName(id),
  nameLabel: 'Map',
});
