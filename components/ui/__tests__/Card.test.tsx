import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardContent, CardFooter } from '../Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('applies default variant classes', () => {
    const { container } = render(<Card>Test</Card>);
    expect(container.firstChild).toHaveClass('rounded-xl');
  });

  it('applies bordered variant', () => {
    const { container } = render(<Card variant="bordered">Test</Card>);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass('bg-surface');
    expect(el).toHaveClass('border');
  });

  it('applies padding sizes', () => {
    const { container } = render(<Card padding="lg">Test</Card>);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain('p-8');
  });

  it('accepts custom className', () => {
    const { container } = render(<Card className="custom">Test</Card>);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain('custom');
  });
});

describe('CardHeader', () => {
  it('renders title', () => {
    render(<CardHeader title="My Title" />);
    expect(screen.getByText('My Title')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<CardHeader title="T" description="Desc text" />);
    expect(screen.getByText('Desc text')).toBeInTheDocument();
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Body here</CardContent>);
    expect(screen.getByText('Body here')).toBeInTheDocument();
  });
});

describe('CardFooter', () => {
  it('renders children', () => {
    render(<CardFooter>Footer</CardFooter>);
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
