import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DataTable from './DataTable';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status', render: (row) => `[${row.status}]` },
];

describe('DataTable', () => {
  it('shows a loading spinner while loading', () => {
    render(<DataTable columns={columns} rows={[]} loading />);
    // Rendered twice by design: once visually-hidden for screen readers, once visible.
    expect(screen.getAllByText('Loading records...').length).toBeGreaterThan(0);
  });

  it('shows an empty state when there are no rows', () => {
    render(<DataTable columns={columns} rows={[]} loading={false} emptyTitle="Nothing here" emptySubtitle="Add something" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Add something')).toBeInTheDocument();
  });

  it('renders rows with default and custom cell renderers', () => {
    const rows = [{ id: 1, name: 'Alex Morgan', status: 'ACTIVE' }];
    render(<DataTable columns={columns} rows={rows} loading={false} />);
    expect(screen.getByText('Alex Morgan')).toBeInTheDocument();
    expect(screen.getByText('[ACTIVE]')).toBeInTheDocument();
  });

  it('hides pagination controls when there is only one page', () => {
    const rows = [{ id: 1, name: 'A', status: 'ACTIVE' }];
    render(<DataTable columns={columns} rows={rows} loading={false} page={1} totalPages={1} />);
    expect(screen.queryByText(/Page \d+ of \d+/)).not.toBeInTheDocument();
  });

  it('shows pagination controls and calls onPageChange', () => {
    const rows = [{ id: 1, name: 'A', status: 'ACTIVE' }];
    const onPageChange = vi.fn();
    render(<DataTable columns={columns} rows={rows} loading={false} page={2} totalPages={3} onPageChange={onPageChange} />);

    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();

    const prevButton = screen.getByText(/Prev/);
    const nextButton = screen.getByText(/Next/);
    expect(prevButton).toBeEnabled();
    expect(nextButton).toBeEnabled();

    fireEvent.click(nextButton);
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.click(prevButton);
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('disables Prev on the first page and Next on the last page', () => {
    const rows = [{ id: 1, name: 'A', status: 'ACTIVE' }];
    render(<DataTable columns={columns} rows={rows} loading={false} page={1} totalPages={2} onPageChange={() => {}} />);
    expect(screen.getByText(/Prev/)).toBeDisabled();
    expect(screen.getByText(/Next/)).toBeEnabled();
  });
});
