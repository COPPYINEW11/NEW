import { useMemo } from 'react';
import type { StudySession } from './useStudyLog';

export interface Achievement {
  id: string;
  title: string;
  condition: string;
  isUnlocked: boolean;
  category: string;
  emoji: string;
}

export interface TierInfo {
  name: string;
  emoji: string;
  color: string;
  glow: string;
  requiredCount: number;
}

export const useAchievements = (sessions: StudySession[], level: number) => {
  // 1. Calculate base stats
  const stats = useMemo(() => {
    const studySessions = sessions.filter(s => s.type === 'study');
    const totalStudyTime = studySessions.reduce((acc, s) => acc + s.duration, 0); // in seconds
    const totalStudyHours = totalStudyTime / 3600;

    const uniqueSubjects = new Set(studySessions.map(s => s.subjectName));
    const uniqueSubjectsCount = uniqueSubjects.size;

    const totalSessionsCount = studySessions.length;

    // Consecutiveness / Streak Calculation
    // Group study sessions by local date (YYYY-MM-DD)
    const datesWithStudy = new Set<string>();
    studySessions.forEach(s => {
      const dateStr = new Date(s.timestamp).toISOString().split('T')[0];
      datesWithStudy.add(dateStr);
    });

    const sortedDates = Array.from(datesWithStudy).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    ); // Descending

    let currentStreak = 0;
    if (sortedDates.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      // If studied today or yesterday, we can calculate streak
      if (sortedDates[0] === todayStr || sortedDates[0] === yesterdayStr) {
        currentStreak = 1;
        let lastDate = new Date(sortedDates[0]);

        for (let i = 1; i < sortedDates.length; i++) {
          const checkDate = new Date(sortedDates[i]);
          const diffTime = Math.abs(lastDate.getTime() - checkDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            currentStreak++;
            lastDate = checkDate;
          } else if (diffDays > 1) {
            break; // Streak broken
          }
        }
      }
    }

    // Longest single session
    const longestSession = studySessions.reduce(
      (max, s) => (s.duration > max ? s.duration : max),
      0
    );

    // Daily study hours check (for today)
    const todayStr = new Date().toISOString().split('T')[0];
    const todayStudyTime = studySessions
      .filter(s => new Date(s.timestamp).toISOString().split('T')[0] === todayStr)
      .reduce((acc, s) => acc + s.duration, 0);

    return {
      totalStudyTime,
      totalStudyHours,
      uniqueSubjectsCount,
      totalSessionsCount,
      currentStreak,
      longestSession,
      todayStudyTime,
    };
  }, [sessions]);

  // 2. Map the 19 Achievements
  const achievementsList = useMemo((): Achievement[] => {
    const {
      totalSessionsCount,
      todayStudyTime,
      currentStreak,
      totalStudyHours,
      longestSession,
      uniqueSubjectsCount,
    } = stats;

    return [
      // 시작
      {
        id: '1',
        title: '첫 발걸음',
        condition: '첫 세션 완료',
        isUnlocked: totalSessionsCount >= 1,
        category: '시작',
        emoji: '🏁',
      },
      // 일일
      {
        id: '2',
        title: '오늘의 집중',
        condition: '하루 1시간 달성',
        isUnlocked: todayStudyTime >= 3600,
        category: '일일',
        emoji: '🔥',
      },
      // 세션
      {
        id: '3',
        title: '꾸준한 노력',
        condition: '10번 완료',
        isUnlocked: totalSessionsCount >= 10,
        category: '세션',
        emoji: '🌱',
      },
      {
        id: '4',
        title: '공부벌레',
        condition: '50번 완료',
        isUnlocked: totalSessionsCount >= 50,
        category: '세션',
        emoji: '🐛',
      },
      {
        id: '5',
        title: '집념',
        condition: '100번 완료',
        isUnlocked: totalSessionsCount >= 100,
        category: '세션',
        emoji: '🦾',
      },
      // 연속
      {
        id: '6',
        title: '3일 연속',
        condition: 'streak 3',
        isUnlocked: currentStreak >= 3,
        category: '연속',
        emoji: '🥉',
      },
      {
        id: '7',
        title: '7일 연속',
        condition: 'streak 7',
        isUnlocked: currentStreak >= 7,
        category: '연속',
        emoji: '🥈',
      },
      {
        id: '8',
        title: '한 달 연속',
        condition: 'streak 30',
        isUnlocked: currentStreak >= 30,
        category: '연속',
        emoji: '🥇',
      },
      // 시간
      {
        id: '9',
        title: '10시간 달성',
        condition: '누적 10h',
        isUnlocked: totalStudyHours >= 10,
        category: '시간',
        emoji: '⏳',
      },
      {
        id: '10',
        title: '50시간 달성',
        condition: '누적 50h',
        isUnlocked: totalStudyHours >= 50,
        category: '시간',
        emoji: '🕰️',
      },
      {
        id: '11',
        title: '100시간 달성',
        condition: '누적 100h',
        isUnlocked: totalStudyHours >= 100,
        category: '시간',
        emoji: '👑',
      },
      {
        id: '12',
        title: '공부의 신',
        condition: '누적 500h',
        isUnlocked: totalStudyHours >= 500,
        category: '시간',
        emoji: '⚡',
      },
      // 레벨
      {
        id: '13',
        title: '성장 중',
        condition: 'Lv.5',
        isUnlocked: level >= 5,
        category: '레벨',
        emoji: '📈',
      },
      {
        id: '14',
        title: '숙련자',
        condition: 'Lv.10',
        isUnlocked: level >= 10,
        category: '레벨',
        emoji: '🎓',
      },
      {
        id: '15',
        title: '마스터',
        condition: 'Lv.20',
        isUnlocked: level >= 20,
        category: '레벨',
        emoji: '🔮',
      },
      // 과목
      {
        id: '16',
        title: '다재다능',
        condition: '3과목',
        isUnlocked: uniqueSubjectsCount >= 3,
        category: '과목',
        emoji: '🎨',
      },
      {
        id: '17',
        title: '과목 마스터',
        condition: '5과목',
        isUnlocked: uniqueSubjectsCount >= 5,
        category: '과목',
        emoji: '📚',
      },
      // 집중
      {
        id: '18',
        title: '집중력',
        condition: '1시간 연속',
        isUnlocked: longestSession >= 3600,
        category: '집중',
        emoji: '🎯',
      },
      {
        id: '19',
        title: '몰입',
        condition: '2시간 연속',
        isUnlocked: longestSession >= 7200,
        category: '집중',
        emoji: '🌊',
      },
    ];
  }, [stats, level]);

  // 3. Count unlocked achievements
  const unlockedCount = useMemo(() => {
    return achievementsList.filter(a => a.isUnlocked).length;
  }, [achievementsList]);

  // 4. Calculate Tier
  const tier: TierInfo = useMemo(() => {
    if (unlockedCount >= 17) {
      return { name: '다이아', emoji: '💎', color: '#88EEFF', glow: '0 0 24px rgba(136,238,255,0.5)', requiredCount: 17 };
    }
    if (unlockedCount >= 12) {
      return { name: '플래티넘', emoji: '💠', color: '#88C8E8', glow: '0 0 20px rgba(136,200,232,0.45)', requiredCount: 12 };
    }
    if (unlockedCount >= 7) {
      return { name: '골드', emoji: '🥇', color: '#FFD700', glow: '0 0 24px rgba(254,202,87,0.40)', requiredCount: 7 };
    }
    if (unlockedCount >= 3) {
      return { name: '실버', emoji: '🥈', color: '#C0C0C0', glow: '0 0 16px rgba(192,192,192,0.3)', requiredCount: 3 };
    }
    return { name: '브론즈', emoji: '🥉', color: '#CD7F32', glow: 'none', requiredCount: 0 };
  }, [unlockedCount]);

  return {
    stats,
    achievementsList,
    unlockedCount,
    tier,
  };
};
