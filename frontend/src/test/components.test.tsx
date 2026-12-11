import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pagination } from '../components/Pagination';
import { StatusBadge } from '../components/StatusBadge';
import { formatDuration, formatMonth, initials } from '../utils/format';

describe('StatusBadge', () => {
  it('renders a readable label for student statuses', () => {
    render(<StatusBadge status="GRADUATED" />);
    expect(screen.getByText('Graduated')).toBeInTheDocument();
  });

  it('renders course statuses distinctly', () => {
    render(<StatusBadge status="INACTIVE" kind="course" />);
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });
});

describe('Pagination', () => {
  it('summarises the visible range', () => {
    render(
      <Pagination page={1} totalPages={4} totalElements={32} size={8} onPageChange={() => undefined} />,
    );
    expect(screen.getByText(/Showing/)).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 4')).toBeInTheDocument();
    expect(screen.getByLabelText('Next page')).toBeEnabled();
    expect(screen.getByLabelText('Previous page')).toBeEnabled();
  });
});

describe('format helpers', () => {
  it('builds initials from a full name', () => {
    expect(initials('Ada Lovelace')).toBe('AL');
  });

  it('formats course duration in years', () => {
    expect(formatDuration(24)).toBe('2 years');
    expect(formatDuration(18)).toBe('18 months');
  });

  it('formats chart month keys', () => {
    expect(formatMonth('2026-09')).toBe('Sep');
  });
});
