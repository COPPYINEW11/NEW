import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Trash2, Award, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { GlassCard } from './GlassCard';

interface DevToolsProps {
  points: number;
  level: number;
  addPoints: (amount: number) => void;
  clearLogs: () => void;
  fastForwardTimer?: () => void;
  isTimerActive: boolean;
}

export const DevTools: React.FC<DevToolsProps> = ({
  points,
  level,
  addPoints,
  clearLogs,
  fastForwardTimer,
  isTimerActive,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-2.5 px-4 rounded-xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-white/5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Wrench size={14} className="text-[var(--accent-level)]" />
          <span>개발자 도구 (DevTools)</span>
        </div>
        {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'tween', duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2">
              <GlassCard padding="md" className="flex flex-col gap-3 bg-[var(--accent-secondary)]/5 border-[var(--accent-secondary)]/20">
                <div className="flex justify-between items-center text-[11px] text-[var(--text-disabled)] font-bold border-b border-white/5 pb-1">
                  <span>현 상태: Lv.{level} ({points} pts)</span>
                  <span className="text-[var(--accent-secondary)]">⚠️ 디버깅용 제어기</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => addPoints(250)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[var(--accent-primary)]/10 hover:bg-[var(--accent-primary)]/20 border border-[var(--accent-primary)]/20 text-[11px] font-bold text-[var(--accent-primary)] cursor-pointer"
                  >
                    <Zap size={12} />
                    <span>+250 XP (집중)</span>
                  </button>

                  <button
                    onClick={() => addPoints(1000)}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[var(--accent-gold)]/10 hover:bg-[var(--accent-gold)]/20 border border-[var(--accent-gold)]/20 text-[11px] font-bold text-[var(--accent-gold)] cursor-pointer"
                  >
                    <Award size={12} />
                    <span>+1000 XP (레벨업)</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-0.5">
                  <button
                    onClick={fastForwardTimer}
                    disabled={!isTimerActive}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-[11px] font-bold cursor-pointer transition-all ${
                      isTimerActive
                        ? 'bg-[var(--accent-level)]/10 hover:bg-[var(--accent-level)]/20 border-[var(--accent-level)]/20 text-[var(--accent-level)]'
                        : 'bg-white/[0.02] border-white/5 text-[var(--text-disabled)]/30 cursor-not-allowed'
                    }`}
                  >
                    <Zap size={12} className={isTimerActive ? 'animate-bounce' : ''} />
                    <span>타이머 100% 완료</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm('모든 공부 기록과 랭킹, 설정을 초기화하시겠습니까?')) {
                        clearLogs();
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[var(--accent-secondary)]/10 hover:bg-[var(--accent-secondary)]/20 border border-[var(--accent-secondary)]/20 text-[11px] font-bold text-[var(--accent-secondary)] cursor-pointer"
                  >
                    <Trash2 size={12} />
                    <span>모든 데이터 리셋</span>
                  </button>
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
