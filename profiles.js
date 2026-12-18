'use strict';
/* Game Night player profiles: the game server's side. The same file is in every game.
 *
 * Players who chose "Play as <their profile>" on their phone send a token (`gnp`) with their join
 * message. When a game ends, the server calls Profiles.report(...) once with every player's result,
 * and this sends the results to the profiles database (Supabase) in the background.
 *
 * - Guests (no token) and bots are never saved.
 * - Nothing is sent unless at least one player has a profile.
 * - It never throws and never waits: a game can't break or slow down because of it.
 * - Needs RESULTS_KEY in the environment (Render env group "game-night-profiles"). Without it,
 *   report() does nothing.
 */
const URL_ = (process.env.SUPABASE_URL || 'https://ptogfkqfmgibjxyobryf.supabase.co').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_KEY || 'sb_publishable_lWWXASaMVdpiTm9lmwC59g_sK8KamIw';
const RESULTS_KEY = process.env.RESULTS_KEY || '';
// https only, except a database on this machine (for testing).
const ON = !!RESULTS_KEY && /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)[:/])/.test(URL_ + '/') && !/_HERE$/.test(KEY);

// A token as phones send it: 48 hex characters, or '' for a guest.
function token(t) {
  t = String(t == null ? '' : t).trim().toLowerCase();
  return /^[0-9a-f]{32,64}$/.test(t) ? t : '';
}

function num(v) { v = Number(v); return Number.isFinite(v) ? Math.round(v * 100) / 100 : undefined; }

/* report({ game, room, kind, bots, humans, meta, players: [{ gnp, won, team, score, place, stats }] })
 *   game    the game's id on the hub (feud, jeopardy, ...)
 *   kind    'versus' (someone wins), 'coop' (the table wins or loses together), 'fun' (no winner)
 *   bots    true when any bot played
 *   humans  how many people played (not counting bots or a host who didn't play)
 *   players everyone who played; entries without a gnp token are dropped here
 *   won     true / false (null in fun games) · team: team name · score: final score
 *   place   1 for first, 2 for second... · stats: { key: number } extra numbers for the hub
 */
function report(r) {
  try {
    if (!r || !Array.isArray(r.players)) return false;
    const players = r.players.map(p => {
      const out = { gnp: token(p.gnp) };
      if (!out.gnp) return null;
      out.won = typeof p.won === 'boolean' ? p.won : null;
      if (p.team != null) out.team = String(p.team).slice(0, 24);
      if (num(p.score) !== undefined) out.score = num(p.score);
      if (num(p.place) !== undefined) out.place = num(p.place);
      out.stats = {};
      for (const k of Object.keys(p.stats || {})) { const v = num(p.stats[k]); if (v !== undefined) out.stats[k.slice(0, 24)] = v; }
      return out;
    }).filter(Boolean);
    const match = {
      game: String(r.game || '').slice(0, 24), room: String(r.room || '').slice(0, 8),
      kind: ['versus', 'coop', 'fun'].includes(r.kind) ? r.kind : 'versus',
      bots: !!r.bots, humans: Math.max(players.length, Number(r.humans) || 0),
      meta: r.meta && typeof r.meta === 'object' ? r.meta : {}, players
    };
    if (module.exports.onReport) module.exports.onReport(match, r);   // tests watch this
    if (!players.length) return false;
    if (!ON || typeof fetch !== 'function') return false;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), 15000) : null;
    fetch(URL_ + '/rest/v1/rpc/gn_record', {
      method: 'POST', signal: ctl ? ctl.signal : undefined,
      headers: { 'content-type': 'application/json', apikey: KEY },
      body: JSON.stringify({ p_key: RESULTS_KEY, p_match: match })
    }).then(res => res.json().catch(() => ({}))).then(j => {
      if (j && j.error) console.error('profiles: not saved:', j.error);
      else console.log('profiles: saved ' + (j && j.saved) + ' result(s) for ' + match.game + ' ' + match.room);
    }).catch(e => console.error('profiles: not saved:', e && e.message))
      .finally(() => { if (timer) clearTimeout(timer); });
    return true;
  } catch (e) {
    console.error('profiles: report error', e && e.message);
    return false;
  }
}

module.exports = { token, report, on: ON, onReport: null };
// For checking a game's results by hand: GNP_WATCH=/tmp/reports.jsonl npm test
if (process.env.GNP_WATCH) module.exports.onReport = (m, r) => require('fs').appendFileSync(process.env.GNP_WATCH, JSON.stringify(r) + '\n');
