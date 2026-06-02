import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  padding?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  delay?: number;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  padding = 'md',
  interactive = false,
  delay = 0,
  onClick,
  className = '',
  style = {},
}) => {
  const paddingMap = {
    sm: 'p-3',   // 12px
    md: 'p-4',   // 16px
    lg: 'p-6',   // 24px
  };

  const interactiveAnimations = interactive
    ? {
        whileHover: { scale: 1.02, y: -4, transition: { duration: 0.15 } },
        whileTap: { scale: 0.97 },
      }
    : {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24, delay }}
      {...interactiveAnimations}
      onClick={onClick}
      className={`
        glass-panel
        ${paddingMap[padding]}
        ${interactive ? 'cursor-pointer hover:bg-[var(--glass-hover)]' : ''}
        ${className}
      `}
      style={{
        background: 'var(--glass-default)',
        backdropFilter: 'blur(var(--glass-blur))',
        WebkitBackdropFilter: 'blur(var(--glass-blur))',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-xl)',
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
};
