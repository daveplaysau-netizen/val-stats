// Competitive tier numbers as they appear in val-match-v1 (players[].competitiveTier).
// 0 = unranked; 1–2 are unused; 3–26 = Iron 1 … Immortal 3; 27 = Radiant.

const GROUPS = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal'];

// Neutral colour per tier group (plain colours, not Riot artwork).
const GROUP_COLORS = {
  Unranked: '#6b7280', Iron: '#8b8f96', Bronze: '#b0784a', Silver: '#c3cbd4', Gold: '#e0b24a',
  Platinum: '#4fb8c9', Diamond: '#b48be8', Ascendant: '#3fbf7f', Immortal: '#d9576b', Radiant: '#f3dc7a',
};

export function tierGroup(tier) {
  if (tier === 27) return 'Radiant';
  if (!tier || tier < 3) return 'Unranked';
  return GROUPS[Math.floor((tier - 3) / 3)];
}

export function tierName(tier) {
  const group = tierGroup(tier);
  if (group === 'Radiant' || group === 'Unranked') return group;
  return `${group} ${((tier - 3) % 3) + 1}`;
}

export function tierShort(tier) {
  const group = tierGroup(tier);
  if (group === 'Radiant' || group === 'Unranked') return group;
  return `${group.slice(0, group === 'Platinum' ? 4 : 3)} ${((tier - 3) % 3) + 1}`;
}

export function tierColor(tier) {
  return GROUP_COLORS[tierGroup(tier)];
}
