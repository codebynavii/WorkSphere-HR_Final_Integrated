import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: vi.fn(),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<div>Admin Dashboard</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Login page', () => {
  const toast = { success: vi.fn(), error: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    useToast.mockReturnValue(toast);
  });

  it('shows validation errors and does not call login when the form is empty', async () => {
    const login = vi.fn();
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();

    renderLogin();
    await user.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(screen.getByText('Password is required.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('rejects an invalid email format', async () => {
    const login = vi.fn();
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/email address/i), 'not-an-email');
    await user.type(screen.getByLabelText(/password/i), 'somepassword');
    await user.click(screen.getByRole('button', { name: /login/i }));

    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('submits valid credentials, shows a success toast, and navigates to the role home', async () => {
    const login = vi.fn().mockResolvedValue({ role: 'ADMIN', full_name: 'Alex Morgan' });
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/email address/i), 'admin@worksphere.com');
    await user.type(screen.getByLabelText(/password/i), 'Admin@123');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => expect(login).toHaveBeenCalledWith('admin@worksphere.com', 'Admin@123', true));
    await waitFor(() => expect(screen.getByText('Admin Dashboard')).toBeInTheDocument());
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Alex Morgan'));
  });

  it('shows an error toast when login fails', async () => {
    const login = vi.fn().mockRejectedValue({ response: { data: { message: 'Invalid credentials.' } } });
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();

    renderLogin();
    await user.type(screen.getByLabelText(/email address/i), 'admin@worksphere.com');
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Invalid credentials.'));
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('respects the remember-me checkbox when unchecked', async () => {
    const login = vi.fn().mockResolvedValue({ role: 'EMPLOYEE', full_name: 'Taylor Reed' });
    useAuth.mockReturnValue({ login });
    const user = userEvent.setup();

    renderLogin();
    await user.click(screen.getByLabelText(/remember me/i));
    await user.type(screen.getByLabelText(/email address/i), 'employee@worksphere.com');
    await user.type(screen.getByLabelText(/password/i), 'Employee@123');
    await user.click(screen.getByRole('button', { name: /login/i }));

    await waitFor(() => expect(login).toHaveBeenCalledWith('employee@worksphere.com', 'Employee@123', false));
  });
});
