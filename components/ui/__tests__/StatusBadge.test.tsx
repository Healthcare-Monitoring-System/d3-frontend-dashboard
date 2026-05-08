import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../StatusBadge';

describe('StatusBadge', () => {
  it('renders Normal label for normal status', () => {
    render(<StatusBadge status="normal" />);
    expect(screen.getByText('Normal')).toBeInTheDocument();
  });

  it('renders Warning label for warning status', () => {
    render(<StatusBadge status="warning" />);
    expect(screen.getByText('Warning')).toBeInTheDocument();
  });

  it('renders Critical label for critical status', () => {
    render(<StatusBadge status="critical" />);
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('renders icon by default', () => {
    const { container } = render(<StatusBadge status="normal" />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('hides icon when showIcon is false', () => {
    const { container } = render(<StatusBadge status="normal" showIcon={false} />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });
});
