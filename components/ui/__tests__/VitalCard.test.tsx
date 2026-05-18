import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VitalCard } from '../VitalCard';

describe('VitalCard', () => {
  it('renders vital label, value, unit, and update time', () => {
    render(
      <VitalCard
        label="Heart Rate"
        value={88}
        unit="bpm"
        status="normal"
        lastUpdated="2 min ago"
      />,
    );

    expect(screen.getByText('Heart Rate')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();
    expect(screen.getByText('bpm')).toBeInTheDocument();
    expect(screen.getByText('Updated 2 min ago')).toBeInTheDocument();
  });

  it('renders warning state styling for abnormal vitals', () => {
    const { container } = render(
      <VitalCard label="Temperature" value="38.5" unit="C" status="warning" />,
    );

    expect(container.firstChild).toHaveClass('border-warning/20');
  });

  it('shows the supplied icon and trend indicator', () => {
    const { container } = render(
      <VitalCard
        label="SpO2"
        value={91}
        unit="%"
        status="critical"
        trend="down"
        icon={<span data-testid="vital-icon">O2</span>}
      />,
    );

    expect(screen.getByTestId('vital-icon')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
