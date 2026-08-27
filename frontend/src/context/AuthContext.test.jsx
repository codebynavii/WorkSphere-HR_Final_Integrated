import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { authService } from '../services/authService';
import { tokenStorage } from '../utils/tokenStorage';

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    logout: vi.fn(),
    me: vi.fn(),
  },
}));

function Probe() {
  const { user, loading, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <div data-testid="loading">{String(loading)}</div>
      <div data-testid="authed">{String(isAuthenticated)}</div>
      <div data-testid="role">{user?.role || 'none'}</div>
      <button onClick={() => login('admin@worksphere.com', 'Admin@123')}>do-login</button>
      <button onClick={() => logout()}>do-logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it('starts unauthenticated with no stored token and stops loading', async () => {
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('authed')).toHaveTextContent('false');
    expect(authService.me).not.toHaveBeenCalled();
  });

  it('loads the current user on mount when a token already exists', async () => {
    tokenStorage.setTokens('existing-access', 'existing-refresh', true);
    authService.me.mockResolvedValue({ data: { id: 1, email: 'admin@worksphere.com', role: 'ADMIN' } });

    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('true'));
    expect(screen.getByTestId('role')).toHaveTextContent('ADMIN');
  });

  it('clears tokens if the stored token is invalid', async () => {
    tokenStorage.setTokens('bad-access', 'bad-refresh', true);
    authService.me.mockRejectedValue(new Error('401'));

    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('false'));
    expect(tokenStorage.getAccess()).toBeNull();
  });

  it('login() stores tokens and updates user state', async () => {
    authService.login.mockResolvedValue({
      data: { access: 'new-access', refresh: 'new-refresh', user: { id: 2, email: 'admin@worksphere.com', role: 'ADMIN' } },
    });

    const user = userEvent.setup();
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));

    await user.click(screen.getByText('do-login'));
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('true'));
    expect(tokenStorage.getAccess()).toBe('new-access');
  });

  it('logout() clears tokens and user state even if the API call fails', async () => {
    tokenStorage.setTokens('a', 'r', true);
    authService.me.mockResolvedValue({ data: { id: 1, email: 'x@worksphere.com', role: 'EMPLOYEE' } });
    authService.logout.mockRejectedValue(new Error('network error'));

    const user = userEvent.setup();
    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('true'));

    await act(async () => {
      await user.click(screen.getByText('do-logout'));
    });

    expect(screen.getByTestId('authed')).toHaveTextContent('false');
    expect(tokenStorage.getAccess()).toBeNull();
  });

  it('reacts to a ws-session-expired event by clearing the user', async () => {
    tokenStorage.setTokens('a', 'r', true);
    authService.me.mockResolvedValue({ data: { id: 1, email: 'x@worksphere.com', role: 'EMPLOYEE' } });

    render(<AuthProvider><Probe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('true'));

    act(() => {
      window.dispatchEvent(new CustomEvent('ws-session-expired'));
    });

    await waitFor(() => expect(screen.getByTestId('authed')).toHaveTextContent('false'));
  });
});
