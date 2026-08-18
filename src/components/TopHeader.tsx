import React from 'react';
import { AppRole, ScreenId } from '../types';

interface TopHeaderProps {
  currentScreen: ScreenId;
  currentRole: AppRole;
  onNavigate: (screen: ScreenId) => void;
  onRoleChange: (role: AppRole) => void;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  onLogout?: () => void;
  onEmergencyCall?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  currentScreen,
  currentRole,
  onNavigate,
  onRoleChange,
  title,
  showBack = false,
  onBack,
  onLogout,
  onEmergencyCall,
}) => {
  // Screens where top header is suppressed or replaced with specialized emergency banner
  if (currentScreen === 'golden_hour') {
    return null;
  }

  const isCitizen = currentRole === 'citizen';

  return (
    <header className="fixed top-0 w-full z-40 flex justify-between items-center px-4 md:px-10 h-14 bg-[#fbf8fc] border-b border-[#c5c6cf] shadow-xs">
      <div className="flex items-center gap-2">
        {showBack && onBack && (
          <button
            onClick={onBack}
            className="flex items-center justify-center p-1.5 -ml-2 rounded-full hover:bg-[#e9e7eb] text-[#031636] transition-colors"
            title="Go back"
          >
            <span className="material-symbols-outlined text-2xl">arrow_back</span>
          </button>
        )}
        <div
          onClick={() => onNavigate(isCitizen ? 'citizen_home' : 'responder_home')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="material-symbols-outlined text-[#031636] text-2xl icon-fill">
            security
          </span>
          <span className="text-xl font-bold tracking-tight text-[#031636]">
            {title || 'SAFESTEP'}
          </span>
        </div>
      </div>

      {/* Desktop Navigation Links */}
      <nav className="hidden md:flex items-center gap-4">
        {isCitizen ? (
          <>
            <button
              onClick={() => onNavigate('citizen_home')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentScreen === 'citizen_home'
                  ? 'text-[#031636] bg-[#d8e2ff]'
                  : 'text-[#44474e] hover:bg-[#e9e7eb]'
              }`}
            >
              Emergency Home
            </button>
            <button
              onClick={() => onNavigate('alert_sent')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentScreen === 'alert_sent' || currentScreen === 'live_tracking'
                  ? 'text-[#031636] bg-[#d8e2ff]'
                  : 'text-[#44474e] hover:bg-[#e9e7eb]'
              }`}
            >
              Incident Status
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onNavigate('responder_home')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentScreen === 'responder_home'
                  ? 'text-[#031636] bg-[#d8e2ff]'
                  : 'text-[#44474e] hover:bg-[#e9e7eb]'
              }`}
            >
              Responder Dashboard
            </button>
            <button
              onClick={() => onNavigate('responder_details')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentScreen === 'responder_details' || currentScreen === 'live_tracking'
                  ? 'text-[#031636] bg-[#d8e2ff]'
                  : 'text-[#44474e] hover:bg-[#e9e7eb]'
              }`}
            >
              Active Callout
            </button>
            <button
              onClick={() => onNavigate('responder_profile')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                currentScreen === 'responder_profile'
                  ? 'text-[#031636] bg-[#d8e2ff]'
                  : 'text-[#44474e] hover:bg-[#e9e7eb]'
              }`}
            >
              My Unit & Badges
            </button>
          </>
        )}
      </nav>

      {/* Role Indicator & Mode Switcher */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            const nextRole = isCitizen ? 'responder' : 'citizen';
            onRoleChange(nextRole);
          }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1a2b4c] text-white hover:bg-[#031636] transition-all shadow-xs cursor-pointer"
          title="Click to toggle between Citizen & Responder view"
        >
          <span className="material-symbols-outlined text-sm">
            {isCitizen ? 'person' : 'medical_services'}
          </span>
          <span className="hidden sm:inline">Role:</span>
          <span className="font-bold uppercase">{currentRole}</span>
          <span className="material-symbols-outlined text-xs">sync_alt</span>
        </button>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#efedf0] text-[#44474e] hover:bg-[#e4e2e5] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span className="hidden sm:inline">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};
