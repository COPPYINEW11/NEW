import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { ProgressRing } from '../ProgressRing';
import { GlassCard } from '../GlassCard';
import type { TimerMode, TimerState } from '../../hooks/useTimer';

interface TimerScreenProps {
  timer: {
    mode: TimerMode;
    setMode: (m: TimerMode) => void;
    timerState: TimerState;
    sessionType: string;
    setSessionType: (t: string) => void;
    subjectName: string;
    setSubjectName: (s: string) => void;
    secondsRemaining: number;
    secondsElapsed: number;
    isFlipped: boolean;
    setIsFlipped: (f: boolean) => void;
    isFullscreen: boolean;
    setIsFullscreen: (f: boolean) => void;
    customFocusDuration: number;
    setCustomFocusDuration: (d: number) => void;
    customRestDuration: number;
    setCustomRestDuration: (d: number) => void;
    countdownDuration: number;
    setCountdownDuration: (d: number) => void;
    customActivities: string[];
    addCustomActivity: (name: string) => void;
    startTimer: (subject?: string, type?: string) => void;
    pauseTimer: () => void;
    stopTimerAndSave: () => void;
    resetTimer: () => void;
    triggerFlipSimulation: () => void;
  };
  subjects: Array<{ name: string; color: string }>;
  requireFlipSetting: boolean;
}

