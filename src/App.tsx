import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSubjects } from './hooks/useSubjects';
import { useStudyLog } from './hooks/useStudyLog';
import { useTimer } from './hooks/useTimer';
import { useAchievements } from './hooks/useAchievements';

// Components
import { NavBar } from './components/NavBar';
import { AIFab } from './components/AIFab';
import { DevTools } from './components/DevTools';

// Screens
import { ScheduleScreen } from './components/screens/ScheduleScreen';
import { TimerScreen } from './components/screens/TimerScreen';
import { GroupScreen } from './components/screens/GroupScreen';
import { StatsScreen } from './components/screens/StatsScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';

import './App.css';

export default function App() {
  // Revert active tab list to 5 tabs (schedule starts by default)
  const [activeTab, setActiveTab] = useState<string>('schedule'); 
  const [language, setLanguage] = useState<string>('ko'); 
  const [requireFlipSetting, setRequireFlipSetting] = useState<boolean>(true); 
  const [hasJoinedGroup, setHasJoinedGroup] = useState<boolean>(() => {
    return localStorage.getItem('studyflow_has_joined_group') === 'true';
  });

  const setHasJoinedGroupWithStorage = (val: boolean) => {
    setHasJoinedGroup(val);
    localStorage.setItem('studyflow_has_joined_group', String(val));
  };

  // Hooks
  const { subjects, addSubject } = useSubjects();
  const {
    sessions,
    points,
    level,
    levelProgressPercentage,
    logSession,
    clearLogs,
    addPointsDirectly,
  } = useStudyLog();

  const timer = useTimer({
    onSessionComplete: (sub, dur, type) => logSession(sub, dur, type),
    requireFlipSetting,
  });

  const {
    achievementsList,
    unlockedCount,
    tier,
  } = useAchievements(sessions, level);

  // AI Command Handlers
  const handleStartTimer = (subject: string, mode: 'pomodoro' | 'countdown' | 'stopwatch') => {
    setActiveTab('timer');
    timer.setMode(mode);
    timer.setSubjectName(subject);
    timer.setSessionType('study');
    
    // Auto start after tab transition
    setTimeout(() => {
      timer.startTimer(subject, 'study');
    }, 300);
  };

  const handleAddMemo = (subject: string, memo: string) => {
    const saved = localStorage.getItem('studyflow_memos') || '[]';
    const memos = JSON.parse(saved);
    const newMemo = {
      id: Date.now().toString(),
      subject,
      content: memo,
      timestamp: Date.now(),
    };
    localStorage.setItem('studyflow_memos', JSON.stringify([newMemo, ...memos]));
    alert(`📝 AI 메모 저장 완료:\n[${subject}] ${memo}`);
  };

  const handleAddSchedule = (subject: string, time: string, title: string) => {
    const event = new CustomEvent('ai-add-event', {
      detail: { subject, time, title },
    });
    window.dispatchEvent(event);
    setActiveTab('schedule');
  };

  const handleToggleLock = (locked: boolean) => {
    const event = new CustomEvent('ai-lock-timetable', {
      detail: { locked },
    });
    window.dispatchEvent(event);
  };

  const handleResetSchedule = () => {
    const event = new CustomEvent('ai-reset-timetable');
    window.dispatchEvent(event);
    setActiveTab('schedule');
  };

  const subjectNameList = subjects.map(s => s.name);

  // Calculate today's study seconds
  const todayStr = new Date().toISOString().split('T')[0];
  const userStudySecsToday = sessions
    .filter(s => s.type === 'study' && new Date(s.timestamp).toISOString().split('T')[0] === todayStr)
    .reduce((acc, s) => acc + s.duration, 0);

  // Render current active screen
  const renderScreen = () => {
    switch (activeTab) {
      case 'schedule':
        return (
          <ScheduleScreen
            onStartTimer={handleStartTimer}
            subjects={subjects}
          />
        );
      case 'timer':
        return (
          <TimerScreen
            timer={timer}
            subjects={subjects}
            requireFlipSetting={requireFlipSetting}
          />
        );
      case 'group':
        return (
          <GroupScreen
            userStudyTime={userStudySecsToday}
            hasJoinedGroup={hasJoinedGroup}
            onJoin={() => setHasJoinedGroupWithStorage(true)}
            onLeave={() => setHasJoinedGroupWithStorage(false)}
          />
        );
      case 'stats':
        return (
          <StatsScreen
            sessions={sessions}
            points={points}
            level={level}
            levelProgressPercentage={levelProgressPercentage}
            tierInfo={tier}
            achievements={achievementsList}
            unlockedAchievementsCount={unlockedCount}
          />
        );
      case 'settings':
        return (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <SettingsScreen
              requireFlipSetting={requireFlipSetting}
              setRequireFlipSetting={setRequireFlipSetting}
              language={language}
              setLanguage={setLanguage}
            />
            <div className="px-4 pb-28">
              <DevTools
                points={points}
                level={level}
                addPoints={addPointsDirectly}
                clearLogs={clearLogs}
                isTimerActive={timer.timerState === 'running'}
                fastForwardTimer={timer.fastForward}
              />
            </div>
          </div>
        );
      default:
        return <div className="text-center p-8 text-[#747688]/60 text-xs">선택된 화면이 없습니다.</div>;
    }
  };

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden bg-[var(--bg-base)]">
      
      {/* Global Top App Bar matching prototype screenshot */}
      <header className="flex justify-between items-center px-4 py-3 bg-[var(--bg-layer1)]/30 backdrop-blur-xl border-b border-white/5 shadow-sm h-16 flex-shrink-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] text-slate-900 flex items-center justify-center font-extrabold text-sm shadow-[0_0_12px_rgba(78,205,196,0.25)]">
            SF
          </div>
          <span className="font-title text-[18px] text-[var(--text-primary)] font-bold tracking-tight">StudyFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold border"
            style={{
              backgroundColor: `${tier.color}15`,
              borderColor: `${tier.color}35`,
              color: tier.color,
              boxShadow: `0 0 10px ${tier.color}15`,
            }}
          >
            <span>{tier.emoji}</span>
            <span>{tier.name}</span>
          </div>
          <span className="font-caption text-[var(--text-secondary)] font-bold">Lv.{level}</span>
        </div>
      </header>

      {/* Screen container with transition */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="w-full h-full absolute inset-0 flex flex-col"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating AI Button (FAB) */}
      <AIFab
        onStartTimer={handleStartTimer}
        onAddMemo={handleAddMemo}
        onAddSchedule={handleAddSchedule}
        onToggleLock={handleToggleLock}
        onResetSchedule={handleResetSchedule}
        availableSubjects={subjectNameList}
        addSubject={(name, col) => addSubject(name, col)}
      />

      {/* Navigation Tab Bar (5 tabs) */}
      <NavBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
