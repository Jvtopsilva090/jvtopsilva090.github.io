import { createClient } from '@supabase/supabase-js';

// Supabase sessions persist in this browser. Google tokens remain in memory.
const config = window.JV_MUSIC_CONFIG;
const key = 'jv-music-supabase-auth';
const state = { user: null, providerToken: '', providerExpires: 0, ready: false, error: '' };
const notify = () => window.dispatchEvent(new Event('jv-music-auth'));
const storage = {
  getItem(name) { try { return localStorage.getItem(name); } catch { return null; } },
  setItem(name, value) {
    try {
      if (name === key) {
        const session = JSON.parse(value);
        delete session.provider_token;
        delete session.provider_refresh_token;
        value = JSON.stringify(session);
      }
      localStorage.setItem(name, value);
    } catch { /* Storage may be unavailable in private browsing. */ }
  },
  removeItem(name) { try { localStorage.removeItem(name); } catch {} }
};
const client = createClient(config.supabaseUrl, config.supabasePublishableKey, {
  auth: { storageKey: key, storage, flowType: 'pkce', detectSessionInUrl: false,
    persistSession: true, autoRefreshToken: true }
});
function accept(session) {
  if (state.user?.id && state.user.id !== session?.user?.id) {
    state.providerToken = '';
    state.providerExpires = 0;
  }
  state.user = session?.user || null;
  if (session?.provider_token) {
    state.providerToken = session.provider_token;
    state.providerExpires = Date.now() + 50 * 60 * 1000;
    const token = state.providerToken;
    setTimeout(() => {
      if (state.providerToken === token) {
        state.providerToken = '';
        state.providerExpires = 0;
        notify();
      }
    }, 50 * 60 * 1000);
  }
  if (!session) {
    state.providerToken = '';
    state.providerExpires = 0;
  }
}
async function init() {
  client.auth.onAuthStateChange((_event, session) => {
    accept(session);
    // Avoid awaiting other Supabase calls inside the auth callback.
    setTimeout(notify, 0);
  });
  try {
    const url = new URL(location.href);
    const code = sessionStorage.getItem('jv-music-oauth-code') || url.searchParams.get('code');
    const returnedError = sessionStorage.getItem('jv-music-oauth-error');
    sessionStorage.removeItem('jv-music-oauth-code');
    sessionStorage.removeItem('jv-music-oauth-error');
    const pending = sessionStorage.getItem('jv-music-oauth-pending');
    if (code && pending) {
      url.searchParams.delete('code');
      history.replaceState(null, '', url);
      sessionStorage.removeItem('jv-music-oauth-pending');
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (error) throw error;
      accept(data.session);
      sessionStorage.setItem('jv-music-oauth-return', '1');
    } else {
      if ((url.searchParams.has('error') || returnedError) && pending) {
        for (const k of ['error', 'error_code', 'error_description']) url.searchParams.delete(k);
        history.replaceState(null, '', url);
        sessionStorage.removeItem('jv-music-oauth-pending');
        state.error = 'Conexão Google cancelada ou recusada.';
      }
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      accept(data.session);
      if (data.session) {
        const verified = await client.auth.getUser();
        if (verified.error) { await client.auth.signOut({ scope: 'local' }); accept(null); }
      }
    }
  } catch {
    state.error = 'Não foi possível validar a sessão. Conecte novamente.';
  } finally { state.ready = true; notify(); }
}
async function signIn() {
  sessionStorage.setItem('jv-music-oauth-pending', '1');
  const redirectTo = location.origin + '/jv-music.html';
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google', options: { redirectTo,
      scopes: 'https://www.googleapis.com/auth/youtube.readonly' }
  });
  if (error) {
    sessionStorage.removeItem('jv-music-oauth-pending');
    throw Error('Não foi possível iniciar a conexão Google.');
  }
}
async function signOut() {
  const { error } = await client.auth.signOut({ scope: 'local' });
  if (error) throw Error('Não foi possível sair. Tente novamente.');
  accept(null); notify();
}
async function request(action, payload) {
  const { data: { session }, error } = await client.auth.getSession();
  if (error || !session) throw Error('Entre com Google para pesquisar online.');
  const response = await fetch(config.supabaseUrl + '/functions/v1/quick-task', {
    method: 'POST', headers: { 'Content-Type': 'application/json',
      apikey: config.supabasePublishableKey, Authorization: 'Bearer ' + session.access_token },
    body: JSON.stringify({ action, ...payload })
  });
  if (response.status === 429) throw Error('Limite de buscas atingido. Tente mais tarde.');
  if (response.status === 401) throw Error('Sessão expirada. Entre novamente.');
  if (!response.ok) throw Error('Busca online indisponível. Verifique a configuração do servidor.');
  const result = await response.json();
  if (result.version !== 1 || !Array.isArray(result.items)) throw Error('Servidor de busca ainda não configurado.');
  return result.items;
}
window.JVMusicAuth = { state, signIn, signOut,
  search: query => request('search', { query }),
  videos: ids => request('videos', { ids }) };
init();
