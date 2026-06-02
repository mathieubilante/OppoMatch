// Components réutilisables
import { THEME } from '../config/styles';

export const InputField = ({ label, error, touched, ...props }) => {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          fontSize: 12,
          color: THEME.colors.text.secondary,
          display: 'block',
          marginBottom: 6,
          fontWeight: 600
        }}>
          {label}
        </label>
      )}
      <input
        {...props}
        style={{
          ...THEME.colors.bg.secondary === props.style?.background
            ? {
              width: '100%',
              padding: 16,
              background: THEME.colors.bg.secondary,
              border: error && touched ? `2px solid ${THEME.colors.error}` : `1px solid ${THEME.colors.bg.tertiary}`,
              borderRadius: THEME.radius.md,
              color: THEME.colors.text.primary,
              fontSize: 14,
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              transition: `border-color ${THEME.transitions.fast}, box-shadow ${THEME.transitions.fast}`,
              ...props.style
            }
            : {
              width: '100%',
              padding: 16,
              background: THEME.colors.bg.secondary,
              border: error && touched ? `2px solid ${THEME.colors.error}` : `1px solid ${THEME.colors.bg.tertiary}`,
              borderRadius: THEME.radius.md,
              color: THEME.colors.text.primary,
              fontSize: 14,
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              transition: `border-color ${THEME.transitions.fast}, box-shadow ${THEME.transitions.fast}`,
              ...props.style
            }
        }}
      />
      {error && touched && (
        <p style={{
          fontSize: 12,
          color: THEME.colors.error,
          marginTop: 4,
          margin: 0
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export const SelectField = ({ label, options, error, touched, ...props }) => {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          fontSize: 12,
          color: THEME.colors.text.secondary,
          display: 'block',
          marginBottom: 6,
          fontWeight: 600
        }}>
          {label}
        </label>
      )}
      <select
        {...props}
        style={{
          width: '100%',
          padding: 12,
          background: THEME.colors.bg.secondary,
          border: error && touched ? `2px solid ${THEME.colors.error}` : `1px solid ${THEME.colors.bg.tertiary}`,
          borderRadius: THEME.radius.md,
          color: THEME.colors.text.primary,
          fontSize: 14,
          fontFamily: 'inherit',
          boxSizing: 'border-box',
          cursor: 'pointer',
          ...props.style
        }}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && touched && (
        <p style={{
          fontSize: 12,
          color: THEME.colors.error,
          marginTop: 4,
          margin: 0
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export const Button = ({ variant = 'primary', children, disabled, loading, ...props }) => {
  const variants = {
    primary: {
      background: THEME.colors.primary,
      color: THEME.colors.text.primary,
      border: 'none'
    },
    secondary: {
      background: THEME.colors.bg.tertiary,
      color: THEME.colors.text.primary,
      border: 'none'
    },
    ghost: {
      background: 'transparent',
      color: THEME.colors.primary,
      border: `2px solid ${THEME.colors.primary}`
    },
    success: {
      background: THEME.colors.success,
      color: THEME.colors.text.primary,
      border: 'none'
    },
    danger: {
      background: THEME.colors.error,
      color: THEME.colors.text.primary,
      border: 'none'
    }
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{
        ...variants[variant],
        padding: 16,
        borderRadius: THEME.radius.lg,
        fontWeight: 600,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        transition: `all ${THEME.transitions.fast}`,
        fontSize: 14,
        fontFamily: 'inherit',
        opacity: disabled || loading ? 0.6 : 1,
        ...props.style
      }}
    >
      {loading ? '⏳ ...' : children}
    </button>
  );
};

export const Card = ({ children, ...props }) => {
  return (
    <div
      {...props}
      style={{
        background: THEME.colors.bg.secondary,
        padding: 16,
        borderRadius: THEME.radius.lg,
        border: `1px solid ${THEME.colors.bg.tertiary}`,
        boxShadow: THEME.shadows.md,
        ...props.style
      }}
    >
      {children}
    </div>
  );
};

export const Badge = ({ children, variant = 'default', ...props }) => {
  const variants = {
    default: {
      background: THEME.colors.primary,
      color: THEME.colors.text.primary
    },
    success: {
      background: THEME.colors.success,
      color: THEME.colors.text.primary
    },
    warning: {
      background: THEME.colors.warning,
      color: THEME.colors.text.primary
    },
    error: {
      background: THEME.colors.error,
      color: THEME.colors.text.primary
    }
  };

  return (
    <span
      {...props}
      style={{
        ...variants[variant],
        padding: '4px 8px',
        borderRadius: THEME.radius.full,
        fontSize: 12,
        fontWeight: 600,
        display: 'inline-block',
        ...props.style
      }}
    >
      {children}
    </span>
  );
};

export const LoadingSpinner = ({ size = 40 }) => {
  return (
    <div style={{
      width: size,
      height: size,
      border: `4px solid ${THEME.colors.bg.tertiary}`,
      borderTopColor: THEME.colors.primary,
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }} />
  );
};
