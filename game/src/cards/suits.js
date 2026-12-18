// The four suits of Moonwake. Each is told apart by colour AND shape (flame, wave orb, leaf,
// bolt) so a card reads at thumbnail size without its name.

export const SUITS = {
  ember: { id: 'ember', name: 'EMBER', shape: 'flame', color: '#ff5a36', deep: '#8c1d0c', pale: '#ffe1d6', motto: 'burns through wards' },
  tide: { id: 'tide', name: 'TIDE', shape: 'wave', color: '#2f8fff', deep: '#0d3474', pale: '#dceaff', motto: 'heals and undertows' },
  grove: { id: 'grove', name: 'GROVE', shape: 'leaf', color: '#3cc45a', deep: '#11502a', pale: '#dcf6e0', motto: 'walls and thorns' },
  storm: { id: 'storm', name: 'STORM', shape: 'bolt', color: '#ffc21a', deep: '#6e4a00', pale: '#fff3cf', motto: 'quick and wild' },
};

export const SUIT_ORDER = ['ember', 'tide', 'grove', 'storm'];

export function suitOf(id) {
  return SUITS[id];
}
