import React from 'react';
import { motion } from 'framer-motion';

interface ProgressRingProps {
  percentage: number;
  timeLabel: string;
  subjectLabel: string;
  variant: 'study' | 'rest' | 'paused' | 'complete';
  state: 'running' | 'idle' | 'paused';
  onTimeClick?: () => void;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  timeLabel,
  subjectLabel,
  variant,
  state,
  onTimeClick,
}) => {
  // circumference for r=45 is 2 * Math.PI * 45 = 282.74
  const circumference = 282.74;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine indicator colors based on state/variant
  const colors = {
    study: 'text-[#4edea3] dark:text-secondary-fixed-dim',
    rest: 'text-[#ff6b6b] dark:text-error',
    paused: 'text-outline-variant/60',
    complete: 'text-[#adc6ff] dark:text-primary-fixed-dim',
  };

  const currentColorClass = colors[variant] || colors.study;

  const ringVariants: any = {
    running: { scale: 1 },
    paused: {
      scale: [1, 1.01, 1],
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
    idle: { scale: 1 },
  };

  return (
    <motion.div
      variants={ringVariants}
      animate={state}
      onClick={onTimeClick}
      className="relative w-72 h-72 my-6 flex items-center justify-center group cursor-pointer active:scale-95 transition-transform"
    >
      {/* SVG Progress Ring */}
      <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        {/* Background Ring */}
        <circle
          className="text-surface-container-high dark:text-surface-container-highest opacity-50"
          cx="50"
          cy="50"
          fill="none"
          r="45"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        {/* Active Progress Ring (Glow Effect) */}
        <motion.circle
          className={`${currentColorClass} ${state === 'running' ? 'ring-glow' : ''} transition-all duration-300 ease-out`}
          cx="50"
          cy="50"
          fill="none"
          r="45"
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeWidth="4"
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      </svg>

      {/* Inner Glass Circle for depth */}
      <div 
        className="absolute inset-4 rounded-full bg-surface/40 dark:bg-surface-dim/40 backdrop-blur-xl border border-white/50 dark:border-white/10 shadow-[inset_0_4px_12px_rgba(255,255,255,0.8),0_8px_32px_rgba(0,0,0,0.05)] flex flex-col items-center justify-center"
      >
        <span 
          className="font-display-lg text-[44px] font-bold text-on-primary-fixed dark:text-primary-fixed-dim tracking-tight"
          style={{ textShadow: state === 'running' ? '0 2px 10px rgba(0, 0, 0, 0.05)' : 'none' }}
        >
          {timeLabel}
        </span>
        <span className="font-label-sm text-label-sm text-secondary dark:text-secondary-fixed-dim mt-0.5 font-bold">
          {variant === 'study' && `${subjectLabel || '과목'} 진행중`}
          {variant === 'rest' && `휴식 진행중 (${subjectLabel})`}
          {variant === 'paused' && '일시정지됨'}
          {variant === 'complete' && '기록 완료'}
          {state === 'idle' && '측정 대기중'}
        </span>
      </div>
    </motion.div>
  );
};

