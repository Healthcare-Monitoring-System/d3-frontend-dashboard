import { describe, it, expect } from 'vitest';
import { getInitials } from '../getInitials';

describe('getInitials', () => {
  it('returns two initials for full name', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('returns single initial for one name', () => {
    expect(getInitials('John')).toBe('J');
  });

  it('returns max 2 initials for long names', () => {
    expect(getInitials('John Michael Doe')).toBe('JM');
  });

  it('uppercases initials', () => {
    expect(getInitials('john doe')).toBe('JD');
  });
});
