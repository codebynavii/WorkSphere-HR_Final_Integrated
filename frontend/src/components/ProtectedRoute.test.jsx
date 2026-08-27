import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../context/AuthContext';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

function renderWithRoute(initialPath, allowedRoles) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
        <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
          <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('shows a loading state while auth is resolving', () => {
    useAuth.mockReturnValue({ user: null, loading: true, isAuthenticated: false });
    renderWithRoute('/admin/dashboard', ['ADMIN']);
    // Rendered twice by design: once visually-hidden for screen readers, once visible.
    expect(screen.getAllByText('Checking your session...').length).toBeGreaterThan(0);
  });

  it('redirects to /login when not authenticated', () => {
    useAuth.mockReturnValue({ user: null, loading: false, isAuthenticated: false });
    renderWithRoute('/admin/dashboard', ['ADMIN']);
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects to /unauthorized when authenticated with the wrong role', () => {
    useAuth.mockReturnValue({ user: { role: 'EMPLOYEE' }, loading: false, isAuthenticated: true });
    renderWithRoute('/admin/dashboard', ['ADMIN']);
    expect(screen.getByText('Unauthorized Page')).toBeInTheDocument();
  });

  it('renders the protected content when authenticated with an allowed role', () => {
    useAuth.mockReturnValue({ user: { role: 'ADMIN' }, loading: false, isAuthenticated: true });
    renderWithRoute('/admin/dashboard', ['ADMIN']);
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('renders the protected content when no role restriction is given', () => {
    useAuth.mockReturnValue({ user: { role: 'MANAGER' }, loading: false, isAuthenticated: true });
    renderWithRoute('/admin/dashboard', undefined);
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });
});
