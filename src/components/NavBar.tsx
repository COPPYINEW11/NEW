import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface NavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const NavBar: React.FC<NavBarProps> = ({ activeTab, setActiveTab }) => {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const touchStartY = useRef(0);

  // Monitor scroll inside active screen containers to show/hide navbar
  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      const currentScrollY = target.scrollTop;
      
      if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
        setIsVisible(false); // Scroll down -> Hide
      } else if (currentScrollY < lastScrollY.current) {
        setIsVisible(true);  // Scroll up -> Show
      }
      lastScrollY.current = currentScrollY;
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touchEndY = e.touches[0].clientY;
      const diffY = touchEndY - touchStartY.current;

      if (diffY < -30) {
        setIsVisible(false); // Swipe up (scrolls down) -> Hide
      } else if (diffY > 30) {
        setIsVisible(true);  // Swipe down (scrolls up) -> Show
      }
    };

    const scrollContainers = document.querySelectorAll('.scroll-container');
    scrollContainers.forEach(container => {
      container.addEventListener('scroll', handleScroll, { passive: true });
    });

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      scrollContainers.forEach(container => {
        container.removeEventListener('scroll', handleScroll);
      });
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [activeTab]);

  // Define 5 tabs as per dark obsidian specifications
  const tabs = [
    { id: 'schedule', label: '시간표', icon: 'calendar_today' },
    { id: 'timer', label: '타이머', icon: 'timer' },
    { id: 'group', label: '그룹', icon: 'group' },
    { id: 'stats', label: '통계', icon: 'leaderboard' },
    { id: 'settings', label: '설정', icon: 'settings' },
  ];

  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);

  return (
    <motion.nav
      initial={{ y: 0 }}
      animate={{ y: isVisible ? 0 : 100 }}
      transition={{ type: 'spring', stiffness: 280, damping: 25 }}
      className="fixed bottom-0 left-0 w-full z-45 flex justify-around items-center px-2 pb-safe h-20 bg-[var(--bg-layer1)]/60 backdrop-blur-2xl border-t border-white/5 shadow-lg transition-transform duration-500 ease-in-out relative"
    >
      {/* Sliding Accent Indicator Line */}
      {activeIndex !== -1 && (
        <motion.div
          className="absolute top-0 h-[3px] bg-[var(--accent-primary)] rounded-full w-10 shadow-[0_0_12px_rgba(78,205,196,0.6)]"
          animate={{
            left: `calc(${activeIndex * 20}% + 10% - 20px)`,
          }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        />
      )}

      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setIsVisible(true); 
            }}
            className={`
              flex flex-col items-center justify-center transition-all duration-300 ease-in-out px-3.5 py-1.5 cursor-pointer relative
              ${isActive 
                ? 'text-[var(--accent-primary)]' 
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }
            `}
          >
            <span 
              className="material-symbols-outlined text-[22px] transition-transform duration-200" 
              style={{
                fontVariationSettings: isActive ? "'FILL' 1, 'wght' 400" : "'FILL' 0, 'wght' 400"
              }}
            >
              {tab.icon}
            </span>
            <span className={`font-caption text-[10px] mt-0.5 ${isActive ? 'font-bold' : ''}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </motion.nav>
  );
};
