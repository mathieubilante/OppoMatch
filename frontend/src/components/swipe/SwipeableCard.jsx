import { useState, useRef, useEffect } from 'react';
import { THEME } from '../../config/styles';

// Composant de card avec support du Swipe (sans animation library d'abord)
export const SwipeableCard = ({ card, onSwipe, onPass, animations = true }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const containerRef = useRef(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);

  const handleMouseDown = (e) => {
    if (!animations) return;
    setIsDragging(true);
    startXRef.current = e.clientX || e.touches?.[0]?.clientX;
    startYRef.current = e.clientY || e.touches?.[0]?.clientY;
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !animations) return;
    const currentX = e.clientX || e.touches?.[0]?.clientX;
    const currentY = e.clientY || e.touches?.[0]?.clientY;
    const x = currentX - startXRef.current;
    setDragX(x);
    setDragY(currentY - startYRef.current);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    if (Math.abs(dragX) > 100) {
      if (dragX > 0) {
        onSwipe?.(card);
      } else {
        onPass?.(card);
      }
    }
    setDragX(0);
    setDragY(0);
  };

  useEffect(() => {
    if (!animations) return;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragX]);

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
      style={{
        background: THEME.colors.bg.secondary,
        borderRadius: THEME.radius.lg,
        padding: 16,
        border: `1px solid ${THEME.colors.bg.tertiary}`,
        boxShadow: THEME.shadows.lg,
        cursor: animations ? 'grab' : 'default',
        transform: isDragging && animations
          ? `translateX(${dragX}px) translateY(${dragY}px) rotate(${dragX * 0.1}deg)`
          : 'translateX(0)',
        transition: !isDragging ? `transform ${THEME.transitions.normal}` : 'none',
        userSelect: 'none',
        width: '100%',
        maxWidth: 400,
        margin: '0 auto'
      }}
    >
      {/* Indicateur de direction */}
      {isDragging && animations && (
        <div style={{
          position: 'absolute',
          top: 16,
          right: 16,
          fontSize: 28,
          opacity: dragX > 50 ? 1 : 0,
          transform: `scale(${Math.min(Math.abs(dragX) / 100, 1)})`,
          transition: 'opacity 0.2s, transform 0.2s'
        }}>
          ✓
        </div>
      )}
      {isDragging && animations && (
        <div style={{
          position: 'absolute',
          top: 16,
          left: 16,
          fontSize: 28,
          opacity: dragX < -50 ? 1 : 0,
          transform: `scale(${Math.min(Math.abs(dragX) / 100, 1)})`,
          transition: 'opacity 0.2s, transform 0.2s'
        }}>
          ✗
        </div>
      )}

      {/* Contenu de la card */}
      {card.logo && (
        <div style={{
          width: 50,
          height: 50,
          borderRadius: THEME.radius.md,
          background: card.color || THEME.colors.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 24,
          fontWeight: 700,
          color: '#FFF',
          marginBottom: 12
        }}>
          {card.logo}
        </div>
      )}

      <h3 style={{
        fontSize: 18,
        fontWeight: 700,
        margin: '0 0 4px',
        color: THEME.colors.text.primary
      }}>
        {card.title}
      </h3>

      <p style={{
        fontSize: 14,
        color: THEME.colors.text.secondary,
        margin: '0 0 12px'
      }}>
        {card.company} • {card.location}
      </p>

      <p style={{
        fontSize: 13,
        color: THEME.colors.text.secondary,
        margin: '0 0 12px',
        lineHeight: 1.5
      }}>
        {card.desc}
      </p>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
        paddingTop: 12,
        borderTop: `1px solid ${THEME.colors.bg.tertiary}`
      }}>
        <div>
          <span style={{
            fontSize: 12,
            color: THEME.colors.text.secondary
          }}>
            Type: {card.type}
          </span>
          <br />
          <span style={{
            fontSize: 12,
            color: THEME.colors.success,
            fontWeight: 600
          }}>
            {card.salary}
          </span>
        </div>
        <div style={{
          fontSize: 20,
          fontWeight: 700,
          color: THEME.colors.primary
        }}>
          {card.match}%
        </div>
      </div>

      {card.tags && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          marginTop: 12
        }}>
          {card.tags.map(tag => (
            <span
              key={tag}
              style={{
                fontSize: 11,
                background: THEME.colors.primary + '20',
                color: THEME.colors.primary,
                padding: '4px 8px',
                borderRadius: THEME.radius.full,
                fontWeight: 600
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// Boutons de contrôle Tinder-like
export const SwipeControls = ({ onPass, onLike, loading = false }) => {
  return (
    <div style={{
      display: 'flex',
      gap: 12,
      justifyContent: 'center',
      marginTop: 24
    }}>
      <button
        onClick={onPass}
        disabled={loading}
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: `2px solid ${THEME.colors.error}`,
          background: 'transparent',
          color: THEME.colors.error,
          fontSize: 24,
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: `all ${THEME.transitions.fast}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: loading ? 0.6 : 1
        }}
      >
        ✗
      </button>

      <button
        onClick={onLike}
        disabled={loading}
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: `2px solid ${THEME.colors.success}`,
          background: 'transparent',
          color: THEME.colors.success,
          fontSize: 24,
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: `all ${THEME.transitions.fast}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: loading ? 0.6 : 1
        }}
      >
        ✓
      </button>
    </div>
  );
};
