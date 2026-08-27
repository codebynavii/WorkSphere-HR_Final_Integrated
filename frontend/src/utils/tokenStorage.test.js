import { beforeEach, describe, expect, it } from 'vitest';
import { tokenStorage } from './tokenStorage';

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('stores tokens in localStorage when remember is true', () => {
    tokenStorage.setTokens('access-1', 'refresh-1', true);
    expect(localStorage.getItem('ws_access_token')).toBe('access-1');
    expect(localStorage.getItem('ws_refresh_token')).toBe('refresh-1');
    expect(sessionStorage.getItem('ws_refresh_token')).toBeNull();
  });

  it('stores tokens in sessionStorage when remember is false', () => {
    tokenStorage.setTokens('access-2', 'refresh-2', false);
    expect(sessionStorage.getItem('ws_access_token')).toBe('access-2');
    expect(sessionStorage.getItem('ws_refresh_token')).toBe('refresh-2');
    expect(localStorage.getItem('ws_refresh_token')).toBeNull();
  });

  it('getAccess reads from either storage', () => {
    sessionStorage.setItem('ws_access_token', 'from-session');
    expect(tokenStorage.getAccess()).toBe('from-session');
  });

  it('a token refresh (access-only) is written to whichever store already holds the refresh token', () => {
    tokenStorage.setTokens('access-1', 'refresh-1', false); // sessionStorage
    tokenStorage.setTokens('access-2', null); // refresh-only update, no remember flag passed
    expect(sessionStorage.getItem('ws_access_token')).toBe('access-2');
    expect(localStorage.getItem('ws_access_token')).toBeNull();
  });

  it('clear removes tokens from both storages', () => {
    tokenStorage.setTokens('a', 'r', true);
    tokenStorage.clear();
    expect(localStorage.getItem('ws_access_token')).toBeNull();
    expect(localStorage.getItem('ws_refresh_token')).toBeNull();
    expect(sessionStorage.getItem('ws_access_token')).toBeNull();
    expect(sessionStorage.getItem('ws_refresh_token')).toBeNull();
  });
});
