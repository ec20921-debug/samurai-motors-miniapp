'use strict';
// 遊ばれ方の記録（名前や連絡先は送らない）。url が空の間は何も送らない
// key は画面に入れてよい公開用の鍵。手元で動かす時は記録しない
const NET = { url: /^(localhost|127\.|\[?::1)/.test(location.hostname) || location.protocol === 'file:' ? '' : 'https://kqbqhkmzmtfpqiyvuknp.supabase.co', key: 'sb_publishable_X39NiL6HIW9UkhAuktqgOA_omiRWc-q' };
const Net = {
  id: null, code: '',
  dev() { let d = Save.get('dev'); if (!d) { d = ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)); Save.set('dev', d); } return d; },
  async call(fn, body, ms) { if (!NET.url) return null; const ac = ms ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), ms); try { const r = await fetch(NET.url + '/rest/v1/rpc/' + fn, { method: 'POST', keepalive: true, signal: ac ? ac.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: NET.key }, body: JSON.stringify(body) }); return r.ok ? await r.json() : null; } catch (e) { return null; } finally { clearTimeout(tm); } },
  src() { const s = (QS.get('src') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24); return s || (RIVAL ? 'friend' : QS.get('fbclid') ? 'facebook' : 'direct'); },
  async start() { this.id = null; this.code = ''; const run = this.run = {}; run.ready = this.call('sq_start', { p_dev: this.dev(), p_city: CITY, p_lang: LANG, p_src: this.src(), p_tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40) }); const r = await run.ready; if (r && run === this.run) this.id = r.id; },
  async finish(p) { // 開始の返事を待ってから送り、失敗したら間をあけて送り直す。番号は記録できた時だけ画像に出す
    const run = this.run, r = await run.ready; if (!r) return; const body = { p_id: r.id, p_star: p.star + p.shine, p_time: p.time, p_drift: p.drift, p_safe: p.safe };
    for (let i = 0; i < 4; i++) { if (await this.call('sq_finish', body)) { Save.set('id_' + r.code, r.id); if (run === this.run) this.code = r.code; return; } await new Promise(f => setTimeout(f, 2000 * 2 ** i)); }
  },
  event(k) { this.call('sq_event', { p_dev: this.dev(), p_play: this.id, p_kind: k, p_city: CITY, p_src: this.src() }); },
};
