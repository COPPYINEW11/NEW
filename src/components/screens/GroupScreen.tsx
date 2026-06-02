import React, { useState, useEffect } from 'react';

interface GroupScreenProps {
  userStudyTime: number; // in seconds
  hasJoinedGroup: boolean;
  onJoin: () => void;
  onLeave: () => void;
}

interface Member {
  name: string;
  subject: string;
  status: 'focus' | 'rest' | 'offline';
  timeText: string;
  studyTimeToday: number; // in seconds
  emoji: string;
}

export const GroupScreen: React.FC<GroupScreenProps> = ({
  userStudyTime,
  hasJoinedGroup,
  onJoin,
  onLeave,
}) => {
  const [inviteCode, setInviteCode] = useState('');
  const [groupCode] = useState(() => `SF-${Math.floor(1000 + Math.random() * 9000)}`);
  const [copied, setCopied] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);

  // Initialize group members
  useEffect(() => {
    const saved = localStorage.getItem('studyflow_group_members_v2');
    if (saved) {
      setMembers(JSON.parse(saved));
    } else {
      const initial: Member[] = [
        { name: '지훈', subject: '수학', status: 'focus', timeText: '45분째 집중 중', studyTimeToday: 3.2 * 3600, emoji: '📐' },
        { name: '수아', subject: '영어', status: 'rest', timeText: '12분째 휴식 중', studyTimeToday: 1.8 * 3600, emoji: '📕' },
        { name: '민수', subject: '과학', status: 'focus', timeText: '18분째 집중 중', studyTimeToday: 2.5 * 3600, emoji: '🧪' },
      ];
      setMembers(initial);
      localStorage.setItem('studyflow_group_members_v2', JSON.stringify(initial));
    }
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(groupCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInviteCode(e.target.value.toUpperCase());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inviteCode.trim().length === 6) {
      alert(`🎉 초대코드 '${inviteCode}'인 그룹에 참여 성공했습니다!`);
      onJoin();
    } else {
      alert('⚠️ 올바른 6자리 초대 코드를 입력해 주세요.');
    }
  };

  const handleCreateGroup = () => {
    alert('🎉 새로운 스터디 그룹을 개설했습니다!');
    onJoin();
  };

  const formatHours = (secs: number) => {
    const hrs = secs / 3600;
    return `${hrs.toFixed(1)}h`;
  };

  // Compile leaderboard
  const leaderboard = [
    ...members,
    { name: '나 (User)', subject: '공부', status: 'focus' as const, timeText: '', studyTimeToday: userStudyTime, emoji: '⚡' },
  ].sort((a, b) => b.studyTimeToday - a.studyTimeToday);

  if (!hasJoinedGroup) {
    return (
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-transparent text-[var(--text-primary)]">
        <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 flex flex-col gap-6 scroll-container">
          
          {/* Header Section */}
          <section className="mt-2">
            <h2 className="font-title text-[24px] text-white font-bold mb-1">스터디 그룹 참여</h2>
            <p className="font-caption text-[var(--text-secondary)]">친구들과 함께 목표를 달성하세요.</p>
          </section>

          {/* Form Card */}
          <section className="glass-panel rounded-xl p-6 shadow-sm">
            <div className="mb-6 flex justify-center">
              <div className="w-16 h-16 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center text-[var(--accent-primary)] shadow-[0_0_15px_rgba(78,205,196,0.1)]">
                <span className="material-symbols-outlined text-3xl font-variation-settings-fill-1">group_add</span>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-caption text-[var(--text-disabled)] mb-2" htmlFor="invite-code">
                  초대 코드 (6자리)
                </label>
                <div className="relative rounded-lg transition-all duration-300 bg-white/5 border border-white/10 focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/30 focus-within:border-[var(--accent-primary)]">
                  <input
                    id="invite-code"
                    maxLength={6}
                    name="invite-code"
                    placeholder="A B C 1 2 3"
                    required
                    type="text"
                    value={inviteCode}
                    onChange={handleInputChange}
                    className="w-full bg-transparent border-none rounded-lg px-4 py-4 font-title text-center text-white placeholder-white/20 focus:ring-0 uppercase tracking-widest outline-none"
                  />
                </div>
                <p className="mt-2 font-caption text-[var(--text-disabled)] flex items-center gap-1 justify-center">
                  <span className="material-symbols-outlined text-[14px]">info</span>
                  공유받은 6자리 코드를 입력해주세요.
                </p>
              </div>
              <button
                className="w-full bg-[var(--accent-primary)] text-slate-900 py-4 rounded-lg font-title shadow-md hover:opacity-90 active:scale-95 transition-all duration-200 cursor-pointer"
                type="submit"
              >
                그룹 참여하기
              </button>
            </form>
          </section>

          {/* Divider */}
          <div className="flex items-center gap-4 my-2">
            <div className="h-px flex-1 bg-white/5"></div>
            <span className="font-caption text-[var(--text-disabled)] uppercase">or</span>
            <div className="h-px flex-1 bg-white/5"></div>
          </div>

          {/* Create Group CTA */}
          <section className="text-center">
            <p className="font-body text-[var(--text-secondary)] mb-4">아직 그룹이 없으신가요?</p>
            <button
              onClick={handleCreateGroup}
              className="w-full glass-panel text-[var(--accent-primary)] border-[var(--accent-primary)]/20 py-4 rounded-lg font-title shadow-sm hover:bg-white/5 active:scale-95 transition-all duration-200 flex justify-center items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined font-variation-settings-fill-0">add_circle</span>
              새 그룹 만들기
            </button>
          </section>

          {/* Information Card */}
          <section className="glass-panel rounded-xl p-5 bg-white/[0.02] border-none shadow-none flex gap-4 items-start">
            <div className="mt-1 text-[var(--accent-primary)]">
              <span className="material-symbols-outlined font-variation-settings-fill-1">lightbulb</span>
            </div>
            <div>
              <h4 className="font-title text-[15px] text-white mb-1.5">그룹에 참여하면 무엇을 할 수 있나요?</h4>
              <ul className="font-caption text-[var(--text-secondary)] space-y-1 list-disc list-inside">
                <li>친구들과 학습 시간 공유 및 경쟁</li>
                <li>공동의 목표 설정 및 달성 현황 확인</li>
                <li>AI 기반 그룹 맞춤형 학습 피드백 제공</li>
              </ul>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-transparent text-[var(--text-primary)]">
      <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 flex flex-col gap-5 scroll-container">
        
        {/* Section 1: Invitation Code Card */}
        <section className="glass-panel rounded-xl p-4 shadow-sm flex flex-col gap-3">
          <span className="font-caption text-[var(--text-disabled)] font-bold uppercase tracking-wider block">내 스터디 그룹 코드</span>
          <div className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl p-2">
            <div className="flex items-center gap-2 px-2">
              <span className="material-symbols-outlined text-[18px] text-[var(--accent-gold)]">key</span>
              <span className="font-timer text-[22px] font-extrabold text-white tracking-wider">{groupCode}</span>
            </div>
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--text-secondary)] hover:text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-sm border border-white/5"
            >
              <span className="material-symbols-outlined text-[14px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? '복사 완료' : '복사'}</span>
            </button>
          </div>
        </section>

        {/* Section 2: Real-time status horizontal scroll */}
        <section className="glass-panel rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <h3 className="font-title text-[16px] text-white">스터디 그룹 멤버</h3>
          <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-hide">
            {members.map((member, idx) => {
              const isFocus = member.status === 'focus';
              return (
                <div key={idx} className="flex flex-col items-center gap-2 min-w-[64px] relative">
                  <div className="relative">
                    <div 
                      className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2 border-[var(--bg-layer1)] shadow-sm bg-white/5 ${
                        !isFocus ? 'opacity-60' : ''
                      }`}
                    >
                      {member.emoji}
                    </div>
                    <div 
                      className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-[var(--bg-layer1)] rounded-full ${
                        isFocus ? 'bg-[var(--accent-primary)]' : 'bg-[var(--text-disabled)]'
                      }`}
                    />
                  </div>
                  <span className="font-caption text-xs text-[var(--text-primary)] font-semibold">{member.name}</span>
                  <span 
                    className={`font-caption text-[10px] font-bold ${
                      isFocus ? 'text-[var(--accent-primary)]' : 'text-[var(--text-disabled)]'
                    }`}
                  >
                    {isFocus ? '공부중' : '휴식중'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Today's Leaderboard */}
        <section className="glass-panel rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px] text-[var(--accent-gold)]">military_tech</span>
            <h3 className="font-title text-[16px] text-white">오늘의 집중 랭킹</h3>
          </div>

          <div className="flex flex-col gap-2.5">
            {leaderboard.map((item, idx) => {
              const isUser = item.name.includes('User');
              const rankColors = ['text-[var(--accent-gold)]', 'text-white/80', 'text-white/40'];
              const currentRankColor = rankColors[idx] || 'text-[var(--text-disabled)]';

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg transition-all ${
                    isUser 
                      ? 'bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 shadow-sm' 
                      : 'border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`font-timer text-[16px] font-extrabold w-5 text-center ${currentRankColor}`}>
                      {idx + 1}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{item.name}</span>
                      {isUser && (
                        <span className="text-[9px] bg-[var(--accent-primary)]/20 text-[var(--accent-primary)] px-1 rounded font-bold">
                          ME
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="font-timer text-[14px] font-extrabold text-[var(--text-secondary)]">
                    {formatHours(item.studyTimeToday)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Revert/Exit button for testing */}
        <button
          onClick={onLeave}
          className="w-full py-3.5 rounded-lg border border-[var(--accent-secondary)]/20 hover:bg-[var(--accent-secondary)]/5 text-[var(--accent-secondary)] text-sm font-bold flex justify-center items-center gap-1 cursor-pointer transition-all duration-200"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>그룹 나가기</span>
        </button>

      </main>
    </div>
  );
};
