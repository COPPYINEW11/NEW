import React, { useState } from 'react';
import { Check, X } from 'lucide-react';

interface SettingsScreenProps {
  requireFlipSetting: boolean;
  setRequireFlipSetting: (val: boolean) => void;
  language: string;
  setLanguage: (lang: string) => void;
}

interface MockApp {
  id: string;
  name: string;
  allowed: boolean;
  icon: string;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  requireFlipSetting,
  setRequireFlipSetting,
  language,
  setLanguage,
}) => {
  const [appSelectModal, setAppSelectModal] = useState(false);
  const [userProfile, setUserProfile] = useState<{ name: string; email: string; provider: string } | null>(null);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  const [allowedApps, setAllowedApps] = useState<MockApp[]>([
    { id: '1', name: '전화', allowed: true, icon: '📞' },
    { id: '2', name: '카카오톡', allowed: false, icon: '💬' },
    { id: '3', name: '인스타그램', allowed: false, icon: '📸' },
    { id: '4', name: '유튜브', allowed: false, icon: '🎥' },
    { id: '5', name: '메시지', allowed: true, icon: '✉️' },
  ]);

  const handleLogin = (provider: string) => {
    const names: { [key: string]: string } = {
      google: '구글 사용자',
      email: '이메일 사용자',
      naver: '네이버 사용자',
      kakao: '카카오 사용자',
    };
    setUserProfile({
      name: names[provider] || '사용자',
      email: `${provider}_user@studyflow.com`,
      provider,
    });
    alert(`🎉 ${names[provider]} 계정 연동 성공!`);
  };

  const handleLogout = () => {
    setUserProfile(null);
    alert('🔒 계정 연동을 해제했습니다.');
  };

  const languageLabels: { [key: string]: string } = {
    ko: '한국어',
    en: 'English',
    ja: '日本語',
    zh: '简体中文',
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-transparent text-[var(--text-primary)]">
      
      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-4 pb-28 px-4 max-w-4xl mx-auto space-y-6 scroll-container no-scrollbar">
        
        {/* Page Title */}
        <div className="mb-4">
          <h2 className="font-title text-[20px] text-[var(--text-primary)] font-bold">설정 및 연동</h2>
          <p className="text-[var(--text-secondary)] mt-1 text-xs">앱 환경을 맞춤 설정하고 계정을 연동하세요.</p>
        </div>

        {/* User Profile Bar if Logged In */}
        {userProfile && (
          <div className="glass-panel p-4 flex items-center justify-between border-[var(--accent-primary)]/20 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] flex items-center justify-center font-bold text-sm border border-[var(--accent-primary)]/25">
                {userProfile.name[0]}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[var(--text-primary)]">{userProfile.name}</span>
                <span className="text-[10px] text-[var(--text-secondary)]">{userProfile.email}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-[#FF6B6B]/20 text-[#FF6B6B] border border-[#FF6B6B]/30 text-[10px] font-bold cursor-pointer hover:bg-[#FF6B6B]/30 transition-all"
            >
              연동 해제
            </button>
          </div>
        )}

        {/* Settings List (Glass Panel) */}
        <section className="glass-panel overflow-hidden shadow-md">
          <ul className="divide-y divide-white/10">
            
            {/* Notification Settings */}
            <li className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center text-[var(--accent-primary)]">
                  <span className="material-symbols-outlined font-variation-settings-fill-1">notifications_active</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">알림 허용 앱 설정</h3>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">선택한 앱의 알림만 받습니다.</p>
                </div>
              </div>
              <button
                onClick={() => setAppSelectModal(true)}
                className="text-[var(--accent-primary)] hover:opacity-85 p-2 rounded-full transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </li>

            {/* Flip Mode Settings */}
            <li className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[var(--accent-secondary)]/10 flex items-center justify-center text-[var(--accent-secondary)]">
                  <span className="material-symbols-outlined">flip_to_back</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">뒤집기 모드 설정</h3>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">집중을 위해 폰을 뒤집으면 측정 시작</p>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <button
                onClick={() => setRequireFlipSetting(!requireFlipSetting)}
                className={`w-12 h-6 rounded-full p-0.5 transition-all cursor-pointer relative ${
                  requireFlipSetting ? 'bg-[var(--accent-primary)] shadow-[0_0_12px_rgba(78,205,196,0.3)]' : 'bg-white/10'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                    requireFlipSetting ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </li>

            {/* Language Settings */}
            <li className="flex flex-col p-5 hover:bg-white/5 transition-colors">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[var(--accent-level)]/10 flex items-center justify-center text-[var(--accent-level)]">
                    <span className="material-symbols-outlined">language</span>
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">언어 선택</h3>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                      {languageLabels[language] || '한국어'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                  className="text-[var(--accent-primary)] hover:opacity-85 p-2 rounded-full transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined transform transition-transform duration-200" style={{ transform: showLanguageDropdown ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                    chevron_right
                  </span>
                </button>
              </div>

              {showLanguageDropdown && (
                <div className="mt-4 pl-14 grid grid-cols-2 gap-2 w-full transition-all duration-300">
                  {Object.entries(languageLabels).map(([code, label]) => (
                    <button
                      key={code}
                      onClick={() => {
                        setLanguage(code);
                        setShowLanguageDropdown(false);
                      }}
                      className={`py-2 px-4 rounded-lg text-xs font-semibold border text-left transition-all ${
                        language === code
                          ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)] text-[var(--accent-primary)] shadow-sm shadow-[var(--accent-primary)]/10'
                          : 'bg-white/5 border-white/10 text-[var(--text-secondary)] hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </li>
          </ul>
        </section>

        {/* Login / Account Linking Section */}
        <section className="glass-panel p-6 shadow-md mt-4">
          <h3 className="text-[16px] text-[var(--text-primary)] mb-5 flex items-center gap-2 font-bold">
            <span className="material-symbols-outlined text-[var(--accent-primary)] font-variation-settings-fill-1">link</span>
            계정 연동
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Google Login */}
            <button
              onClick={() => handleLogin('google')}
              className="flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 active:scale-[0.98] transition-all shadow-sm cursor-pointer text-[var(--text-primary)]"
            >
              <span className="material-symbols-outlined text-[#FF6B6B] font-variation-settings-fill-1 text-[20px]">mail</span>
              <span className="text-[14px] font-semibold">Google 계정 연동</span>
            </button>

            {/* Email Login */}
            <button
              onClick={() => handleLogin('email')}
              className="flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 active:scale-[0.98] transition-all shadow-sm cursor-pointer text-[var(--text-primary)]"
            >
              <span className="material-symbols-outlined text-[var(--accent-primary)] font-variation-settings-fill-0 text-[20px]">email</span>
              <span className="text-[14px] font-semibold">이메일 계정 연동</span>
            </button>

            {/* Naver Login */}
            <button
              onClick={() => handleLogin('naver')}
              className="flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-[#03C75A]/25 border border-[#03C75A]/40 text-[#03C75A] hover:bg-[#03C75A]/35 active:scale-[0.98] rounded-xl transition-all shadow-sm cursor-pointer"
            >
              <span className="font-extrabold text-base tracking-tighter">N</span>
              <span className="text-[14px] font-semibold">네이버 계정 연동</span>
            </button>

            {/* Kakao Login */}
            <button
              onClick={() => handleLogin('kakao')}
              className="flex items-center justify-center gap-3 w-full py-3.5 px-6 bg-[#FEE500]/20 border border-[#FEE500]/35 text-[#FEE500] hover:bg-[#FEE500]/30 active:scale-[0.98] rounded-xl transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[#FEE500] text-[18px] font-variation-settings-fill-1">chat_bubble</span>
              <span className="text-[14px] font-semibold">카카오 계정 연동</span>
            </button>

          </div>
        </section>

        {/* Sync Info */}
        <section className="mt-4 flex flex-col items-center justify-center text-center py-6">
          <div className="w-14 h-14 bg-[var(--accent-primary)]/10 rounded-full flex items-center justify-center mb-4 text-[var(--accent-primary)] border border-[var(--accent-primary)]/15">
            <span className="material-symbols-outlined text-2xl font-variation-settings-fill-0">devices</span>
          </div>
          <p className="text-[15px] text-[var(--text-primary)] font-bold">모든 기기(PC, iPad, Web)와 실시간 연동 중</p>
          <p className="text-[12px] text-[var(--text-secondary)] mt-2 max-w-xs leading-relaxed">
            데이터가 안전하게 클라우드에 동기화되고 있습니다. 어디서든 이어서 학습하세요.
          </p>
        </section>
      </main>

      {/* Allowed Apps Filter Modal */}
      {appSelectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 transition-all duration-300">
          <div className="w-full max-w-[320px] glass-panel p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-[var(--text-primary)] text-sm">알림 허용 앱 선택</span>
              <button
                onClick={() => setAppSelectModal(false)}
                className="text-[var(--text-disabled)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            
            <p className="text-[11px] text-[var(--text-secondary)] mb-4 leading-relaxed">
              집중 모드 활성화 중에도 긴급 수신이 필요한 필수 연락/메신저 앱만 알림을 허용할 수 있습니다.
            </p>

            <div className="flex flex-col gap-2.5 mb-6">
              {allowedApps.map((app) => (
                <div key={app.id} className="flex items-center justify-between py-1.5 px-2 border-b border-white/5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <span>{app.icon}</span>
                    <span>{app.name}</span>
                  </div>
                  
                  <button
                    onClick={() => {
                      setAllowedApps(
                        allowedApps.map((a) =>
                          a.id === app.id ? { ...a, allowed: !a.allowed } : a
                        )
                      );
                    }}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition-all ${
                      app.allowed ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-slate-900 font-bold' : 'border-white/20 hover:border-white/40'
                    }`}
                  >
                    {app.allowed && <Check size={12} className="stroke-[3]" />}
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setAppSelectModal(false);
                alert('🎉 알림 허용 앱 설정을 저장했습니다.');
              }}
              className="w-full py-2.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/90 text-slate-900 text-xs font-extrabold cursor-pointer transition-all shadow-md shadow-[var(--accent-primary)]/20"
            >
              변경 저장 완료
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
