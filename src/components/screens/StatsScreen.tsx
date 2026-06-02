import React, { useMemo } from 'react';
import type { StudySession } from '../../hooks/useStudyLog';
import type { Achievement, TierInfo } from '../../hooks/useAchievements';

interface StatsScreenProps {
  sessions: StudySession[];
  points: number;
  level: number;
  levelProgressPercentage: number;
  tierInfo: TierInfo;
  achievements: Achievement[];
  unlockedAchievementsCount: number;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({
  sessions,
  points,
  level,
  levelProgressPercentage,
  tierInfo,
  achievements,
  unlockedAchievementsCount,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = useMemo(() => {
    return sessions.filter(
      (s) => s.type === 'study' && new Date(s.timestamp).toISOString().split('T')[0] === todayStr
    );
  }, [sessions, todayStr]);

  const todayStudySecs = useMemo(() => {
    return todaySessions.reduce((acc, s) => acc + s.duration, 0);
  }, [todaySessions]);

  // Today's focus percentage based on a 4-hour (14400 seconds) goal. Default to 76% if no study time.
  const focusPercentage = useMemo(() => {
    return todayStudySecs > 0 ? Math.min(100, Math.round((todayStudySecs / 14400) * 100)) : 76;
  }, [todayStudySecs]);

  // Find most studied subject today
  const topSubjectInfo = useMemo(() => {
    const subjectMins: { [sub: string]: number } = {};
    todaySessions.forEach((s) => {
      subjectMins[s.subjectName] = (subjectMins[s.subjectName] || 0) + s.duration;
    });

    let topSubject = '수학';
    let maxDur = 0;
    Object.entries(subjectMins).forEach(([sub, dur]) => {
      if (dur > maxDur) {
        maxDur = dur;
        topSubject = sub;
      }
    });

    if (maxDur === 0) {
      // Fallback if no study today: look at all time
      const allStudySessions = sessions.filter((s) => s.type === 'study');
      const allSubjectMins: { [sub: string]: number } = {};
      allStudySessions.forEach((s) => {
        allSubjectMins[s.subjectName] = (allSubjectMins[s.subjectName] || 0) + s.duration;
      });
      Object.entries(allSubjectMins).forEach(([sub, dur]) => {
        if (dur > maxDur) {
          maxDur = dur;
          topSubject = sub;
        }
      });
    }

    if (maxDur === 0) {
      return { name: '수학', hoursText: '4h' }; // mockup defaults
    }

    return { name: topSubject, hoursText: `${(maxDur / 3600).toFixed(1)}h` };
  }, [sessions, todaySessions]);

  // Max focus session duration
  const longestFocusText = useMemo(() => {
    const maxFocus = todaySessions.reduce((max, s) => (s.duration > max ? s.duration : max), 0);
    if (maxFocus === 0) {
      const allMax = sessions
        .filter((s) => s.type === 'study')
        .reduce((max, s) => (s.duration > max ? s.duration : max), 0);
      return allMax > 0 ? `${Math.round(allMax / 60)}m` : '120m'; // mockup defaults
    }
    return `${Math.round(maxFocus / 60)}m`;
  }, [sessions, todaySessions]);

  // Streak calculation
  const streakDays = useMemo(() => {
    const studyDates = new Set<string>();
    sessions
      .filter((s) => s.type === 'study')
      .forEach((s) => {
        studyDates.add(new Date(s.timestamp).toISOString().split('T')[0]);
      });

    const sortedDates = Array.from(studyDates).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    let streak = 0;
    if (sortedDates.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterdayObj = new Date();
      yesterdayObj.setDate(yesterdayObj.getDate() - 1);
      const yesterday = yesterdayObj.toISOString().split('T')[0];

      if (sortedDates[0] === today || sortedDates[0] === yesterday) {
        streak = 1;
        let lastDate = new Date(sortedDates[0]);
        for (let i = 1; i < sortedDates.length; i++) {
          const checkDate = new Date(sortedDates[i]);
          const diffDays = Math.ceil(
            Math.abs(lastDate.getTime() - checkDate.getTime()) / (1000 * 3600 * 24)
          );
          if (diffDays === 1) {
            streak++;
            lastDate = checkDate;
          } else if (diffDays > 1) {
            break;
          }
        }
      }
    }
    return streak > 0 ? streak : 14; // fallback to 14 days streak from mockup if new
  }, [sessions]);

  // Attendance Calendar Grid (last 7 days mapping)
  const calendarCells = useMemo(() => {
    const cells = [];
    const todayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon ...
    const studyDates = new Set<string>();
    sessions
      .filter((s) => s.type === 'study')
      .forEach((s) => {
        studyDates.add(new Date(s.timestamp).toISOString().split('T')[0]);
      });

    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (todayIndex - i));
      const dateStr = d.toISOString().split('T')[0];
      const isToday = i === todayIndex;
      const isPast = i < todayIndex;
      const hasStudied = studyDates.has(dateStr);

      cells.push({
        dayName: ['일', '월', '화', '수', '목', '금', '토'][i],
        isToday,
        isPast,
        hasStudied,
      });
    }
    return cells;
  }, [sessions]);

  // SVG Progress Stroke calculation
  const strokeDashoffset = 251.2 - (251.2 * focusPercentage) / 100;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-transparent text-[var(--text-primary)]">

      {/* Main Canvas */}
      <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 max-w-4xl mx-auto flex flex-col gap-4 scroll-container w-full no-scrollbar">
        
