// Theme colors and styling constants
export const Colors = {
  primary: '#1193d4',
  backgroundLight: '#f6f7f8',
  backgroundDark: '#101c22',
  white: '#ffffff',
  black: '#000000',
  gray: '#6b7280',
  lightGray: '#9ca3af',
  darkGray: '#374151',
  red: '#ef4444',
  green: '#10b981',
  blue: '#3b82f6',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const Fonts = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  // If using custom fonts like Space Grotesk, define them here
  display: 'System',
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
};

export const Theme = {
  colors: Colors,
  fonts: Fonts,
  fontSizes: FontSizes,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
};