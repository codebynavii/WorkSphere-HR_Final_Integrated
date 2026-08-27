const ACCESS_KEY = 'ws_access_token';
const REFRESH_KEY = 'ws_refresh_token';

const activeStore = () => (localStorage.getItem(REFRESH_KEY) ? localStorage : sessionStorage);

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_KEY) || sessionStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY),
  setTokens: (access, refresh, remember = true) => {
    const store = refresh ? (remember ? localStorage : sessionStorage) : activeStore();
    if (access) store.setItem(ACCESS_KEY, access);
    if (refresh) store.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};
