// The player's record against each rival (wins, losses, fastest win in rounds), kept between visits
// in localStorage. Staged screenshots pass `persist: false` so they never read or change it.

const KEY = 'moonwake.progress.v1';

function blank() {
  return { wins: 0, losses: 0, fastest: 0 };
}

export function createProgress({ persist = true } = {}) {
  let record = {};
  if (persist) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) ?? '{}');
      if (saved && typeof saved === 'object') record = saved;
    } catch {
      // Storage can be blocked; the record then lasts this visit only.
    }
  }

  function save() {
    if (!persist) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(record));
    } catch {
      // Same as above: keep it in memory.
    }
  }

  return {
    /** Your record against one rival: { wins, losses, fastest } (fastest is 0 before a win). */
    get(rivalId) {
      const r = record[rivalId];
      if (!r || typeof r !== 'object') return blank();
      return { wins: Number(r.wins) || 0, losses: Number(r.losses) || 0, fastest: Number(r.fastest) || 0 };
    },
    /** How many duels have finished, against anyone (0 means this is a first-time player). */
    played() {
      return Object.keys(record).reduce((sum, id) => {
        const r = this.get(id);
        return sum + r.wins + r.losses;
      }, 0);
    },
    /** Note a finished duel. */
    note(rivalId, won, rounds) {
      const r = this.get(rivalId);
      if (won) {
        r.wins += 1;
        r.fastest = r.fastest === 0 ? rounds : Math.min(r.fastest, rounds);
      } else r.losses += 1;
      record[rivalId] = r;
      save();
    },
  };
}
