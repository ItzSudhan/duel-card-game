// The table's short move log ("LAST MOVES"): plain sentences with a tone for colour, newest last,
// trimmed to the most recent entries.

const KEEP = 40;

export function addLog(match, text, tone = 'info') {
  match.log.push({ round: match.round, text, tone });
  if (match.log.length > KEEP) match.log.splice(0, match.log.length - KEEP);
}

export function recentLog(match, count) {
  return match.log.slice(-count);
}
