import { useState, useEffect } from 'react';

export interface StudySession {
  id: string;
  subjectName: string;
  duration: number; // in seconds
  timestamp: number; // Unix timestamp
  type: string; // broadened to support custom activities
}

export const useStudyLog = () => {
  const [sessions, setSessions] = useState<StudySession[]>(() => {
    const saved = localStorage.getItem('studyflow_sessions_v2');
    return saved ? JSON.parse(saved) : [];
  });

  const [points, setPoints] = useState<number>(() => {
    const saved = localStorage.getItem('studyflow_points');
    if (saved) return parseInt(saved, 10);
    // Calculate initial points from loaded sessions
    // 5 minutes (300s) = 50pt -> points = Math.floor(totalStudyDuration / 300) * 50
    return 0;
  });

  // Calculate points from sessions once on mount if points are 0 but sessions exist
  useEffect(() => {
    const savedPoints = localStorage.getItem('studyflow_points');
    if (!savedPoints && sessions.length > 0) {
      const studySessions = sessions.filter(s => s.type === 'study');
      const totalSec = studySessions.reduce((acc, s) => acc + s.duration, 0);
      const computedPoints = Math.floor(totalSec / 300) * 50;
      setPoints(computedPoints);
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem('studyflow_sessions_v2', JSON.stringify(sessions.slice(0, 1000)));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('studyflow_points', points.toString());
  }, [points]);

  const logSession = (subjectName: string, duration: number, type: string) => {
    if (duration < 10) return; // Ignore sessions under 10 seconds

    const newSession: StudySession = {
      id: Date.now().toString(),
      subjectName: type === 'study' ? subjectName : type,
      duration,
      timestamp: Date.now(),
      type,
    };

    setSessions(prev => [newSession, ...prev]);

    // Give points for study sessions
    if (type === 'study') {
      const earnedPoints = Math.floor(duration / 300) * 50;
      // Also, let's give at least some fractional points or just standard 50pt per 5min.
      // If duration is 25m, points = 250pt.
      if (earnedPoints > 0) {
        setPoints(prev => prev + earnedPoints);
      }
    }
  };

  const clearLogs = () => {
    setSessions([]);
    setPoints(0);
  };

  // Level calculations
  // Level = floor(points / 1000) + 1
  const level = Math.floor(points / 1000) + 1;
  const currentLevelBasePoints = (level - 1) * 1000;
  const pointsInCurrentLevel = points - currentLevelBasePoints;
  const levelProgressPercentage = Math.min(100, Math.max(0, (pointsInCurrentLevel / 1000) * 100));

  // Dev tools helper
  const addPointsDirectly = (amount: number) => {
    setPoints(prev => Math.max(0, prev + amount));
  };

  return {
    sessions,
    points,
    level,
    levelProgressPercentage,
    pointsInCurrentLevel,
    logSession,
    clearLogs,
    addPointsDirectly,
  };
};
