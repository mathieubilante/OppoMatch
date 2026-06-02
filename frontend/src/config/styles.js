// Styles réutilisables et thème centralisé
export const THEME = {
  colors: {
    primary: '#6C63FF',
    secondary: '#00C9A7',
    accent: '#FF6B6B',
    warning: '#FFBE9F',
    success: '#00C9A7',
    error: '#FF6B6B',
    bg: {
      primary: '#0F172A',
      secondary: '#1E293B',
      tertiary: '#334155'
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#94A3B8',
      tertiary: '#475569'
    }
  },
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px rgba(0, 0, 0, 0.1)',
    lg: '0 12px 24px rgba(108, 99, 255, 0.2)',
    xl: '0 20px 40px rgba(0, 0, 0, 0.2)'
  },
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999
  },
  transitions: {
    fast: '0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '0.5s cubic-bezier(0.4, 0, 0.2, 1)'
  }
};

// Styles réutilisables
export const COMMON_STYLES = {
  input: {
    width: '100%',
    padding: 16,
    background: THEME.colors.bg.secondary,
    border: `1px solid ${THEME.colors.bg.tertiary}`,
    borderRadius: THEME.radius.md,
    color: THEME.colors.text.primary,
    fontSize: 14,
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    transition: `border-color ${THEME.transitions.fast}, box-shadow ${THEME.transitions.fast}`,
    '&:focus': {
      outline: 'none',
      borderColor: THEME.colors.primary,
      boxShadow: `0 0 0 3px ${THEME.colors.primary}20`
    }
  },
  button: {
    primary: {
      padding: 16,
      background: THEME.colors.primary,
      border: 'none',
      borderRadius: THEME.radius.lg,
      color: THEME.colors.text.primary,
      fontWeight: 600,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      fontSize: 14,
      fontFamily: 'inherit'
    },
    secondary: {
      padding: 16,
      background: THEME.colors.bg.tertiary,
      border: 'none',
      borderRadius: THEME.radius.lg,
      color: THEME.colors.text.primary,
      fontWeight: 600,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      fontSize: 14,
      fontFamily: 'inherit'
    },
    ghost: {
      padding: 16,
      background: 'transparent',
      border: `2px solid ${THEME.colors.bg.tertiary}`,
      borderRadius: THEME.radius.lg,
      color: THEME.colors.text.primary,
      fontWeight: 600,
      cursor: 'pointer',
      transition: `all ${THEME.transitions.fast}`,
      fontSize: 14,
      fontFamily: 'inherit'
    }
  },
  card: {
    background: THEME.colors.bg.secondary,
    padding: 16,
    borderRadius: THEME.radius.lg,
    border: `1px solid ${THEME.colors.bg.tertiary}`,
    boxShadow: THEME.shadows.md
  },
  label: {
    fontSize: 12,
    color: THEME.colors.text.secondary,
    display: 'block',
    marginBottom: 6,
    fontWeight: 600
  }
};
