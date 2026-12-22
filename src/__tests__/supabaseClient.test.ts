import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const GOOGLE_CLIENT_ID = '905048514453-nvuv8q589bhkv121o1lugquu19u2dgsc.apps.googleusercontent.com';

const makeAuthMock = () => ({
  signInWithOAuth: vi.fn().mockResolvedValue({ error: null }),
  signInWithIdToken: vi.fn().mockResolvedValue({ error: null }),
  signOut: vi.fn().mockResolvedValue({ error: null }),
  getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1', email: 'a@b.c' } } }),
});

const loadModule = async (
  env: { url?: string; key?: string; googleClientId?: string },
  auth = makeAuthMock()
) => {
  vi.resetModules();
  vi.stubEnv('VITE_SUPABASE_URL', env.url ?? '');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', env.key ?? '');
  if (env.googleClientId !== undefined) {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', env.googleClientId);
  }
  const createClient = vi.fn().mockReturnValue({ auth });
  vi.doMock('@supabase/supabase-js', () => ({ createClient }));
  const mod = await import('../services/supabaseClient');
  return { mod, auth, createClient };
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock('@supabase/supabase-js');
  vi.resetModules();
});

describe('supabaseClient - not configured (guest mode)', () => {
  it('reports unconfigured and exports a null client when env vars are missing', async () => {
    const { mod, createClient } = await loadModule({});
    expect(mod.isSupabaseConfigured()).toBe(false);
    expect(mod.supabase).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it('treats a URL that is not https as unconfigured', async () => {
    const { mod } = await loadModule({ url: 'http://insecure.example.com', key: 'anon' });
    expect(mod.isSupabaseConfigured()).toBe(false);
    expect(mod.supabase).toBeNull();
  });

  it('treats a missing anon key as unconfigured', async () => {
    const { mod } = await loadModule({ url: 'https://x.supabase.co', key: '' });
    expect(mod.isSupabaseConfigured()).toBe(false);
  });

  it('treats a missing URL as unconfigured', async () => {
    const { mod } = await loadModule({ url: '', key: 'anon' });
    expect(mod.isSupabaseConfigured()).toBe(false);
  });

  it('rejects .env.example placeholder URL and anon key values', async () => {
    const placeholderUrl = await loadModule({ url: 'https://your-project-id.supabase.co', key: 'real-key' });
    expect(placeholderUrl.mod.isSupabaseConfigured()).toBe(false);

    const placeholderKey = await loadModule({ url: 'https://abc.supabase.co', key: 'your-anon-public-key' });
    expect(placeholderKey.mod.isSupabaseConfigured()).toBe(false);
  });

  it.each(['signInWithGoogle', 'signInWithEntra', 'signInWithGithub'] as const)(
    '%s returns a friendly guest-mode error instead of throwing',
    async (fn) => {
      const { mod } = await loadModule({});
      const result = await mod[fn]();
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toMatch(/Guest Mode/i);
    }
  );

  it('signOutUser succeeds quietly and getCurrentUser returns null', async () => {
    const { mod } = await loadModule({});
    expect(await mod.signOutUser()).toEqual({ error: null });
    expect(await mod.getCurrentUser()).toBeNull();
  });
});

describe('supabaseClient - configured', () => {
  const env = { url: 'https://abc.supabase.co', key: 'anon-key' };
  let assignMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    sessionStorage.clear();
    assignMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: {
        ...window.location,
        origin: 'https://basiclanguage.school',
        pathname: '/',
        search: '',
        hash: '',
        assign: assignMock,
      },
      writable: true,
    });
  });

  it('creates the client with persistent, auto-refreshing PKCE sessions', async () => {
    const { mod, createClient } = await loadModule(env);
    expect(mod.isSupabaseConfigured()).toBe(true);
    expect(mod.supabase).not.toBeNull();
    expect(createClient).toHaveBeenCalledWith('https://abc.supabase.co', 'anon-key', {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' },
    });
  });

  it('signs in directly with Google OIDC using state + nonce and exchanges hash id_token with Supabase', async () => {
    const { mod, auth } = await loadModule(env);
    const result = await mod.signInWithGoogle();
    expect(result.error).toBeNull();
    expect(auth.signInWithOAuth).not.toHaveBeenCalled();
    expect(assignMock).toHaveBeenCalledTimes(1);

    const authUrl = new URL(assignMock.mock.calls[0][0]);
    expect(`${authUrl.origin}${authUrl.pathname}`).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(authUrl.searchParams.get('client_id')).toBe(GOOGLE_CLIENT_ID);
    expect(authUrl.searchParams.get('redirect_uri')).toBe('https://basiclanguage.school/');
    expect(authUrl.searchParams.get('response_type')).toBe('id_token');
    expect(authUrl.searchParams.get('scope')).toBe('openid email profile');
    expect(authUrl.searchParams.get('nonce')).toMatch(/^[a-f0-9]{64}$/);
    const expectedState = authUrl.searchParams.get('state');
    expect(expectedState).toBeTruthy();
    const storedNonce = sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY);
    const storedState = sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY);
    expect(storedNonce).toBeTruthy();
    expect(storedState).toBe(expectedState);

    const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
    window.location.hash = `#id_token=google.jwt.token&state=${encodeURIComponent(expectedState!)}&authuser=0`;
    await mod.consumeGoogleIdTokenFromHash();

    expect(auth.signInWithIdToken).toHaveBeenCalledWith({
      provider: 'google',
      token: 'google.jwt.token',
      nonce: storedNonce,
    });
    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeNull();
    expect(replaceStateSpy).toHaveBeenCalledTimes(1);
    replaceStateSpy.mockRestore();
  });

  it('rejects hash id_token with missing or mismatched state/nonce (Login CSRF defense) while scrubbing hash', async () => {
    const { mod, auth } = await loadModule(env);
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});

    // Missing session nonce/state
    sessionStorage.removeItem(mod.GOOGLE_NONCE_STORAGE_KEY);
    sessionStorage.removeItem(mod.GOOGLE_STATE_STORAGE_KEY);
    window.location.hash = '#id_token=google.jwt.token&state=injected&authuser=0';
    await mod.consumeGoogleIdTokenFromHash();

    // Mismatched state parameter
    await mod.signInWithGoogle();
    window.location.hash = '#id_token=google.jwt.token&state=wrong-state';
    await mod.consumeGoogleIdTokenFromHash();

    // Missing state parameter in hash
    await mod.signInWithGoogle();
    window.location.hash = '#id_token=google.jwt.token';
    await mod.consumeGoogleIdTokenFromHash();

    // Missing expectedState in sessionStorage while nonce exists must strictly fail closed
    await mod.signInWithGoogle();
    sessionStorage.removeItem(mod.GOOGLE_STATE_STORAGE_KEY);
    window.location.hash = '#id_token=google.jwt.token&state=injected-state';
    await mod.consumeGoogleIdTokenFromHash();

    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeNull();
    expect(replaceStateSpy).toHaveBeenCalledTimes(4);
    replaceStateSpy.mockRestore();
  });

  it('scrubs OAuth #error= and bare #state= callbacks, clears nonce/state on signOut, and catches signInWithIdToken throws', async () => {
    const { mod, auth } = await loadModule(env);
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(mod.isSafeHttpsUrl('https://user:pass@auth.basiclanguage.school')).toBe(false);
    expect(mod.isSafeHttpsUrl('https://auth.basiclanguage.school/\tfoo')).toBe(false);
    expect(mod.isSafeHttpsUrl('https://auth.basiclanguage.school/\x7ffoo')).toBe(false);

    await mod.signInWithGoogle();
    window.location.hash = '#error=access_denied&state=some-state';
    await mod.consumeGoogleIdTokenFromHash();

    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeNull();
    expect(replaceStateSpy).toHaveBeenCalledTimes(1);

    await mod.signInWithGoogle();
    window.location.hash = '#state=orphaned-state';
    await mod.consumeGoogleIdTokenFromHash();

    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeNull();
    expect(replaceStateSpy).toHaveBeenCalledTimes(2);

    // signOutUser also clears any lingering OAuth nonce/state
    await mod.signInWithGoogle();
    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeTruthy();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeTruthy();
    await mod.signOutUser();
    expect(sessionStorage.getItem(mod.GOOGLE_NONCE_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)).toBeNull();

    // Thrown signInWithIdToken rejection is caught gracefully without unhandled rejection
    await mod.signInWithGoogle();
    const state = sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)!;
    auth.signInWithIdToken.mockRejectedValueOnce(new Error('network failure'));
    window.location.hash = `#id_token=google.jwt.token&state=${encodeURIComponent(state)}`;
    await expect(mod.consumeGoogleIdTokenFromHash()).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
    replaceStateSpy.mockRestore();
  });

  it('does not retry signInWithIdToken without nonce when nonced exchange fails', async () => {
    const { mod, auth } = await loadModule(env);
    await mod.signInWithGoogle();
    const state = sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)!;
    auth.signInWithIdToken.mockResolvedValueOnce({ error: { message: 'Nonce mismatch' } });
    window.location.hash = `#id_token=google.jwt.token&state=${encodeURIComponent(state)}`;

    await mod.consumeGoogleIdTokenFromHash();

    expect(auth.signInWithIdToken).toHaveBeenCalledTimes(1);
  });

  it('rejects malformed or oversized id_token values in URL hash while scrubbing hash', async () => {
    const { mod, auth } = await loadModule(env);
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {});

    await mod.signInWithGoogle();
    let state = sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)!;
    window.location.hash = `#id_token=not-a-jwt&state=${encodeURIComponent(state)}`;
    await mod.consumeGoogleIdTokenFromHash();

    await mod.signInWithGoogle();
    state = sessionStorage.getItem(mod.GOOGLE_STATE_STORAGE_KEY)!;
    window.location.hash = `#id_token=hdr.${'a'.repeat(4100)}.sig&state=${encodeURIComponent(state)}`;
    await mod.consumeGoogleIdTokenFromHash();

    expect(auth.signInWithIdToken).not.toHaveBeenCalled();
    expect(replaceStateSpy).toHaveBeenCalledTimes(2);
    replaceStateSpy.mockRestore();
  });

  it('falls back to Supabase OAuth for Google when VITE_GOOGLE_CLIENT_ID is empty', async () => {
    const { mod, auth } = await loadModule({ ...env, googleClientId: '' });
    const result = await mod.signInWithGoogle();
    expect(result.error).toBeNull();
    expect(assignMock).not.toHaveBeenCalled();
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: 'https://basiclanguage.school' },
    });
  });

  it('signs in with GitHub and redirects back to the site origin', async () => {
    const { mod, auth } = await loadModule(env);
    await mod.signInWithGithub();
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: { redirectTo: 'https://basiclanguage.school' },
    });
  });

  it('signs in with Microsoft Entra requesting email, profile and openid scopes', async () => {
    const { mod, auth } = await loadModule(env);
    await mod.signInWithEntra();
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'azure',
      options: { redirectTo: 'https://basiclanguage.school', scopes: 'email profile openid' },
    });
  });

  it('passes OAuth errors back to the caller', async () => {
    const auth = makeAuthMock();
    const boom = new Error('provider disabled');
    auth.signInWithOAuth.mockResolvedValue({ error: boom });
    const { mod } = await loadModule({ ...env, googleClientId: '' }, auth);
    expect((await mod.signInWithGoogle()).error).toBe(boom);
    expect((await mod.signInWithGithub()).error).toBe(boom);
    expect((await mod.signInWithEntra()).error).toBe(boom);
  });

  it('signs out through the client and surfaces its error', async () => {
    const auth = makeAuthMock();
    const { mod } = await loadModule(env, auth);
    expect(await mod.signOutUser()).toEqual({ error: null });
    expect(auth.signOut).toHaveBeenCalledTimes(1);

    const failure = new Error('network');
    auth.signOut.mockResolvedValue({ error: failure });
    expect((await mod.signOutUser()).error).toBe(failure);
  });

  it('returns the current user from the session', async () => {
    const { mod } = await loadModule(env);
    expect(await mod.getCurrentUser()).toEqual({ id: 'u1', email: 'a@b.c' });
  });

  it('returns null when nobody is signed in', async () => {
    const auth = makeAuthMock();
    auth.getUser.mockResolvedValue({ data: { user: null } });
    const { mod } = await loadModule(env, auth);
    expect(await mod.getCurrentUser()).toBeNull();
  });
});