export const TimerScreen: React.FC<TimerScreenProps> = ({
  timer,
  subjects,
  requireFlipSetting,
}) => {
  const {
    mode,
    setMode,
    timerState,
    sessionType,
    setSessionType,
    subjectName,
    setSubjectName,
    secondsRemaining,
    secondsElapsed,
    isFlipped,
    isFullscreen,
    customFocusDuration,
    setCustomFocusDuration,
    customRestDuration,
    setCustomRestDuration,
    countdownDuration,
    setCountdownDuration,
    customActivities,
    addCustomActivity,
    startTimer,
    pauseTimer,
    stopTimerAndSave,
    resetTimer,
    triggerFlipSimulation,
  } = timer;

  const [focusMinInput, setFocusMinInput] = useState(customFocusDuration / 60);
  const [restMinInput, setRestMinInput] = useState(customRestDuration / 60);
  const [countdownMinInput, setCountdownMinInput] = useState(countdownDuration / 60);
  const [showConfigModal, setShowConfigModal] = useState(false);
  
  // Custom activity input state
  const [customActivityName, setCustomActivityName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getPercentageForRing = () => {
    if (mode === 'stopwatch') {
      return ((secondsElapsed % 60) / 60) * 100;
    }
    
    const total = mode === 'pomodoro'
      ? (sessionType === 'study' ? customFocusDuration : customRestDuration)
      : countdownDuration;
    return total > 0 ? (secondsRemaining / total) * 100 : 0;
  };

  const getTimeLabel = () => {
    return mode === 'stopwatch' ? formatTime(secondsElapsed) : formatTime(secondsRemaining);
  };

  const getTimerTitle = () => {
    if (sessionType === 'study') return subjectName;
    return sessionType;
  };

  const handleAddCustomActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customActivityName.trim()) return;
    addCustomActivity(customActivityName.trim());
    setSessionType(customActivityName.trim());
    setSubjectName('');
    setCustomActivityName('');
    setShowCustomInput(false);
  };

  // Base activities + custom ones
  const baseActivities = ['휴식', '식사', '수면'];
  const allActivities = [...baseActivities, ...customActivities];

  const handleSelectSubject = (name: string) => {
    setSubjectName(name);
    setSessionType('study');
  };

  const handleSelectActivity = (name: string) => {
    setSessionType(name);
    setSubjectName('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-transparent text-[var(--text-primary)] relative">
      
      {/* Main Canvas Area */}
      <main className="flex-1 w-full max-w-lg mx-auto flex flex-col items-center justify-center px-4 pt-4 pb-28 relative z-10 h-screen overflow-y-auto scroll-container">
        
        {/* Warning Banner */}
        {requireFlipSetting && timerState === 'running' && !isFlipped && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full p-2.5 bg-error-container/20 text-error border border-error/20 rounded-xl flex items-center gap-2 mb-2 text-xs font-bold shadow-sm"
          >
            <span className="material-symbols-outlined animate-pulse text-[18px]">warning</span>
            <span>기기를 뒤집어 집중을 시작하세요! (하단 시뮬레이터 사용)</span>
          </motion.div>
        )}

        {/* Record Categories (Glassmorphism Pills) */}
        {timerState === 'idle' && (
          <div className="w-full flex gap-2 overflow-x-auto pb-2 pt-2 no-scrollbar items-center justify-start mt-auto">
            {subjects.map((sub, idx) => {
              const isActive = sessionType === 'study' && subjectName === sub.name;
              return (
                <button
                  key={`sub-${idx}`}
                  onClick={() => handleSelectSubject(sub.name)}
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm shadow-sm whitespace-nowrap flex-shrink-0 transition-all cursor-pointer border ${
                    isActive 
                      ? 'bg-primary text-slate-900 border-primary font-bold shadow-[0_0_12px_rgba(78,205,196,0.3)]' 
                      : 'bg-white/5 border border-white/5 text-[var(--text-secondary)] hover:bg-white/10'
                  }`}
                  style={{
                    backgroundColor: isActive ? sub.color : undefined,
                    borderColor: isActive ? sub.color : undefined,
                  }}
                >
                  {sub.name} (집중)
                </button>
              );
            })}
            
            {allActivities.map((act, idx) => {
              const isActive = sessionType === act;
              return (
                <button
                  key={`act-${idx}`}
                  onClick={() => handleSelectActivity(act)}
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm shadow-sm whitespace-nowrap flex-shrink-0 transition-all cursor-pointer border ${
                    isActive 
                      ? 'bg-primary text-slate-900 border-primary font-bold shadow-[0_0_12px_rgba(78,205,196,0.3)]' 
                      : 'bg-white/5 border border-white/5 text-[var(--text-secondary)] hover:bg-white/10'
                  }`}
                >
                  {act}
                </button>
              );
            })}

            {!showCustomInput && (
              <button
                onClick={() => setShowCustomInput(true)}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/5 text-[var(--text-secondary)] flex items-center justify-center flex-shrink-0 hover:bg-white/10 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
              </button>
            )}
          </div>
        )}

        {/* Custom activity input form */}
        {showCustomInput && timerState === 'idle' && (
          <form onSubmit={handleAddCustomActivity} className="flex gap-2 mt-2 w-full max-w-[320px]">
            <input
              type="text"
              placeholder="활동명 입력"
              value={customActivityName}
              onChange={(e) => setCustomActivityName(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none flex-1 placeholder-white/30 outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-primary text-slate-900 text-xs font-bold rounded-lg cursor-pointer hover:opacity-90"
            >
              등록
            </button>
            <button
              type="button"
              onClick={() => setShowCustomInput(false)}
              className="px-2 py-1.5 bg-white/5 border border-white/5 text-[var(--text-secondary)] text-xs font-bold rounded-lg cursor-pointer"
            >
              취소
            </button>
          </form>
        )}

        {/* Progress Ring Visualizer */}
        <ProgressRing
          percentage={getPercentageForRing()}
          timeLabel={getTimeLabel()}
          subjectLabel={getTimerTitle()}
          variant={
            timerState === 'paused'
              ? 'paused'
              : mode === 'pomodoro' && sessionType !== 'study'
              ? 'rest'
              : secondsRemaining === 0 && mode !== 'stopwatch'
              ? 'complete'
              : 'study'
          }
          state={timerState}
          onTimeClick={() => {
            if (timerState === 'running') pauseTimer();
            else startTimer();
          }}
        />

        {/* Pomodoro Settings Quick Info Indicator */}
        {mode === 'pomodoro' && (
          <button 
            onClick={() => timerState === 'idle' && setShowConfigModal(true)}
            className={`flex items-center gap-1 font-label-sm text-label-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-sm ${
              timerState === 'idle' ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">settings</span>
            <span>{focusMinInput}분 집중 / {restMinInput}분 휴식</span>
          </button>
        )}

        {/* Countdown duration quick setup info */}
        {mode === 'countdown' && (
          <button 
            onClick={() => timerState === 'idle' && setShowConfigModal(true)}
            className={`flex items-center gap-1 font-label-sm text-label-sm text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 shadow-sm ${
              timerState === 'idle' ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">settings</span>
            <span>타이머 설정: {countdownMinInput}분</span>
          </button>
        )}

        {/* Mode Selector (Segmented Control) */}
        {timerState === 'idle' && (
          <div className="bg-white/5 backdrop-blur-md p-1.5 rounded-full flex w-full max-w-[320px] mt-6 shadow-sm border border-white/5 relative">
            {/* Sliding Pill Background */}
            <motion.div
              className="absolute top-1.5 bottom-1.5 bg-white/10 rounded-full shadow-sm z-0"
              style={{
                width: 'calc(33.333% - 4px)',
                left: mode === 'pomodoro' ? '6px' : mode === 'countdown' ? '33.333%' : '66.666%',
              }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            />
            
            <button
              onClick={() => setMode('pomodoro')}
              className={`flex-1 py-1.5 font-label-sm text-label-sm z-10 relative cursor-pointer transition-colors ${
                mode === 'pomodoro' ? 'text-[var(--accent-primary)] font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              뽀모도로
            </button>
            <button
              onClick={() => setMode('countdown')}
              className={`flex-1 py-1.5 font-label-sm text-label-sm z-10 relative cursor-pointer transition-colors ${
                mode === 'countdown' ? 'text-[var(--accent-primary)] font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              타이머
            </button>
            <button
              onClick={() => setMode('stopwatch')}
              className={`flex-1 py-1.5 font-label-sm text-label-sm z-10 relative cursor-pointer transition-colors ${
                mode === 'stopwatch' ? 'text-[var(--accent-primary)] font-bold' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              스톱워치
            </button>
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="flex items-center justify-center gap-6 mt-8 mb-auto">
          {/* Stop / Save button */}
          {timerState !== 'idle' && (
            <button
              onClick={stopTimerAndSave}
              className="w-14 h-14 rounded-full bg-surface/80 dark:bg-surface-container-high/80 backdrop-blur-xl border border-white/50 dark:border-white/10 text-on-surface-variant shadow-sm hover:bg-surface-container-high dark:hover:bg-inverse-surface/85 transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">stop</span>
              <span className="text-[10px] font-medium">저장</span>
            </button>
          )}

          {/* Central Play/Pause button */}
          {timerState === 'running' ? (
            <button
              onClick={pauseTimer}
              className="w-20 h-20 rounded-full bg-primary text-on-primary shadow-[0_8px_24px_rgba(0,88,190,0.4)] hover:scale-105 hover:bg-primary/95 transition-all flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>pause</span>
            </button>
          ) : (
            <button
              onClick={() => startTimer()}
              className="w-20 h-20 rounded-full bg-primary text-on-primary shadow-[0_8px_24px_rgba(0,88,190,0.4)] hover:scale-105 hover:bg-primary/95 transition-all flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
            </button>
          )}

          {/* Skip / Reset button */}
          {timerState !== 'idle' && (
            <button
              onClick={resetTimer}
              className="w-14 h-14 rounded-full bg-surface/80 dark:bg-surface-container-high/80 backdrop-blur-xl border border-white/50 dark:border-white/10 text-on-surface-variant shadow-sm hover:bg-surface-container-high dark:hover:bg-inverse-surface/85 transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">skip_next</span>
              <span className="text-[10px] font-medium">넘기기</span>
            </button>
          )}
        </div>

        {/* Flip simulator toggle */}
        <div className="w-full mt-4">
          <button
            onClick={triggerFlipSimulation}
            className="w-full py-2.5 px-4 rounded-xl border border-outline-variant/30 bg-surface-container-lowest/40 hover:bg-surface-container-low/40 text-xs font-semibold text-on-surface-variant flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
          >
            <span className={`material-symbols-outlined text-[18px] ${isFlipped ? 'text-primary' : ''}`} style={{ fontVariationSettings: isFlipped ? "'FILL' 1" : "'FILL' 0" }}>
              smartphone
            </span>
            <span>기기 뒤집기 시뮬레이터 ({isFlipped ? '뒤집힘 ON' : '뒤집힘 OFF'})</span>
          </button>
        </div>
      </main>

      {/* Screen Cover overlay for flipped phone simulation */}
      <AnimatePresence>
        {isFullscreen && isFlipped && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flip-overlay"
          >
            <span className="material-symbols-outlined text-[60px] text-primary animate-pulse mb-6" style={{ fontVariationSettings: "'FILL' 1" }}>
              smartphone
            </span>
            <span
              className="font-timer text-on-background mb-2"
              style={{
                fontSize: '56px',
                fontWeight: 800,
                textShadow: '0 2px 10px rgba(0, 88, 190, 0.15)',
              }}
            >
              {getTimeLabel()}
            </span>
            <span className="text-xs text-primary font-bold tracking-wider mb-8 uppercase">
              {getTimerTitle()} {mode === 'stopwatch' ? '스톱워치 진행 중' : '집중 진행 중'}
            </span>
            
            <p className="text-xs text-on-surface-variant max-w-[240px] leading-relaxed mb-6 text-center">
              휴대폰이 뒤집어져 있는 상태입니다. 집중 시간 동안 폰을 만지지 마세요!
            </p>

            <button
              onClick={triggerFlipSimulation}
              className="px-5 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-xs font-bold cursor-pointer transition-colors shadow-sm"
            >
              시뮬레이터 해제 (폰 들기)
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time duration settings edit modal */}
      <AnimatePresence>
        {showConfigModal && timerState === 'idle' && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[320px]"
            >
              <GlassCard padding="lg" className="shadow-lg">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-on-surface text-sm">
                    {mode === 'pomodoro' ? '뽀모도로 시간 구성' : '타이머 시간 구성'}
                  </span>
                  <button onClick={() => setShowConfigModal(false)} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>

                <div className="flex flex-col gap-4 mb-6">
                  {mode === 'pomodoro' ? (
                    <>
                      <div>
                        <label className="text-[10px] text-on-surface-variant block mb-1 font-bold">집중 시간 (분)</label>
                        <input
                          type="number"
                          value={focusMinInput}
                          onChange={(e) => {
                            const val = Math.max(1, parseInt(e.target.value) || 1);
                            setFocusMinInput(val);
                            setCustomFocusDuration(val * 60);
                          }}
                          className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-on-surface-variant block mb-1 font-bold">휴식 시간 (분)</label>
                        <input
                          type="number"
                          value={restMinInput}
                          onChange={(e) => {
                            const val = Math.max(1, parseInt(e.target.value) || 1);
                            setRestMinInput(val);
                            setCustomRestDuration(val * 60);
                          }}
                          className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none"
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="text-[10px] text-on-surface-variant block mb-1 font-bold">타이머 설정 (분)</label>
                      <input
                        type="number"
                        value={countdownMinInput}
                        onChange={(e) => {
                          const val = Math.max(1, parseInt(e.target.value) || 1);
                          setCountdownMinInput(val);
                          setCountdownDuration(val * 60);
                        }}
                        className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setShowConfigModal(false)}
                  className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer transition-all shadow-sm"
                >
                  구성 적용 완료
                </button>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
