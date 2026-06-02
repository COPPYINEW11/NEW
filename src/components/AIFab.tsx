import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send } from 'lucide-react';

interface AIFabProps {
  onStartTimer: (subject: string, mode: 'pomodoro' | 'countdown' | 'stopwatch') => void;
  onAddMemo: (subject: string, memo: string) => void;
  onAddSchedule: (subject: string, time: string, title: string) => void;
  onToggleLock: (locked: boolean) => void;
  onResetSchedule: () => void;
  availableSubjects: string[];
  addSubject: (name: string, color: string) => void;
}

export const AIFab: React.FC<AIFabProps> = ({
  onStartTimer,
  onAddMemo,
  onAddSchedule,
  onToggleLock,
  onResetSchedule,
  availableSubjects,
  addSubject,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  
  const autoCollapseTimer = useRef<any>(null);
  const fabRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset collapse timer upon user activity
  const resetCollapseTimer = () => {
    if (autoCollapseTimer.current) {
      clearTimeout(autoCollapseTimer.current);
    }
    
    // Auto-collapse after 3 seconds of no activity
    autoCollapseTimer.current = setTimeout(() => {
      // Only collapse if the input is empty OR if user hasn't typed for 3s
      // To prevent disrupting active typing, we can collapse if they stop typing for 3s and input is empty,
      // or if they have text but don't submit. Let's collapse if input is empty, or unconditionally to satisfy "3초 미사용 시 다시 축소"
      if (!inputText) {
        setIsExpanded(false);
      }
    }, 3000);
  };

  // Monitor clicks outside the FAB to collapse
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      resetCollapseTimer();
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (autoCollapseTimer.current) clearTimeout(autoCollapseTimer.current);
    };
  }, [isExpanded, inputText]);

  // Keep input focused when expanded
  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    resetCollapseTimer(); // reset timer on keystrokes
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setIsError(false);
    setInputText('');

    // AI Heuristics Regex Parsing
    // 1. Timer: [Subject] Pomodoro / Timer / Start
    const timerRegex = /\[([^\]]+)\]\s*(뽀모도로|타이머|스톱워치|시작)/;
    const timerMatch = text.match(timerRegex);

    if (timerMatch) {
      const subject = timerMatch[1].trim();
      const action = timerMatch[2].trim();
      
      // Determine mode
      let mode: 'pomodoro' | 'countdown' | 'stopwatch' = 'countdown';
      if (action === '뽀모도로') mode = 'pomodoro';
      else if (action === '스톱워치' || action === '시작') mode = 'stopwatch';

      if (!availableSubjects.includes(subject)) {
        addSubject(subject, '');
      }

      onStartTimer(subject, mode);
      showToast(`✨ AI: ${subject} ${action === '뽀모도로' ? '뽀모도로 집중' : action === '타이머' ? '타이머' : '스톱워치'} 시작!`, false);
      setIsExpanded(false);
      return;
    }

    // 2. Memo: [Subject] (Memo - content)
    const memoRegex = /\[([^\]]+)\]\s*(?:\()?\s*메모\s*[:-]\s*([^)]+)(?:\))?/;
    const memoMatch = text.match(memoRegex);

    if (memoMatch) {
      const subject = memoMatch[1].trim();
      const content = memoMatch[2].trim();

      if (!availableSubjects.includes(subject)) {
        addSubject(subject, '');
      }

      onAddMemo(subject, content);
      showToast(`📝 AI: ${subject} 메모 기록완료!`, false);
      setIsExpanded(false);
      return;
    }

    // 3. Schedule: [Subject] 14:00 예습
    const scheduleRegex = /\[([^\]]+)\]\s*(\d{1,2}:\d{2})\s*(.+)/;
    const scheduleMatch = text.match(scheduleRegex);

    if (scheduleMatch) {
      const subject = scheduleMatch[1].trim();
      const time = scheduleMatch[2].trim();
      const title = scheduleMatch[3].trim();

      if (!availableSubjects.includes(subject)) {
        addSubject(subject, '');
      }

      onAddSchedule(subject, time, title);
      showToast(`📅 AI: ${time} [${subject}] 일정 추가!`, false);
      setIsExpanded(false);
      return;
    }

    // 4. Time table resets & locks
    if (text.includes('초기화') && (text.includes('시간표') || text.includes('전체'))) {
      onResetSchedule();
      showToast(`🗑️ AI: 시간표 초기화를 실행합니다.`, false);
      setIsExpanded(false);
      return;
    }

    if (text.includes('잠금')) {
      const lock = !text.includes('해제');
      onToggleLock(lock);
      showToast(`🔒 AI: 시간표 편집을 ${lock ? '잠금' : '해제'}했습니다.`, false);
      setIsExpanded(false);
      return;
    }

    // Default error
    showToast(`⚠️ 예: [수학] 뽀모도로 / [영어] (메모 - 단어)`, true);
    setIsExpanded(false);
  };

  const showToast = (msg: string, err: boolean) => {
    setToastMsg(msg);
    setIsError(err);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // External trigger for Calendar clicks (auto populates input field and expands AIFab)
  useEffect(() => {
    const handleAICalendarClick = (e: any) => {
      const { dateStr } = e.detail;
      setIsExpanded(true);
      setInputText(`[과목] 10:00 ${dateStr} 일정`);
      resetCollapseTimer();
    };
    window.addEventListener('ai-calendar-click', handleAICalendarClick);
    return () => window.removeEventListener('ai-calendar-click', handleAICalendarClick);
  }, []);

  return (
    <>
      {/* Toast Alert overlay */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-16 left-6 right-6 z-50 p-3 rounded-xl text-xs font-bold text-center border shadow-lg backdrop-blur-md"
            style={{
              backgroundColor: isError ? 'rgba(255, 107, 107, 0.15)' : 'rgba(78, 205, 196, 0.15)',
              borderColor: isError ? 'rgba(255, 107, 107, 0.3)' : 'rgba(78, 205, 196, 0.3)',
              color: isError ? 'var(--accent-secondary)' : 'var(--accent-primary)',
            }}
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating AI Input Bar */}
      <div
        ref={fabRef}
        className="absolute left-4 right-4 z-40 flex justify-end"
        style={{ bottom: '105px' }} // Positioned directly above the bottom nav bar
      >
        <motion.div
          animate={{
            width: isExpanded ? '100%' : '48px',
            borderRadius: isExpanded ? '16px' : '9999px',
          }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="h-12 flex items-center border shadow-[0_4px_24px_rgba(0,0,0,0.25)] overflow-hidden"
          style={{
            background: 'rgba(22, 33, 62, 0.85)',
            borderColor: 'var(--glass-border)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          {isExpanded ? (
            /* Expanded Input Panel */
            <form onSubmit={handleSubmit} className="flex items-center w-full px-3 gap-2">
              <Sparkles className="text-[var(--accent-primary)] flex-shrink-0 animate-pulse" size={16} />
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={handleInputChange}
                onFocus={resetCollapseTimer}
                placeholder="[수학] 뽀모도로 또는 [영어] (메모 - 단어)"
                className="flex-1 bg-transparent text-[var(--text-primary)] text-xs placeholder-white/30 focus:outline-none"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-lg bg-[var(--accent-primary)] hover:opacity-90 text-black flex items-center justify-center cursor-pointer transition-opacity"
              >
                <Send size={12} />
              </button>
            </form>
          ) : (
            /* Circular Icon Button */
            <button
              onClick={() => setIsExpanded(true)}
              className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-level)] border border-white/10 text-slate-900 cursor-pointer hover:shadow-[0_4px_16px_rgba(78,205,196,0.4)] transition-all"
            >
              <Sparkles size={20} />
            </button>
          )}
        </motion.div>
      </div>
    </>
  );
};
