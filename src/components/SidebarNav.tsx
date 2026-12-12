import React from 'react';
import {
  Dumbbell,
  LayoutDashboard,
  MessageCircleHeart,
  Moon,
  Sparkles,
  Sun,
  UserCircle2,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab, UserProfile } from '../types';
import { getCountryByCode } from '../data/countries';

interface SidebarNavProps {
  activeTab: AppTab;
  profile: UserProfile;
  darkMode: boolean;
  autoNarrate: boolean;
  onSelectTab: (tab: AppTab) => void;
  onToggleDarkMode: () => void;
  onToggleAutoNarrate: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Daily Tracker', shortLabel: 'Today', icon: LayoutDashboard },
  { id: 'menu', label: 'Country Menu', shortLabel: 'Foods', icon: UtensilsCrossed },
  { id: 'coach', label: 'AI Diet Coach', shortLabel: 'Coach', icon: MessageCircleHeart },
  { id: 'gym', label: 'Gym Methods', shortLabel: 'Gym', icon: Dumbbell },
  { id: 'profile', label: 'Biometrics & Photos', shortLabel: 'Profile', icon: UserCircle2 },
];

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  profile,
  darkMode,
  autoNarrate,
  onSelectTab,
  onToggleDarkMode,
  onToggleAutoNarrate,
}) => {
  const country = getCountryByCode(profile.country);
  const goalBadge =
    profile.goal === 'gain'
      ? { label: 'Gain Weight', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' }
      : profile.goal === 'lose'
      ? { label: 'Lose Weight', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300' }
      : { label: 'Maintain Diet', color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300' };

  return (
    <>
      {/* Desktop Sidebar Rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-warm-200/90 bg-white/95 px-4 py-5 backdrop-blur-md lg:flex dark:border-white/10 dark:bg-warm-900/95">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-emerald-500 text-white shadow-md shadow-brand-700/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              NutriPulse
            </span>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Diet · Narrator · Gym
            </p>
          </div>
        </div>

        {/* User Mini Card */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className="mt-5 flex items-center gap-3 rounded-2xl border border-warm-200 bg-warm-50 p-3 text-left hover:border-brand-300 dark:border-white/10 dark:bg-warm-800 dark:hover:border-brand-500/50"
        >
          {profile.photoDataUrl ? (
            <img
              src={profile.photoDataUrl}
              alt={profile.name}
              className="h-11 w-11 rounded-xl object-cover ring-2 ring-brand-500/30"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 font-display text-base font-bold text-white">
              {(profile.name || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
              {profile.name || 'User'}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${goalBadge.color}`}>
                {goalBadge.label}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-300">
                {country.code} {profile.genotype !== 'unknown' ? `· ${profile.genotype}` : ''}
              </span>
            </div>
          </div>
        </button>

        {/* Nav Links */}
        <nav className="mt-6 flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-brand-700 text-white shadow-md shadow-brand-700/20'
                    : 'text-slate-600 hover:bg-warm-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'coach' && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-brand-100 text-brand-800 dark:bg-brand-900/60 dark:text-brand-300'
                    }`}
                  >
                    Live
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Toggles */}
        <div className="space-y-2 border-t border-warm-200 pt-4 dark:border-white/10">
          <button
            type="button"
            onClick={onToggleAutoNarrate}
            className="flex w-full items-center justify-between rounded-2xl border border-warm-200/80 bg-warm-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-warm-100 dark:border-white/10 dark:bg-warm-800 dark:text-slate-100 dark:hover:bg-white/10"
          >
            <span className="flex items-center gap-2">
              {autoNarrate ? (
                <Volume2 className="h-4 w-4 text-brand-500" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
              Voice Auto-Narrate
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                autoNarrate
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
              }`}
            >
              {autoNarrate ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex w-full items-center justify-between rounded-2xl border border-warm-200/80 bg-warm-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-warm-100 dark:border-white/10 dark:bg-warm-800 dark:text-slate-100 dark:hover:bg-white/10"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-500" />}
              {darkMode ? 'Light Canvas' : 'Dark Mode'}
            </span>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-300">
              {darkMode ? 'Dark' : 'Light'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-warm-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-warm-900/90">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-emerald-500 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold leading-tight text-slate-900 dark:text-white">
              NutriPulse
            </p>
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {country.flag} {goalBadge.label}
              {profile.genotype !== 'unknown' ? ` · ${profile.genotype}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleAutoNarrate}
            className={`rounded-xl p-2 ${
              autoNarrate
                ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300'
                : 'bg-warm-100 text-slate-500 dark:bg-white/10'
            }`}
            aria-label="Toggle voice auto-narrate"
          >
            {autoNarrate ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="rounded-xl bg-warm-100 p-2 text-slate-600 dark:bg-white/10 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-warm-200 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden dark:border-white/10 dark:bg-warm-900/95">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[10px] font-bold transition ${
                active
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
