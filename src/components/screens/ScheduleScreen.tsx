import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Tesseract from 'tesseract.js';

interface ScheduleScreenProps {
  onStartTimer: (subject: string, mode: 'pomodoro' | 'countdown' | 'stopwatch') => void;
  subjects: Array<{ name: string; color: string }>;
}

interface TimetableItem {
  day: number; // 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat
  period: number; // 0 to 7 (representing hours 9:00 to 16:00, including lunch at period 4)
  subject: string;
}

interface CalendarEvent {
  id: string;
  dateStr: string; // YYYY-MM-DD
  time: string; // HH:MM
  subject: string;
  title: string;
  completed: boolean;
}

const DAYS_SHORT = ['일', '월', '화', '수', '목', '금', '토'];


export const ScheduleScreen: React.FC<ScheduleScreenProps> = ({
  onStartTimer,
  subjects,
}) => {
  const [subView, setSubView] = useState<'timetable' | 'todo' | 'calendar'>('timetable');
  const [timetableMode, setTimetableMode] = useState<'daily' | 'weekly'>('weekly');
  
  // Date states
  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [dailyDayIndex, setDailyDayIndex] = useState<number>(() => new Date().getDay());

  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [showResetModal, setShowResetModal] = useState(false);
  const [timetable, setTimetable] = useState<TimetableItem[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showCalendarDrawer, setShowCalendarDrawer] = useState(false);
  const [currentYear, setCurrentYear] = useState<number>(() => new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(() => new Date().getMonth());
  
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const swipePrevDay = () => {
    setDailyDayIndex((prev) => (prev === 0 ? 6 : prev - 1));
  };

  const swipeNextDay = () => {
    setDailyDayIndex((prev) => (prev === 6 ? 0 : prev + 1));
  };
  
  // Modals
  const [cellEditModal, setCellEditModal] = useState<{ day: number; period: number } | null>(null);
  const [eventAddModal, setEventAddModal] = useState<boolean>(false);
  const [newEventSubject, setNewEventSubject] = useState('');
  const [newEventTime, setNewEventTime] = useState('10:00');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Time tracker for Red Bar
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Load schedule database
  useEffect(() => {
    const savedTimetable = localStorage.getItem('studyflow_timetable');
    if (savedTimetable) {
      setTimetable(JSON.parse(savedTimetable));
    } else {
      // Mock starting timetable
      const mock: TimetableItem[] = [
        { day: 1, period: 0, subject: '수학' },
        { day: 1, period: 1, subject: '수학' },
        { day: 1, period: 5, subject: '영어' },
        { day: 2, period: 1, subject: '국어' },
        { day: 2, period: 2, subject: '국어' },
        { day: 3, period: 0, subject: '과학' },
        { day: 4, period: 4, subject: '수학' },
        { day: 4, period: 5, subject: '수학' },
        { day: 5, period: 6, subject: '영어' },
        { day: 6, period: 1, subject: '사회' },
        { day: 6, period: 2, subject: '사회' },
      ];
      setTimetable(mock);
      localStorage.setItem('studyflow_timetable', JSON.stringify(mock));
    }

    const savedEvents = localStorage.getItem('studyflow_events_v2');
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    } else {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const mockEvents: CalendarEvent[] = [
        { id: 'e1', dateStr: today, time: '10:00', subject: '수학', title: '미적분 과제 풀기', completed: false },
        { id: 'e2', dateStr: today, time: '14:30', subject: '영어', title: '단어 30개 암기', completed: true },
        { id: 'e3', dateStr: tomorrow, time: '11:00', subject: '과학', title: '물리 실험 보고서 작성', completed: false },
      ];
      setEvents(mockEvents);
      localStorage.setItem('studyflow_events_v2', JSON.stringify(mockEvents));
    }
  }, []);

  const saveTimetable = (newTimetable: TimetableItem[]) => {
    setTimetable(newTimetable);
    localStorage.setItem('studyflow_timetable', JSON.stringify(newTimetable));
  };

  const saveEvents = (newEvents: CalendarEvent[]) => {
    setEvents(newEvents);
    localStorage.setItem('studyflow_events_v2', JSON.stringify(newEvents));
  };

  // Real Tesseract.js OCR Timetable Analysis
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setIsUploading(true);
    setUploadProgress(0);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      
      const img = new Image();
      img.onload = async () => {
        const width = img.width;
        const height = img.height;

        try {
          // Perform OCR with Korean and English
          const result = await Tesseract.recognize(dataUrl, 'kor+eng', {
            logger: (m) => {
              if (m.status === 'recognizing') {
                setUploadProgress(Math.floor(m.progress * 100));
              }
            },
          });

          const { words } = result.data as any;
          const fullText = result.data.text || '';
          
          // Step 1: Detect if 5-day or 7-day schedule based on text occurrences
          let hasSaturdayOrSunday = false;
          if (
            fullText.includes('토') || 
            fullText.includes('일') || 
            fullText.includes('Sat') || 
            fullText.includes('Sun')
          ) {
            hasSaturdayOrSunday = true;
          }

          const numCols = hasSaturdayOrSunday ? 8 : 6; // 8 = header + 7 days, 6 = header + 5 days
          const colWidth = width / numCols;
          const numRows = 9; // 1 header row + 8 periods (1~7 classes + 1 lunch)
          const rowHeight = height / numRows;

          const parsedItems: TimetableItem[] = [];

          // Map detected subjects with their grid positions
          words.forEach((word: any) => {
            const text = word.text.trim();
            if (!text || text.length < 2) return;

            // Find matching subject
            const matchedSubject = subjects.find(sub => 
              text.includes(sub.name) || sub.name.includes(text)
            );

            if (matchedSubject) {
              const centerX = (word.bbox.x0 + word.bbox.x1) / 2;
              const centerY = (word.bbox.y0 + word.bbox.y1) / 2;

              // Calculate relative column and row indexes
              const colIdx = Math.floor(centerX / colWidth);
              const rowIdx = Math.floor(centerY / rowHeight);

              // Map column to Day
              let day = -1;
              if (hasSaturdayOrSunday) {
                day = colIdx - 1; // Col 0 is period label, Col 1 is Sun (0)
              } else {
                day = colIdx; // Col 0 is period label, Col 1 is Mon (1)
              }

              // Map row to Period
              const period = rowIdx - 1;

              if (day >= 0 && day <= 6 && period >= 0 && period <= 7 && period !== 4) {
                const existingIdx = parsedItems.findIndex(item => item.day === day && item.period === period);
                if (existingIdx !== -1) {
                  // Conflicting texts in the same cell, overwrite
                  parsedItems[existingIdx] = { day, period, subject: matchedSubject.name };
                } else {
                  parsedItems.push({ day, period, subject: matchedSubject.name });
                }
              }
            }
          });

          if (parsedItems.length > 0) {
            saveTimetable(parsedItems);
            alert(`📷 AI가 시간표 이미지에서 ${parsedItems.length}개의 수업을 분석 및 자동 등록했습니다!`);
          } else {
            // Fallback: If OCR works but layout parsing fails, place detected keywords sequentially
            const detectedSubjects: string[] = [];
            words.forEach((word: any) => {
              const text = word.text.trim();
              const matched = subjects.find(sub => text.includes(sub.name));
              if (matched && !detectedSubjects.includes(matched.name)) {
                detectedSubjects.push(matched.name);
              }
            });

            if (detectedSubjects.length > 0) {
              const fallbackItems: TimetableItem[] = [];
              let dayPtr = 1; // Mon
              let periodPtr = 0; // 1st period
              
              detectedSubjects.forEach((subName) => {
                fallbackItems.push({ day: dayPtr, period: periodPtr, subject: subName });
                periodPtr++;
                if (periodPtr === 4) periodPtr++; // skip lunch
                if (periodPtr > 6) {
                  periodPtr = 0;
                  dayPtr = (dayPtr % 5) + 1; // loop Mon~Fri
                }
              });
              
              saveTimetable(fallbackItems);
              alert(`📷 시간표 그리드 매핑이 불완전하여, 이미지에서 검출된 과목(${detectedSubjects.join(', ')})들을 평일 시간표에 순차적으로 자동 배치했습니다.`);
            } else {
              alert('📷 이미지에서 등록된 과목명 텍스트를 검출하지 못했습니다. 선명한 시간표 이미지나 과목 설정을 다시 확인해주세요.');
            }
          }
        } catch (error) {
          console.error(error);
          alert('📷 이미지 분석 중 오류가 발생했습니다.');
        } finally {
          setIsUploading(false);
          setUploadProgress(0);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleResetTimetable = () => {
    saveTimetable([]);
    setShowResetModal(false);
  };

  const addEvent = (subject: string, time: string, title: string, date: string = selectedDate) => {
    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      dateStr: date,
      time,
      subject,
      title,
      completed: false,
    };
    saveEvents([...events, newEvent]);
  };

  // Listen to external AI additions
  useEffect(() => {
    const handleAIAddEvent = (e: any) => {
      const { subject, time, title } = e.detail;
      addEvent(subject, time, title);
    };
    window.addEventListener('ai-add-event', handleAIAddEvent);
    return () => window.removeEventListener('ai-add-event', handleAIAddEvent);
  }, [events, selectedDate]);

  // Lock status toggle external trigger
  useEffect(() => {
    const handleAILock = (e: any) => {
      setIsLocked(e.detail.locked);
    };
    const handleAIReset = () => {
      setShowResetModal(true);
    };
    window.addEventListener('ai-lock-timetable', handleAILock);
    window.addEventListener('ai-reset-timetable', handleAIReset);
    return () => {
      window.removeEventListener('ai-lock-timetable', handleAILock);
      window.removeEventListener('ai-reset-timetable', handleAIReset);
    };
  }, []);

  // Long press / Long tap simulation
  const longPressTimer = useRef<any>(null);
  const handleCellMouseDown = (subject: string) => {
    longPressTimer.current = setTimeout(() => {
      onStartTimer(subject, 'stopwatch');
      alert(`⏱️ 롱탭 감지: [${subject}] 스톱워치를 시작합니다!`);
    }, 800);
  };
  const handleCellMouseUp = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  };



  // Calendar Day rendering
  const renderCalendarDays = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun, 1 = Mon, ...
    const emptyCells = (firstDayIndex + 6) % 7; // Align with Mon-Sun column headers
    
    const items = [];
    const todayStr = new Date().toISOString().split('T')[0];

    // Render empty cells for leading offset
    for (let i = 0; i < emptyCells; i++) {
      items.push(<div key={`empty-${i}`} className="h-14" />);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const monthStr = String(currentMonth + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const dateStr = `${currentYear}-${monthStr}-${dayStr}`;
      
      const dateObj = new Date(dateStr);
      const dayOfWeek = dateObj.getDay();

      const dayEvents = events.filter(e => e.dateStr === dateStr);
      const hasTimetable = timetable.some(t => t.day === dayOfWeek);
      const hasEvents = dayEvents.length > 0 || hasTimetable;

      const isSelected = selectedDate === dateStr;
      const isToday = todayStr === dateStr;

      let cellClass = "h-14 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all border relative ";
      
      if (isSelected) {
        cellClass += "bg-[var(--accent-primary)]/10 border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold shadow-md shadow-[var(--accent-primary)]/5";
      } else if (isToday) {
        cellClass += "bg-[var(--accent-level)]/10 border-[var(--accent-level)] text-[var(--accent-level)] font-bold";
      } else {
        cellClass += "bg-white/5 border-transparent text-[var(--text-primary)] hover:bg-white/10";
      }

      items.push(
        <div
          key={d}
          onClick={() => {
            setSelectedDate(dateStr);
            setShowCalendarDrawer(true);
          }}
          className={cellClass}
        >
          <span className="text-xs">{d}</span>
          {hasEvents && (
            <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-[var(--accent-primary)]' : isToday ? 'bg-[var(--accent-level)]' : 'bg-[var(--accent-primary)]/70'}`} />
          )}
        </div>
      );
    }
    return items;
  };

  const currentDayEvents = events
    .filter(e => e.dateStr === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Helper for start and end times of periods
  const getPeriodStart = (p: number) => {
    if (p === 0) return '09:00';
    if (p === 1) return '10:00';
    if (p === 2) return '11:00';
    if (p === 3) return '12:00';
    if (p === 4) return '13:00';
    if (p === 5) return '14:00';
    if (p === 6) return '15:00';
    if (p === 7) return '16:00';
    return '09:00';
  };

  const getPeriodEnd = (p: number) => {
    if (p === 0) return '10:00';
    if (p === 1) return '11:00';
    if (p === 2) return '12:00';
    if (p === 3) return '13:00';
    if (p === 4) return '14:00';
    if (p === 5) return '15:00';
    if (p === 6) return '16:00';
    if (p === 7) return '17:00';
    return '10:00';
  };

  // Group consecutive timetable blocks of the same subject on the same day
  interface TimetableBlock {
    day: number;
    startPeriod: number;
    endPeriod: number;
    subject: string;
  }

  const getMergedTimetableBlocks = (items: TimetableItem[]): TimetableBlock[] => {
    const blocks: TimetableBlock[] = [];
    
    // Group by day
    for (let day = 0; day <= 6; day++) {
      const dayItems = items
        .filter(item => item.day === day)
        .sort((a, b) => a.period - b.period);
        
      if (dayItems.length === 0) continue;
      
      let currentBlock: TimetableBlock | null = null;
      
      for (const item of dayItems) {
        if (currentBlock === null) {
          currentBlock = {
            day: item.day,
            startPeriod: item.period,
            endPeriod: item.period,
            subject: item.subject,
          };
        } else {
          // If it is adjacent in period AND is the same subject, merge it!
          if (currentBlock.endPeriod + 1 === item.period && currentBlock.subject === item.subject) {
            currentBlock.endPeriod = item.period;
          } else {
            blocks.push(currentBlock);
            currentBlock = {
              day: item.day,
              startPeriod: item.period,
              endPeriod: item.period,
              subject: item.subject,
            };
          }
        }
      }
      if (currentBlock !== null) {
        blocks.push(currentBlock);
      }
    }
    
    return blocks;
  };

  const getKoreanDateStr = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const weekday = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][date.getDay()];
      return `${year}년 ${month}월 ${day}일 (${weekday})`;
    } catch (e) {
      return dateStr;
    }
  };

  const getCalendarDrawerTitle = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const weekday = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][date.getDay()];
      return `${month}월 ${day}일 (${weekday})`;
    } catch (e) {
      return dateStr;
    }
  };

  // Get today's merged blocks
  const getTodayTimetableBlocks = () => {
    const selectedDateObj = new Date(selectedDate);
    const dayOfWeek = selectedDateObj.getDay();
    const dayItems = timetable.filter(t => t.day === dayOfWeek && t.period !== 4);
    return getMergedTimetableBlocks(dayItems);
  };

  const todayBlocks = getTodayTimetableBlocks();

  // Find currently active block and next block based on current time
  const getActiveBlocks = (): { current: TimetableBlock | null; next: TimetableBlock | null } => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMin = now.getMinutes();
    const totalMin = currentHour * 60 + currentMin;

    let current: TimetableBlock | null = null;
    let next: TimetableBlock | null = null;

    const sorted = [...todayBlocks].sort((a, b) => a.startPeriod - b.startPeriod);

    for (const block of sorted) {
      const startMin = (block.startPeriod + 9) * 60;
      const endMin = (block.endPeriod + 10) * 60;

      if (totalMin >= startMin && totalMin < endMin) {
        current = block;
      } else if (startMin > totalMin && !next && !current) {
        next = block;
      } else if (current && !next && startMin >= (current.endPeriod + 10) * 60) {
        next = block;
      }
    }

    if (!current && sorted.length > 0) {
      const futureBlocks = sorted.filter(b => (b.startPeriod + 9) * 60 > totalMin);
      if (futureBlocks.length > 0) {
        next = futureBlocks[0];
      }
    }

    return { current, next };
  };

  const activeBlocks = getActiveBlocks();

  // Red line percentage for Daily timeline (08:00 - 18:00)
  const getRedBarDailyPercent = () => {
    const hour = currentTime.getHours();
    const min = currentTime.getMinutes();
    const totalMin = hour * 60 + min;

    const startMin = 8 * 60;
    const endMin = 18 * 60;

    if (totalMin < startMin || totalMin > endMin) return null;
    return ((totalMin - startMin) / (endMin - startMin)) * 100;
  };

  const redBarDailyPercent = getRedBarDailyPercent();

  // Red line percentage for Weekly Table (08:00 - 21:00)
  const getRedBarWeeklyPercent = () => {
    const hour = currentTime.getHours();
    const min = currentTime.getMinutes();
    const totalMin = hour * 60 + min;

    const startMin = 8 * 60;
    const endMin = 21 * 60;

    if (totalMin < startMin || totalMin > endMin) return null;
    return ((totalMin - startMin) / (endMin - startMin)) * 100;
  };

  const redBarWeeklyPercent = getRedBarWeeklyPercent();

  const getColumnIndex = (dayIndex: number) => {
    if (dayIndex === 0) return 6;
    return dayIndex - 1;
  };

  const getSubjectColor = (name: string) => {
    const s = subjects.find(sub => sub.name === name);
    return s ? s.color : 'rgba(78, 205, 196, 0.4)';
  };

  const getSubjectThemeClass = (subject: string) => {
    if (subject.includes('수학') || subject.includes('Math')) {
      return {
        bg: '!bg-[var(--accent-primary)]/10 !border-[var(--accent-primary)]/40',
        text: 'text-[var(--accent-primary)]',
        bar: 'bg-[var(--accent-primary)]',
        icon: 'menu_book',
        loc: '도서관',
      };
    }
    if (subject.includes('영어') || subject.includes('English')) {
      return {
        bg: '!bg-[var(--accent-secondary)]/10 !border-[var(--accent-secondary)]/40',
        text: 'text-[var(--accent-secondary)]',
        bar: 'bg-[var(--accent-secondary)]',
        icon: 'translate',
        loc: '영어실',
      };
    }
    if (subject.includes('과학') || subject.includes('Science')) {
      return {
        bg: '!bg-[#6BCB77]/10 !border-[#6BCB77]/40',
        text: 'text-[#6BCB77]',
        bar: 'bg-[#6BCB77]',
        icon: 'science',
        loc: '실험실',
      };
    }
    if (subject.includes('국어') || subject.includes('Korean')) {
      return {
        bg: '!bg-[var(--accent-level)]/10 !border-[var(--accent-level)]/40',
        text: 'text-[var(--accent-level)]',
        bar: 'bg-[var(--accent-level)]',
        icon: 'auto_stories',
        loc: '도서관',
      };
    }
    return {
      bg: '!bg-white/5 !border-white/10',
      text: 'text-white/80',
      bar: 'bg-white/20',
      icon: 'bookmark',
      loc: '자습실',
    };
  };

  const getCellSubject = (day: number, period: number) => {
    const item = timetable.find(t => t.day === day && t.period === period);
    return item ? item.subject : '';
  };

  const WEEKDAYS_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const HOUR_LABELS = ['08:00', '', '10:00', '', '12:00', '', '14:00', '', '16:00', '', '18:00', '', '20:00'];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-transparent text-[var(--text-primary)]">
      
      {/* Main Container */}
      <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 flex flex-col gap-4 scroll-container no-scrollbar">
        
        {/* Three-way segment control */}
        <section className="flex flex-col">
          <div className="flex p-1 bg-white/5 rounded-full shadow-sm relative border border-white/5">
            <motion.div
              layoutId="subViewPill"
              className="absolute inset-y-1 bg-white/10 rounded-full shadow-sm z-0"
              style={{
                width: 'calc(33.333% - 2.6px)',
                left: subView === 'timetable' ? '4px' : subView === 'todo' ? '33.333%' : '66.666%',
              }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            />
            
            <button
              onClick={() => setSubView('timetable')}
              className={`flex-1 py-2 text-center relative z-10 font-bold text-xs cursor-pointer transition-colors ${
                subView === 'timetable' ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              시간표
            </button>
            <button
              onClick={() => setSubView('todo')}
              className={`flex-1 py-2 text-center relative z-10 font-bold text-xs cursor-pointer transition-colors ${
                subView === 'todo' ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              일정표
            </button>
            <button
              onClick={() => setSubView('calendar')}
              className={`flex-1 py-2 text-center relative z-10 font-bold text-xs cursor-pointer transition-colors ${
                subView === 'calendar' ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              캘린더
            </button>
          </div>
        </section>

        {/* 1. Timetable View Area */}
        {subView === 'timetable' && (
          <section className="flex flex-col gap-3">
            {/* Options Bar */}
            <div className="flex justify-between items-center mt-1">
              
              {/* Daily/Weekly Switcher */}
              <div className="flex p-1 bg-white/5 rounded-full border border-white/5">
                <button
                  onClick={() => setTimetableMode('daily')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    timetableMode === 'daily' 
                      ? 'bg-white/10 text-[var(--accent-primary)] shadow-sm' 
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Bar View
                </button>
                <button
                  onClick={() => setTimetableMode('weekly')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                    timetableMode === 'weekly' 
                      ? 'bg-white/10 text-[var(--accent-primary)] shadow-sm' 
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Table View
                </button>
              </div>

              {/* Utility Action Buttons */}
              <div className="flex gap-2">
                {/* Camera upload */}
                <label className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-all cursor-pointer shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">image</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {/* Edit Lock */}
                <button
                  onClick={() => setIsLocked(!isLocked)}
                  className={`w-10 h-10 rounded-xl glass-card flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                    isLocked ? 'text-[var(--text-secondary)] hover:text-white' : 'text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/20'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {isLocked ? 'lock' : 'lock_open'}
                  </span>
                </button>
                {/* Reset Timetable */}
                <button
                  onClick={() => setShowResetModal(true)}
                  className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--text-secondary)] hover:text-[#FF6B6B] transition-all cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">delete</span>
                </button>
                {/* Add Event */}
                <button
                  onClick={() => setCellEditModal({ day: dailyDayIndex, period: 0 })}
                  className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--accent-primary)] hover:bg-white/10 transition-all cursor-pointer shadow-sm"
                >
                  <span className="material-symbols-outlined text-[20px]">add</span>
                </button>
              </div>
            </div>

            {/* Timetable Grid display */}
            {isUploading ? (
              <div className="p-8 text-center glass-card border-[var(--accent-primary)]/25 rounded-xl animate-pulse text-xs font-bold text-[var(--accent-primary)] mt-2">
                <span className="material-symbols-outlined animate-spin text-[32px] mb-2">sync</span>
                <div>📷 AI 시간표 이미지 분석 중... ({uploadProgress}%)</div>
              </div>
            ) : timetableMode === 'daily' ? (
              /* Daily Timeline Mode (Bar View) */
              <div className="flex flex-col gap-3 relative">
                
                {/* Date Slider Navigation */}
                <div className="flex justify-between items-center px-1">
                  <button onClick={swipePrevDay} className="p-2 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[24px]">chevron_left</span>
                  </button>
                  
                  <div className="flex flex-col items-center">
                    <span className="text-[17px] font-extrabold text-[var(--accent-primary)] tracking-wide">
                      {['일', '월', '화', '수', '목', '금', '토'][dailyDayIndex]}요일
                    </span>
                    {dailyDayIndex === new Date().getDay() && (
                      <span className="text-[10px] text-[var(--accent-primary)]/80 font-bold mt-0.5">오늘</span>
                    )}
                  </div>
                  
                  <button onClick={swipeNextDay} className="p-2 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[24px]">chevron_right</span>
                  </button>
                </div>

                {/* Day Dots Slider */}
                <div className="flex justify-around items-center px-6 py-2 bg-white/2 rounded-full border border-white/5">
                  {WEEKDAYS_ORDER.map((dayIdx) => {
                    const isSelected = dailyDayIndex === dayIdx;
                    return (
                      <button
                        key={dayIdx}
                        onClick={() => setDailyDayIndex(dayIdx)}
                        className="flex flex-col items-center gap-1 cursor-pointer"
                      >
                        <span className={`text-[12px] transition-all font-semibold ${isSelected ? 'text-[var(--accent-primary)] font-extrabold scale-110' : 'text-[var(--text-secondary)] hover:text-white'}`}>
                          {['일', '월', '화', '수', '목', '금', '토'][dayIdx]}
                        </span>
                        <span className={`w-1.5 h-1.5 rounded-full transition-all ${isSelected ? 'bg-[var(--accent-primary)] scale-125' : 'bg-white/10'}`} />
                      </button>
                    );
                  })}
                </div>

                {/* Daily canvas */}
                <div className="relative mt-2 bg-white/2 rounded-xl p-4 border border-white/5 select-none">

                  <div className="flex gap-4 min-h-[500px] relative">
                    {/* Y-Axis Hours Labels */}
                    <div className="flex flex-col justify-between text-[var(--text-secondary)] font-bold text-[10px] py-2 w-10 text-right opacity-80">
                      <span>08:00</span>
                      <span>10:00</span>
                      <span>12:00</span>
                      <span>14:00</span>
                      <span>16:00</span>
                    </div>

                    {/* Canvas Area */}
                    <div className="flex-1 relative border-l border-white/10">
                      {/* Current red bar line indicator */}
                      {redBarDailyPercent !== null && dailyDayIndex === new Date().getDay() && (
                        <div
                          className="absolute left-0 w-full z-20 flex items-center pointer-events-none"
                          style={{ top: `${redBarDailyPercent}%` }}
                        >
                          <div 
                            className="w-2.5 h-2.5 rounded-full bg-[#FF6B6B] border border-white shadow-[0_0_10px_rgba(255,107,107,0.7)]" 
                            style={{ marginLeft: '-5px' }}
                          />
                          <div className="flex-1 h-[1.5px] bg-[#FF6B6B] opacity-80" />
                        </div>
                      )}
                      {/* Grid background rows */}
                      {Array.from({ length: 10 }).map((_, rowIdx) => {
                        // row 0 is 08:00-09:00, row 1 is period 0 (09:00-10:00)
                        const period = rowIdx - 1;
                        const isLunch = period === 4;
                        const subject = period >= 0 && period <= 7 ? getCellSubject(dailyDayIndex, period) : '';
                        
                        return (
                          <div
                            key={rowIdx}
                            onClick={() => {
                              if (!isLocked && period >= 0 && period <= 7 && !isLunch && !subject) {
                                setCellEditModal({ day: dailyDayIndex, period });
                              }
                            }}
                            className={`absolute left-0 right-0 border-b border-white/5 flex items-center justify-end pr-4 text-[9px] text-[var(--text-secondary)]/30 ${
                              !isLocked && period >= 0 && period <= 7 && !isLunch && !subject ? 'hover:bg-white/5 cursor-pointer' : ''
                            }`}
                            style={{
                              top: `${rowIdx * 10}%`,
                              height: '10%',
                            }}
                          >
                            {!isLocked && period >= 0 && period <= 7 && !isLunch && !subject && <span>+ 등록</span>}
                          </div>
                        );
                      })}

                      {/* Merged Subject Cards */}
                      {getMergedTimetableBlocks(timetable.filter(t => t.day === dailyDayIndex)).map((block, bIdx) => {
                        const isLunch = block.startPeriod === 4;
                        if (isLunch) return null;
                        const customColor = getSubjectColor(block.subject);
                        const duration = block.endPeriod - block.startPeriod + 1;
                        const theme = getSubjectThemeClass(block.subject);

                        return (
                          <div
                            key={bIdx}
                            style={{
                              top: `calc(${((block.startPeriod + 1) / 10) * 100}% + 3px)`,
                              height: `calc(${(duration / 10) * 100}% - 6px)`,
                              backgroundColor: `${customColor}15`,
                              borderColor: `${customColor}40`,
                            }}
                            onMouseDown={() => handleCellMouseDown(block.subject)}
                            onMouseUp={handleCellMouseUp}
                            onTouchStart={() => handleCellMouseDown(block.subject)}
                            onTouchEnd={handleCellMouseUp}
                            onClick={() => {
                              if (!isLocked) {
                                setCellEditModal({ day: dailyDayIndex, period: block.startPeriod });
                              }
                            }}
                            className="absolute left-3 right-3 rounded-2xl border p-4 flex flex-col justify-between hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer overflow-hidden shadow-md shadow-black/25"
                          >
                            <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: customColor }} />
                            
                            {!isLocked && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const filtered = timetable.filter(
                                    t => !(t.day === dailyDayIndex && t.period >= block.startPeriod && t.period <= block.endPeriod)
                                  );
                                  saveTimetable(filtered);
                                }}
                                className="absolute top-3 right-3 w-5 h-5 rounded-full hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white z-10 cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[14px]">close</span>
                              </button>
                            )}
                            
                            <div className="flex flex-col pl-1">
                              <span className="text-[10px] font-extrabold opacity-60 leading-none">
                                {getPeriodStart(block.startPeriod)} – {getPeriodEnd(block.endPeriod)}
                              </span>
                              <h3 className="font-extrabold text-[15px] text-white mt-1.5">
                                {block.subject}
                              </h3>
                            </div>
                            
                            <div className="flex justify-between items-center mt-2 pl-1">
                              <p className="text-[11px] text-white/50 flex items-center gap-1 font-semibold">
                                <span>📍</span>
                                <span>{theme.loc || '도서관'}</span>
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="text-center text-[10px] text-[var(--text-secondary)] mt-1">
                  💡 시간표 카드를 길게 누르면 스톱워치 측정이 즉시 시작됩니다.
                </div>
              </div>
            ) : (
              /* Weekly Timetable View (Table View) */
              <div className="relative border border-white/5 rounded-2xl overflow-hidden bg-white/2 select-none shadow-md overflow-x-auto">
                
                {/* Weekly Grid Top Weekday Header Row */}
                <div className="grid grid-cols-8 text-center text-[11px] font-bold text-[var(--text-secondary)] py-2.5 border-b border-white/5 bg-white/3 min-w-[420px]">
                  <div /> {/* spacing for hours column */}
                  {WEEKDAYS_ORDER.map((dayIdx) => {
                    const isToday = currentTime.getDay() === dayIdx;
                    return (
                      <div key={dayIdx} className="flex justify-center items-center h-6">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] ${isToday ? 'bg-white/10 text-[var(--accent-primary)] font-black border border-white/5' : ''}`}>
                          {DAYS_SHORT[dayIdx]}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-8 relative min-w-[420px] bg-white/1">
                  
                  {/* Hours Label Y-Axis */}
                  <div className="flex flex-col border-r border-white/5">
                    {HOUR_LABELS.map((label, idx) => (
                      <div key={idx} className="h-[44px] flex items-start justify-center pr-2 text-[9px] text-[var(--text-secondary)] font-bold pt-1">
                        {label}
                      </div>
                    ))}
                  </div>

                  {/* Day Columns */}
                  {WEEKDAYS_ORDER.map((dayIdx) => {
                    const dayItems = timetable.filter(t => t.day === dayIdx);
                    const dayBlocks = getMergedTimetableBlocks(dayItems);
                    
                    return (
                      <div key={dayIdx} className="relative border-r border-white/5 flex flex-col">
                        {/* Horizontal Grid lines */}
                        {Array.from({ length: 13 }).map((_, rowIdx) => (
                          <div
                            key={rowIdx}
                            onClick={() => {
                              if (!isLocked) {
                                const period = rowIdx - 1; // row 1 corresponds to period 0
                                if (period >= 0 && period <= 7) {
                                  setCellEditModal({ day: dayIdx, period });
                                }
                              }
                            }}
                            className={`h-[44px] border-b border-white/5 transition-colors ${
                              !isLocked && rowIdx >= 1 && rowIdx <= 8 ? 'hover:bg-white/5 cursor-pointer' : ''
                            }`}
                          />
                        ))}
                        
                        {/* Render Subject Cards */}
                        {dayBlocks.map((block, bIdx) => {
                          const customColor = getSubjectColor(block.subject);
                          const duration = block.endPeriod - block.startPeriod + 1;
                          const timeText = duration > 1 ? `${getPeriodStart(block.startPeriod).substring(0, 2)}-${getPeriodEnd(block.endPeriod).substring(0, 2)}` : '';
                          
                          return (
                            <div
                              key={bIdx}
                              style={{
                                top: `calc(${((block.startPeriod + 1) / 13) * 100}% + 2px)`,
                                height: `calc(${(duration / 13) * 100}% - 4px)`,
                                backgroundColor: `${customColor}15`,
                                borderColor: `${customColor}80`,
                                color: customColor,
                              }}
                              onMouseDown={() => handleCellMouseDown(block.subject)}
                              onMouseUp={handleCellMouseUp}
                              onTouchStart={() => handleCellMouseDown(block.subject)}
                              onTouchEnd={handleCellMouseUp}
                              onClick={() => {
                                if (!isLocked) {
                                  setCellEditModal({ day: dayIdx, period: block.startPeriod });
                                }
                              }}
                              className="absolute inset-x-0.5 rounded-lg border p-1.5 flex flex-col justify-between overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] select-none shadow-sm shadow-black/20"
                            >
                              <div className="flex justify-between items-start w-full">
                                <span className="font-extrabold text-[10px] leading-tight truncate">{block.subject}</span>
                                {!isLocked && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const filtered = timetable.filter(
                                        t => !(t.day === block.day && t.period >= block.startPeriod && t.period <= block.endPeriod)
                                      );
                                      saveTimetable(filtered);
                                    }}
                                    className="w-3.5 h-3.5 rounded-full hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white"
                                  >
                                    <span className="material-symbols-outlined text-[10px]">close</span>
                                  </button>
                                )}
                              </div>
                              {timeText && (
                                <span className="text-[9px] font-extrabold opacity-95 leading-none">{timeText}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}

                  {/* Red Time Indicator Line */}
                  {redBarWeeklyPercent !== null && (
                    <div
                      className="absolute h-[1.5px] bg-[#FF6B6B] z-10 pointer-events-none"
                      style={{
                        top: `${redBarWeeklyPercent}%`,
                        left: `${12.5 + getColumnIndex(currentTime.getDay()) * 12.5}%`,
                        width: '12.5%',
                        boxShadow: '0 0 8px rgba(255, 107, 107, 0.6)',
                      }}
                    >
                      <div className="w-2 h-2 rounded-full bg-[#FF6B6B] border border-white absolute -left-1 -top-[3px]" />
                    </div>
                  )}

                </div>
              </div>
            )}
          </section>
        )}

        {/* 2. Calendar View Area */}
        {subView === 'calendar' && (
          <section className="flex flex-col gap-4">
            
            {/* Month switch and title */}
            <div className="flex justify-center items-center gap-8 text-sm font-bold text-[var(--text-primary)] px-1 mt-1">
              <button 
                onClick={handlePrevMonth}
                className="p-1 hover:text-[var(--accent-primary)] text-[var(--text-secondary)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">chevron_left</span>
              </button>
              <span className="text-[16px] font-bold">{currentYear}년 {currentMonth + 1}월</span>
              <button 
                onClick={handleNextMonth}
                className="p-1 hover:text-[var(--accent-primary)] text-[var(--text-secondary)] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">chevron_right</span>
              </button>
            </div>

            {/* Calendar grid weekday header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--text-secondary)] mb-1 mt-1">
              <div>월</div>
              <div>화</div>
              <div>수</div>
              <div>목</div>
              <div>금</div>
              <div className="text-[var(--accent-primary)]">토</div>
              <div className="text-[var(--accent-secondary)]">일</div>
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {renderCalendarDays()}
            </div>

            {/* Bottom Drawer (Toggled Taps) */}
            {selectedDate && showCalendarDrawer && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-5 border-white/5 flex flex-col gap-4 shadow-xl mt-2"
              >
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-sm text-white">
                    {getCalendarDrawerTitle(selectedDate)}
                  </span>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setEventAddModal(true)}
                      className="border border-[var(--accent-primary)]/50 text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-0.5"
                    >
                      <span>+ 일정 추가</span>
                    </button>
                    
                    <button
                      onClick={() => setShowCalendarDrawer(false)}
                      className="text-[var(--text-disabled)] hover:text-white p-1 cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 max-h-[180px] overflow-y-auto pr-1 no-scrollbar">
                  {/* Fetch blocks and events */}
                  {(() => {
                    const selectedDateObj = new Date(selectedDate);
                    const dayOfWeek = selectedDateObj.getDay();
                    const dayItems = timetable.filter(t => t.day === dayOfWeek && t.period !== 4);
                    const dayBlocks = getMergedTimetableBlocks(dayItems);
                    const dayEvents = events.filter(e => e.dateStr === selectedDate);
                    
                    if (dayBlocks.length === 0 && dayEvents.length === 0) {
                      return <span className="text-xs text-[var(--text-secondary)] py-4 block text-center font-medium">등록된 일정이 없습니다.</span>;
                    }
                    
                    return (
                      <>
                        {/* Timetable classes */}
                        {dayBlocks.map((block, idx) => {
                          const color = getSubjectColor(block.subject);
                          return (
                            <div key={`cal-tb-${idx}`} className="glass-panel p-3.5 flex items-center justify-between border-white/5 relative overflow-hidden">
                              <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: color }} />
                              <div className="flex flex-col pl-2">
                                <span className="text-xs font-bold text-white">{block.subject}</span>
                                <span className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                                  {getPeriodStart(block.startPeriod)} - {getPeriodEnd(block.endPeriod)}
                                </span>
                              </div>
                            </div>
                          );
                        })}

                        {/* Calendar custom events */}
                        {dayEvents.map((e) => {
                          const color = getSubjectColor(e.subject);
                          return (
                            <div key={`cal-ev-${e.id}`} className="glass-panel p-3.5 flex items-center justify-between border-white/5 relative overflow-hidden">
                              <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: color }} />
                              <div className="flex flex-col pl-2">
                                <span className="text-xs font-bold text-white">[{e.subject}] {e.title}</span>
                                <span className="text-[10px] text-[var(--text-secondary)] mt-0.5">{e.time}</span>
                              </div>
                              <button
                                onClick={() => {
                                  const filtered = events.filter(ev => ev.id !== e.id);
                                  saveEvents(filtered);
                                }}
                                className="p-1 text-[var(--text-secondary)] hover:text-[#FF6B6B] rounded transition-colors cursor-pointer"
                              >
                                <span className="material-symbols-outlined text-[16px]">delete</span>
                              </button>
                            </div>
                          );
                        })}
                      </>
                    );
                  })()}
                </div>
              </motion.div>
            )}
          </section>
        )}

        {/* 3. Daily Schedule / Todo View Area (일정표) */}
        {subView === 'todo' && (
          <section className="flex flex-col gap-4">
            
            {/* Header section with date and quick actions */}
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-bold text-[var(--text-secondary)] block">
                {getKoreanDateStr(selectedDate)}
              </span>
              <button
                onClick={() => setEventAddModal(true)}
                className="px-3 py-1 rounded-full border border-[var(--accent-primary)]/30 text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 cursor-pointer flex items-center gap-0.5 text-xs font-bold shadow-sm"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                <span>일정 추가</span>
              </button>
            </div>

            {/* Current/Next Event displays (Screenshot 2 styling) */}
            <div className="flex flex-col gap-4">
              
              {/* Current Event Card */}
              <div className="glass-panel p-5 relative overflow-hidden shadow-md flex items-center justify-between border-white/5">
                {/* Left vertical color bar */}
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#6BCB77] to-[#4ECDC4]" />
                
                <div className="flex flex-col pl-2">
                  <span className="text-[11px] font-extrabold text-[var(--accent-primary)] uppercase tracking-wider block">현재 일정</span>
                  {activeBlocks.current ? (
                    <div className="mt-1.5">
                      <h4 className="text-[18px] font-extrabold text-white">{activeBlocks.current.subject}</h4>
                      <span className="text-xs text-[var(--text-secondary)] mt-1 block font-semibold">
                        {getPeriodStart(activeBlocks.current.startPeriod)} – {getPeriodEnd(activeBlocks.current.endPeriod)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-[var(--text-secondary)] mt-1.5 block font-semibold">오늘 남은 일정이 없어요</span>
                  )}
                </div>
                
                {/* Clock icon wrapper inside squircle container */}
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60">
                  <span className="material-symbols-outlined text-[24px]">schedule</span>
                </div>
              </div>

              {/* Next Event Card */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold text-[var(--text-secondary)] px-1 uppercase tracking-wider">다음 일정</span>
                {activeBlocks.next ? (
                  <div className="glass-panel p-4 flex items-center justify-between border-white/5 relative overflow-hidden shadow-md">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--accent-secondary)]" />
                    <div className="flex flex-col pl-2">
                      <span className="text-xs font-bold text-white">{activeBlocks.next.subject}</span>
                      <span className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        {getPeriodStart(activeBlocks.next.startPeriod)} – {getPeriodEnd(activeBlocks.next.endPeriod)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)] text-center py-8 font-medium">
                    오늘 남은 일정이 없어요
                  </p>
                )}
              </div>

              {/* Today All Events list */}
              <div className="flex flex-col gap-2 mt-2">
                <span className="text-[11px] font-extrabold text-[var(--text-secondary)] px-1 uppercase tracking-wider">오늘 전체 일정</span>
                
                {todayBlocks.length === 0 && currentDayEvents.length === 0 ? (
                  <div className="p-8 text-center border border-dashed border-white/10 rounded-2xl text-[var(--text-secondary)] text-xs">
                    🎉 오늘 등록된 일정이 없습니다! 자유로운 하루!
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {/* Render Timetable Blocks */}
                    {todayBlocks.map((block, idx) => {
                      const color = getSubjectColor(block.subject);
                      return (
                        <div key={`all-tb-${idx}`} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-b-0 pl-1">
                          <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: color }} />
                          <div className="flex flex-col pl-0.5">
                            <span className="text-xs font-bold text-white">{block.subject}</span>
                            <span className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-medium">
                              {getPeriodStart(block.startPeriod)} – {getPeriodEnd(block.endPeriod)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Render Custom Calendar Events */}
                    {currentDayEvents.map((e) => {
                      const color = getSubjectColor(e.subject);
                      return (
                        <div key={`all-ce-${e.id}`} className="flex items-center justify-between py-3 border-b border-white/5 last:border-b-0 pl-1">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-8 rounded-full" style={{ backgroundColor: color }} />
                            <div className="flex flex-col pl-0.5">
                              <span className="text-xs font-bold text-white">[{e.subject}] {e.title}</span>
                              <span className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-medium">{e.time}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              const filtered = events.filter(ev => ev.id !== e.id);
                              saveEvents(filtered);
                            }}
                            className="p-1 text-[var(--text-secondary)] hover:text-[#FF6B6B] rounded transition-colors cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </section>
        )}
      </main>

      {/* Confirmation Reset Modal */}
      <AnimatePresence>
        {showResetModal && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[320px]"
            >
              <div className="glass-panel p-6 border border-error/25 text-center shadow-xl">
                <span className="material-symbols-outlined text-[36px] text-[#FF6B6B] mx-auto mb-3">warning</span>
                <span className="font-extrabold text-white text-base block mb-2">시간표 초기화</span>
                <p className="text-xs text-[var(--text-secondary)] mb-6 leading-relaxed">
                  정말로 모든 시간표 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setShowResetModal(false)}
                    className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--text-secondary)] text-xs font-bold cursor-pointer transition-colors"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleResetTimetable}
                    className="py-2.5 rounded-xl bg-[#FF6B6B] hover:bg-[#FF6B6B]/90 text-white text-xs font-bold cursor-pointer transition-colors shadow-md shadow-[#FF6B6B]/25"
                  >
                    삭제 실행
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Period Edit Modal */}
      <AnimatePresence>
        {cellEditModal && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[320px]"
            >
              <div className="glass-panel p-6 shadow-xl border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-extrabold text-white text-sm">
                    {['일', '월', '화', '수', '목', '금', '토'][cellEditModal.day]}요일 {cellEditModal.period + 1}교시 과목 등록
                  </span>
                  <button onClick={() => setCellEditModal(null)} className="text-[var(--text-secondary)] hover:text-white cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2 mb-6 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                  {subjects.map((sub, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        const cell = timetable.filter(t => !(t.day === cellEditModal.day && t.period === cellEditModal.period));
                        const newCell: TimetableItem = {
                          day: cellEditModal.day,
                          period: cellEditModal.period,
                          subject: sub.name,
                        };
                        saveTimetable([...cell, newCell]);
                        setCellEditModal(null);
                      }}
                      className="w-full py-2.5 px-4 rounded-xl border border-white/10 hover:border-[var(--accent-primary)] bg-white/5 hover:bg-[var(--accent-primary)]/5 text-left text-xs font-bold text-white flex items-center justify-between cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.color }} />
                        <span>{sub.name}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)] font-medium">선택</span>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      const cell = timetable.filter(t => !(t.day === cellEditModal.day && t.period === cellEditModal.period));
                      saveTimetable(cell);
                      setCellEditModal(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FF6B6B]/15 hover:bg-[#FF6B6B]/25 text-[#FF6B6B] text-xs font-bold text-center cursor-pointer transition-all border border-[#FF6B6B]/20 mt-1"
                  >
                    비우기 (삭제)
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Event Add Modal */}
      <AnimatePresence>
        {eventAddModal && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-[320px]"
            >
              <div className="glass-panel p-6 shadow-xl border-white/5">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-extrabold text-white text-sm">새 일정 추가</span>
                  <button onClick={() => setEventAddModal(false)} className="text-[var(--text-secondary)] hover:text-white cursor-pointer transition-colors">
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>

                <div className="flex flex-col gap-4 mb-6">
                  <div>
                    <label className="text-[10px] text-[var(--text-secondary)] block mb-1.5 font-bold uppercase tracking-wider">과목 선택</label>
                    <select
                      value={newEventSubject}
                      onChange={(e) => setNewEventSubject(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="" className="bg-[#1a1a2e] text-white">과목 선택</option>
                      {subjects.map((s, idx) => (
                        <option key={idx} value={s.name} className="bg-[#1a1a2e] text-white">
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-[var(--text-secondary)] block mb-1.5 font-bold uppercase tracking-wider">시간</label>
                    <input
                      type="time"
                      value={newEventTime}
                      onChange={(e) => setNewEventTime(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-[var(--text-secondary)] block mb-1.5 font-bold uppercase tracking-wider">할 일 내용</label>
                    <input
                      type="text"
                      placeholder="공부 내용 입력"
                      value={newEventTitle}
                      onChange={(e) => setNewEventTitle(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-white/30"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!newEventSubject || !newEventTitle) {
                      alert('과목과 할 일을 모두 채워주세요!');
                      return;
                    }
                    addEvent(newEventSubject, newEventTime, newEventTitle);
                    setEventAddModal(false);
                    setNewEventTitle('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#0040df] hover:bg-[#0035bd] text-white text-xs font-bold cursor-pointer transition-all"
                >
                  일정 추가 완료
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
