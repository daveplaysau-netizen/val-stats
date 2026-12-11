import { breakdownPage } from './breakdown.js';

export const render = breakdownPage({
  title: 'Stats by agent',
  sub: (n) => `How you perform on each agent across your last ${n} matches.`,
  field: 'characterId',
  nameOf: (content, id) => content.agentName(id),
  nameLabel: 'Agent',
});
