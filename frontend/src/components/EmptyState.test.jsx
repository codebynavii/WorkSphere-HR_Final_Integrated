import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EmptyState from './EmptyState';

describe('EmptyState', () => {
  it('renders default title and subtitle', () => {
    render(<EmptyState />);
    expect(screen.getByText('No records found.')).toBeInTheDocument();
    expect(screen.getByText('Try changing your search or filter.')).toBeInTheDocument();
  });

  it('renders custom title and subtitle', () => {
    render(<EmptyState title="No employees found." subtitle="Add one to get started." />);
    expect(screen.getByText('No employees found.')).toBeInTheDocument();
    expect(screen.getByText('Add one to get started.')).toBeInTheDocument();
  });
});
