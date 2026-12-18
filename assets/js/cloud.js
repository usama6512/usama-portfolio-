/* Public project details only: data access is controlled by Supabase RLS. */
(() => {
  'use strict';
  const URL_BASE = 'https://kpoedgolityfnombwhfg.supabase.co';
  const PUBLIC_KEY = 'sb_publishable_rPbB-e83TTGLFOgzqXpULg_MHNCkMR3';
  const OWNER_ID = 'd6d701f1-af80-40d4-a933-0554d078b1f4';
  const SESSION = 'uh_cloud_session_v1';
  const scripts = document.currentScript.dataset.scripts.split(',');
  let cloudLoaded = false;
  let version = null;
  const headers = (token) => ({ apikey: PUBLIC_KEY, Authorization: 'Bearer ' + (token || PUBLIC_KEY), 'Content-Type': 'application/json' });
  const session = () => { try { return JSON.parse(sessionStorage.getItem(SESSION) || 'null'); } catch (_) { return null; } };
  const setSession = (data) => sessionStorage.setItem(SESSION, JSON.stringify(data));
  async function request(path, options = {}) {
    const response = await fetch(URL_BASE + path, { cache: 'no-store', ...options });
    const text = await response.text();
    let data; try { data = text ? JSON.parse(text) : null; } catch (_) { data = null; }
    if (!response.ok) throw new Error((data && (data.msg || data.error_description || data.message)) || ('Online service error (' + response.status + ').'));
    return data;
  }
  async function refresh() {
    const old = session();
    if (!old || !old.refresh_token) throw new Error('Please sign in again.');
    try {
      const s = await request('/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: headers(), body: JSON.stringify({ refresh_token: old.refresh_token }) });
      if (!s.user || s.user.id !== OWNER_ID) throw new Error('This account is not authorised.');
      s.expires_at = Math.floor(Date.now() / 1000) + s.expires_in;
      setSession(s); return s;
    } catch (e) { sessionStorage.removeItem(SESSION); throw new Error('Session expired. Please sign in again.'); }
  }
  async function token() {
    const s = session(); if (!s) throw new Error('Please sign in again.');
    return (s.expires_at < Date.now() / 1000 + 60 ? await refresh() : s).access_token;
  }
  window.Cloud = {
    async login(email, password) {
      if (!cloudLoaded) throw new Error('Online content could not be loaded. Check your connection and reload before signing in.');
      let s;
      try { s = await request('/auth/v1/token?grant_type=password', { method: 'POST', headers: headers(), body: JSON.stringify({ email, password }) }); }
      catch (_) { throw new Error('Sign-in failed. Check your email, password and internet connection.'); }
      if (!s.user || s.user.id !== OWNER_ID) throw new Error('This account is not authorised to edit the portfolio.');
      s.expires_at = Math.floor(Date.now() / 1000) + s.expires_in;
      setSession(s);
    },
    async isSignedIn() {
      if (!cloudLoaded || !session()) return false;
      try { const user = await request('/auth/v1/user', { headers: headers(await token()) }); return user.id === OWNER_ID; }
      catch (_) { sessionStorage.removeItem(SESSION); return false; }
    },
    async logout() {
      const s = session();
      sessionStorage.removeItem(SESSION);
      if (s && s.access_token) try { await request('/auth/v1/logout', {method: 'POST', headers: headers(s.access_token)}); } catch (_) {}
    },
    async write(content) {
      if (!cloudLoaded) throw new Error('Online content was not loaded; reload and try again.');
      const jwt = await token();
      const data = await request('/rest/v1/portfolio_content?id=eq.1&updated_at=eq.' + encodeURIComponent(version) + '&select=id,updated_at', {
        method: 'PATCH', headers: { ...headers(jwt), Prefer: 'return=representation' },
        body: JSON.stringify({ content, updated_at: new Date().toISOString() })
      });
      if (!Array.isArray(data) || data.length !== 1) throw new Error('Content changed in another session, or saving was not authorised. Reload and try again.');
      version = data[0].updated_at;
    }
  };
  function warning() {
    const bar = document.createElement('div');
    bar.setAttribute('role', 'alert');
    bar.style.cssText = 'position:relative;z-index:99999;background:#782b16;color:white;padding:12px;text-align:center;font:14px sans-serif';
    bar.textContent = 'Online portfolio content is temporarily unavailable. Some displayed details may be outdated. Please refresh or try again later.';
    document.body.prepend(bar);
  }
  function addScript(name) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'assets/js/' + name;
      script.onload = resolve; script.onerror = reject; document.body.appendChild(script);
    });
  }
  (async () => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      let rows;
      try { rows = await request('/rest/v1/portfolio_content?id=eq.1&select=content,updated_at', { headers: headers(), signal: ctrl.signal }); }
      finally { clearTimeout(timer); }
      if (!Array.isArray(rows) || rows.length !== 1 || !rows[0].content || typeof rows[0].content !== 'object') throw new Error('Missing portfolio data');
      if (!rows[0].updated_at) throw new Error('Missing content version');
      version = rows[0].updated_at;
      window.UH_PUBLISHED = rows[0].content;
      cloudLoaded = true;
    } catch (_) { warning(); }
    for (const script of scripts) await addScript(script);
  })().catch(() => warning());
})();
