/**
 * D3 Healthcare Color Palette Constants
 * Based on the provided color palette specification
 */

export const colors = {
  // Sky Blues (Primary)
  sky: {
    DEFAULT: '#B9D4EE',
    dark: '#8FBCE6',
    light: '#D8EAF7',
    pale: '#EEF6FC',
  },

  // Navy (Text & Accents)
  navy: {
    DEFAULT: '#2A4A6B',
    light: '#3D6391',
  },

  // Slate (Supporting)
  slate: {
    DEFAULT: '#4E6E8E',
    light: '#7A9AB5',
  },

  // Text Colors
  text: {
    primary: '#1E3A8A',
    secondary: '#3D6391',
    muted: '#8FAFC8',
  },

  // Status Colors
  status: {
    critical: {
      DEFAULT: '#EF4444',
      bg: '#FDF0F0',
    },
    warning: {
      DEFAULT: '#F59E0B',
      bg: '#FDF6ED',
    },
    normal: {
      DEFAULT: '#3FB950',
      bg: '#EEF9F4',
    },
  },

  // UI Elements
  card: {
    bg: 'rgba(255, 255, 255, 0.82)',
    bgSecondary: 'rgba(234, 245, 255, 0.82)',
    border: 'rgba(185, 212, 238, 0.5)',
  },

  // Borders
  border: {
    DEFAULT: '#EAF5FF',
    input: '#D6E6F5',
  },
} as const;

export const typography = {
  fontFamily: {
    sans: 'var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif',
    heading: 'var(--font-poppins), ui-serif, Georgia, serif',
  },
} as const;