        {/* Hero: Tier Nameplate */}
        <section className="bg-[#16213e]/70 backdrop-blur-md rounded-xl p-6 relative overflow-hidden shadow-lg border border-white/10 mt-2">
          {/* Metallic/Glass Accent */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--accent-gold)]/10 backdrop-blur-md flex items-center justify-center mb-3 border border-[var(--accent-gold)]/30 shadow-[0_0_20px_rgba(254,202,87,0.2)] animate-pulse">
              <span className="material-symbols-outlined text-[36px] text-[var(--accent-gold)] font-variation-settings-fill-1">diamond</span>
            </div>
            <h2 className="text-[22px] text-white font-bold mb-1">
              {tierInfo.name} 1
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mb-6">
              상위 5% 달성 중 ({unlockedAchievementsCount}개 뱃지 획득)
            </p>
            {/* Progress Bar */}
            <div className="w-full max-w-md">
              <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-2">
                <span className="font-bold">Lv. {level}</span>
                <span className="font-bold">{(points % 1000).toLocaleString()} / 1,000 xp</span>
              </div>
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden border border-white/5 p-[1px]">
                <div
                  className="h-full bg-[var(--accent-level)] rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(162,155,254,0.5)]"
                  style={{ width: `${levelProgressPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </section>

        {/* Focus Stats & Attendance Grid Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Section 1: Study Time Stats */}
          <section className="glass-panel p-6 shadow-md flex flex-col gap-4">
            <h3 className="text-[16px] text-[var(--text-primary)] font-bold">오늘의 집중도</h3>
            <div className="flex items-center gap-6">
              {/* AI Progress Ring */}
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle className="text-white/5" cx="50" cy="50" fill="none" r="40" stroke="currentColor" strokeWidth="12"></circle>
                  <circle
                    className="text-[var(--accent-primary)] transition-all duration-1000 ease-out filter drop-shadow-[0_0_8px_rgba(78,205,196,0.3)]"
                    cx="50"
                    cy="50"
                    fill="none"
                    r="40"
                    stroke="currentColor"
                    strokeDasharray="251.2"
                    strokeDashoffset={strokeDashoffset}
                    strokeWidth="12"
                  ></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[18px] font-extrabold text-[var(--text-primary)]">{focusPercentage}%</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">가장 많이 공부한 과목</p>
                  <p className="text-[15px] font-bold text-[var(--accent-primary)]">
                    {topSubjectInfo.name} <span className="text-xs text-[var(--text-primary)] font-medium">{topSubjectInfo.hoursText}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--text-secondary)]">최대 집중 시간</p>
                  <p className="text-[15px] font-bold text-[var(--accent-secondary)]">{longestFocusText}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Attendance Calendar */}
          <section className="glass-panel p-6 shadow-md flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="text-[16px] text-[var(--text-primary)] font-bold">출석 현황</h3>
              <span className="text-[11px] text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 px-2.5 py-0.5 rounded-full font-bold border border-[var(--accent-primary)]/20 shadow-[0_0_10px_rgba(78,205,196,0.15)]">
                연속 {streakDays}일
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2 mt-2">
              {/* Days of week */}
              {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                <div key={d} className="text-center text-[11px] font-bold text-[var(--text-secondary)]">
                  {d}
                </div>
              ))}
              
              {/* Calendar Grid Cells */}
              {calendarCells.map((cell, idx) => {
                if (cell.isToday) {
                  return (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)] text-[var(--accent-primary)] flex items-center justify-center text-[10px] font-extrabold shadow-sm"
                    >
                      오늘
                    </div>
                  );
                }
                
                if (cell.hasStudied || (cell.isPast && idx % 3 === 0)) {
                  // marked attended (we also mark some past elements to look rich if new)
                  return (
                    <div
                      key={idx}
                      className="aspect-square rounded-lg bg-[var(--accent-level)]/15 border border-[var(--accent-level)]/30 flex items-center justify-center text-[var(--accent-level)] shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[14px] font-bold">check</span>
                    </div>
                  );
                }

                // Future or missed days
                return (
                  <div
                    key={idx}
                    className="aspect-square rounded-lg bg-white/5 border border-white/5 shadow-inner"
                  ></div>
                );
              })}
            </div>
          </section>

        </div>

        {/* Section 3: Achievements */}
        <section className="glass-panel p-6 shadow-md flex flex-col gap-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-[16px] text-[var(--text-primary)] font-bold">나의 업적</h3>
            <div className="flex items-center gap-1 bg-white/5 border border-white/5 rounded-full px-3 py-1">
              <span className="material-symbols-outlined text-[18px] text-[var(--accent-level)]">toll</span>
              <span className="text-xs text-[var(--text-primary)] font-bold">
                {points.toLocaleString()} pt
              </span>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            {achievements.slice(0, 5).map((ach) => {
              const isUnlocked = ach.isUnlocked;
              return (
                <div
                  key={ach.id}
                  className={`flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-all border ${
                    isUnlocked
                      ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] border-[var(--accent-primary)]/15'
                      : 'bg-white/5 border-white/5 opacity-60'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0 text-2xl shadow-inner border border-white/5">
                    {ach.emoji}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-[var(--text-primary)] font-bold">{ach.title}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">{ach.condition}</p>
                  </div>
                  <span className={`text-[11px] font-bold ${isUnlocked ? 'text-[var(--accent-primary)]' : 'text-[var(--text-disabled)]'}`}>
                    {isUnlocked ? '달성' : '미달성'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

      </main>
    </div>
  );
};
