// The 36 cards of Moonwake: four suits, values 1 to 9, each with a name, an energy cost and one
// ability. Cards are plain data; `cardById` is how every other module reads them.
import { ABILITIES } from './card-abilities.js';

const RAW = [
  // EMBER: hits hard, burns past wards.
  ['cinder-mote', 'Cinder Mote', 'ember', 1, 1, 'scorch'],
  ['kindle-imp', 'Kindle Imp', 'ember', 2, 1, 'surge'],
  ['ash-hound', 'Ash Hound', 'ember', 3, 1, 'blaze'],
  ['hearth-warden', 'Hearth Warden', 'ember', 4, 2, 'bulwark'],
  ['flare-dancer', 'Flare Dancer', 'ember', 5, 2, 'kinbond'],
  ['pyre-monk', 'Pyre Monk', 'ember', 6, 2, 'scorch'],
  ['forge-titan', 'Forge Titan', 'ember', 7, 3, 'blaze'],
  ['ember-wyrm', 'Ember Wyrm', 'ember', 8, 3, 'lone'],
  ['sun-furnace', 'Sun Furnace', 'ember', 9, 3, 'scorch'],
  // TIDE: heals, drags wards down, turns the moon.
  ['tide-pool', 'Tide Pool', 'tide', 1, 1, 'mend'],
  ['shell-scout', 'Shell Scout', 'tide', 2, 1, 'spark'],
  ['undertow', 'Undertow', 'tide', 3, 1, 'riptide'],
  ['coral-wall', 'Coral Wall', 'tide', 4, 2, 'bulwark'],
  ['moon-diver', 'Moon Diver', 'tide', 5, 2, 'moonturn'],
  ['brine-healer', 'Brine Healer', 'tide', 6, 2, 'mend'],
  ['riptide-eel', 'Riptide Eel', 'tide', 7, 3, 'riptide'],
  ['pearl-oracle', 'Pearl Oracle', 'tide', 8, 3, 'spark'],
  ['leviathan', 'Leviathan', 'tide', 9, 3, 'lone'],
  // GROVE: walls, thorns and slow healing.
  ['seedling', 'Seedling', 'grove', 1, 1, 'mend'],
  ['bramble', 'Bramble', 'grove', 2, 1, 'thorns'],
  ['moss-golem', 'Moss Golem', 'grove', 3, 1, 'bulwark'],
  ['fern-witch', 'Fern Witch', 'grove', 4, 2, 'spark'],
  ['thorn-knight', 'Thorn Knight', 'grove', 5, 2, 'thorns'],
  ['old-oak', 'Old Oak', 'grove', 6, 2, 'bulwark'],
  ['bloom-druid', 'Bloom Druid', 'grove', 7, 3, 'mend'],
  ['hollow-stag', 'Hollow Stag', 'grove', 8, 3, 'kinbond'],
  ['world-root', 'World Root', 'grove', 9, 3, 'moonturn'],
  // STORM: cheap tempo, energy and wild cards.
  ['static-wisp', 'Static Wisp', 'storm', 1, 1, 'surge'],
  ['gust-sprite', 'Gust Sprite', 'storm', 2, 1, 'wild'],
  ['thunder-kit', 'Thunder Kit', 'storm', 3, 1, 'blaze'],
  ['sky-lancer', 'Sky Lancer', 'storm', 4, 2, 'riptide'],
  ['squall-hawk', 'Squall Hawk', 'storm', 5, 2, 'spark'],
  ['lightning-vow', 'Lightning Vow', 'storm', 6, 2, 'lone'],
  ['cloud-giant', 'Cloud Giant', 'storm', 7, 3, 'wild'],
  ['eye-of-storm', 'Eye of the Storm', 'storm', 8, 3, 'moonturn'],
  ['tempest-king', 'Tempest King', 'storm', 9, 3, 'blaze'],
];

export const CATALOG = RAW.map(([id, name, suit, value, cost, ability]) => ({
  id,
  name,
  suit,
  value,
  cost,
  ability,
  text: ABILITIES[ability].text,
}));

const BY_ID = new Map(CATALOG.map((card) => [card.id, card]));

export function cardById(id) {
  const card = BY_ID.get(id);
  if (card === undefined) throw new Error(`unknown card ${id}`);
  return card;
}

export function hasCard(id) {
  return BY_ID.has(id);
}
