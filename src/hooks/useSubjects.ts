import { useState, useEffect } from 'react';

export interface Subject {
  id: string;
  name: string;
  color: string;
}

const DEFAULT_SUBJECTS: Subject[] = [
  { id: '1', name: '수학', color: '#4ECDC4' },
  { id: '2', name: '영어', color: '#FF6B6B' },
  { id: '3', name: '국어', color: '#A29BFE' },
  { id: '4', name: '과학', color: '#6BCB77' },
  { id: '5', name: '사회', color: '#FECA57' },
  { id: '6', name: '역사', color: '#fd79a8' },
  { id: '7', name: '물리', color: '#00cec9' },
  { id: '8', name: '화학', color: '#e17055' },
  { id: '9', name: '생물', color: '#55efc4' },
  { id: '10', name: '정보', color: '#74b9ff' },
  { id: '11', name: '체육', color: '#a29bfe' },
  { id: '12', name: '기타', color: '#b2bec3' },
];

export const useSubjects = () => {
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('studyflow_subjects');
    return saved ? JSON.parse(saved) : DEFAULT_SUBJECTS;
  });

  useEffect(() => {
    localStorage.setItem('studyflow_subjects', JSON.stringify(subjects));
  }, [subjects]);

  const addSubject = (name: string, color: string) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const exists = subjects.find(s => s.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) return exists;

    const newSub: Subject = {
      id: Date.now().toString(),
      name: trimmed,
      color: color || '#b2bec3',
    };
    setSubjects(prev => [...prev, newSub]);
    return newSub;
  };

  const getSubjectColor = (name: string) => {
    const sub = subjects.find(s => s.name === name);
    return sub ? sub.color : '#b2bec3';
  };

  const deleteSubject = (id: string) => {
    // Keep at least one subject
    if (subjects.length <= 1) return;
    setSubjects(prev => prev.filter(s => s.id !== id));
  };

  return {
    subjects,
    addSubject,
    deleteSubject,
    getSubjectColor,
  };
};
