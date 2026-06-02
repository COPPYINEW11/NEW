import { useState, useEffect, useRef } from 'react';

export type TimerMode = 'pomodoro' | 'countdown' | 'stopwatch';
export type TimerState = 'idle' | 'running' | 'paused';

interface UseTimerProps {
  onSessionComplete: (subjectName: string, duration: number, type: string) => void;
  requireFlipSetting: boolean;
}

export const useTimer = ({ onSessionComplete, requireFlipSetting }: UseTimerProps) => {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [sessionType, setSessionType] = useState<string>('study'); // study, rest, meal, sleep, etc.
  const [subjectName, setSubjectName] = useState<string>('수학');

  // Custom durations (in seconds)
  const [customFocusDuration, setCustomFocusDuration] = useState<number>(25 * 60);
  const [customRestDuration, setCustomRestDuration] = useState<number>(5 * 60);
  const [countdownDuration, setCountdownDuration] = useState<number>(10 * 60); // default 10 minutes for custom timer

  // Dynamic seconds tracking
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60); // for pomodoro / countdown
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0); // for stopwatch / custom stopwatch

  // Simulation states
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Custom activities (stored in localStorage)
  const [customActivities, setCustomActivities] = useState<string[]>(() => {
    const saved = localStorage.getItem('studyflow_custom_activities');
    return saved ? JSON.parse(saved) : ['독서', '과제', '운동'];
  });

  // Track session duration to compute accurate duration
  const timerInterval = useRef<any>(null);
  const sessionDurationAcc = useRef<number>(0);

  // Initialize display when mode/durations/types change
  useEffect(() => {
    if (timerState === 'idle') {
      if (mode === 'pomodoro') {
        setSecondsRemaining(sessionType === 'study' ? customFocusDuration : customRestDuration);
      } else if (mode === 'countdown') {
        setSecondsRemaining(countdownDuration);
      } else {
        setSecondsElapsed(0);
      }
      sessionDurationAcc.current = 0;
    }
  }, [mode, sessionType, customFocusDuration, customRestDuration, countdownDuration, timerState]);

  // Handle active countdown / countup timer
  useEffect(() => {
    const isCountingActive =
      timerState === 'running' && (!requireFlipSetting || isFlipped);

    if (isCountingActive) {
      timerInterval.current = setInterval(() => {
        if (mode === 'pomodoro' || mode === 'countdown') {
          setSecondsRemaining((prev) => {
            if (prev <= 1) {
              handleSessionComplete();
              return 0;
            }
            sessionDurationAcc.current += 1;
            return prev - 1;
          });
        } else {
          setSecondsElapsed((prev) => {
            sessionDurationAcc.current += 1;
            return prev + 1;
          });
        }
      }, 1000);
    } else {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    }

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    };
  }, [timerState, mode, isFlipped, requireFlipSetting]);

  // Save custom activities
  const addCustomActivity = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed || customActivities.includes(trimmed)) return;
    const updated = [...customActivities, trimmed];
    setCustomActivities(updated);
    localStorage.setItem('studyflow_custom_activities', JSON.stringify(updated));
  };

  // Completion event
  const handleSessionComplete = () => {
    if (timerInterval.current) clearInterval(timerInterval.current);
    
    // Save log
    const duration = sessionDurationAcc.current;
    if (duration >= 10) {
      // If session is study, use subjectName. Otherwise use the sessionType label
      const name = sessionType === 'study' ? subjectName : sessionType;
      onSessionComplete(name, duration, sessionType);
    }

    setTimerState('idle');
    setIsFullscreen(false);

    // Play complete signal
    triggerNotification();

    // If pomodoro study finished, transition to rest
    if (mode === 'pomodoro') {
      if (sessionType === 'study') {
        setSessionType('rest');
        setSecondsRemaining(customRestDuration);
      } else {
        setSessionType('study');
        setSecondsRemaining(customFocusDuration);
      }
    }
  };

  // Sound & vibration effects
  const triggerNotification = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5 note
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.warn('Audio Context failed to play', e);
    }

    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  };

  // Commands
  const startTimer = (subject?: string, type?: string) => {
    if (subject) setSubjectName(subject);
    if (type) setSessionType(type);
    
    setTimerState('running');
    setIsFullscreen(true);
  };

  const pauseTimer = () => {
    setTimerState('paused');
  };

  const stopTimerAndSave = () => {
    const duration = sessionDurationAcc.current;
    if (duration >= 10) {
      const name = sessionType === 'study' ? subjectName : sessionType;
      onSessionComplete(name, duration, sessionType);
    }
    setTimerState('idle');
    setIsFullscreen(false);
    sessionDurationAcc.current = 0;
  };

  const resetTimer = () => {
    setTimerState('idle');
    setIsFullscreen(false);
    sessionDurationAcc.current = 0;
    if (mode === 'pomodoro') {
      setSecondsRemaining(sessionType === 'study' ? customFocusDuration : customRestDuration);
    } else if (mode === 'countdown') {
      setSecondsRemaining(countdownDuration);
    } else {
      setSecondsElapsed(0);
    }
  };

  const fastForward = () => {
    if (timerState !== 'running') return;
    sessionDurationAcc.current =
      mode === 'pomodoro'
        ? (sessionType === 'study' ? customFocusDuration : customRestDuration)
        : mode === 'countdown'
        ? countdownDuration
        : 3600; // 1 hour for stopwatch
    handleSessionComplete();
  };

  const triggerFlipSimulation = () => {
    setIsFlipped((prev) => !prev);
  };

  return {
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
    setIsFlipped,
    isFullscreen,
    setIsFullscreen,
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
    fastForward,
    triggerFlipSimulation,
  };
};
