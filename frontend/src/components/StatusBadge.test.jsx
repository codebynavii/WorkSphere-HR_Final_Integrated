import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StatusBadge from './StatusBadge';

describe('StatusBadge', () => {
  it('renders nothing when status is falsy', () => {
    const { container } = render(<StatusBadge status={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a success badge for ACTIVE', () => {
    render(<StatusBadge status="ACTIVE" />);
    const badge = screen.getByText('ACTIVE');
    expect(badge).toHaveClass('ws-badge-success');
  });

  it('renders a warning badge for PENDING', () => {
    render(<StatusBadge status="PENDING" />);
    expect(screen.getByText('PENDING')).toHaveClass('ws-badge-warning');
  });

  it('renders a danger badge for REJECTED', () => {
    render(<StatusBadge status="REJECTED" />);
    expect(screen.getByText('REJECTED')).toHaveClass('ws-badge-danger');
  });

  it('formats underscored statuses with spaces', () => {
    render(<StatusBadge status="HALF_DAY" />);
    expect(screen.getByText('HALF DAY')).toBeInTheDocument();
  });

  it('falls back to a neutral badge for an unknown status', () => {
    render(<StatusBadge status="SOMETHING_ELSE" />);
    expect(screen.getByText('SOMETHING ELSE')).toHaveClass('ws-badge-neutral');
  });
});
