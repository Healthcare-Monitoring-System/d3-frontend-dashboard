import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../StatCard';

describe('StatCard', () => {
  it('renders metric label, value, and subtitle', () => {
    render(<StatCard label="Critical Patients" value={3} sub="Needs immediate review" />);

    expect(screen.getByText('Critical Patients')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Needs immediate review')).toBeInTheDocument();
  });

  it('applies the configured value color', () => {
    render(<StatCard label="Alerts" value={12} color="text-critical" />);

    expect(screen.getByText('12')).toHaveClass('text-critical');
  });

  it('renders decorative icon as hidden from assistive technology', () => {
    render(<StatCard label="Doctors Online" value={8} icon={<span>DR</span>} />);

    const iconWrapper = screen.getByText('DR').parentElement;
    expect(iconWrapper).toHaveAttribute('aria-hidden', 'true');
  });
});
