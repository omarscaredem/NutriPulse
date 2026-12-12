import React from 'react';
import {
  Camera,
  Download,
  Dumbbell,
  LayoutGrid,
  MessageSquareHeart,
  Moon,
  Sun,
  UserRound,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab, UserProfile } from '../types';
import { STUDIO_3D_ASSETS } from '../data/media';
import { CountryFlag } from './CountryFlag';

interface TopSpatialNavProps {
  activeTab: AppTab;
  profile: UserProfile;
  darkMode: boolean;
  autoNarrate: boolean;
  showInstallButton: boolean;
  onSelectTab: (tab: AppTab) => void;
  onToggleDarkMode: () => void;
  onToggleAutoNarrate: () => void;
  onQuickSnapFood: () => void;
  onOpenInstall: () => void;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Overview', shortLabel: 'Home', icon: LayoutGrid },
  { id: 'menu', label: 'Country Menu', shortLabel: 'Menu', icon: UtensilsCrossed },
  { id: 'coach', label: 'AI Coach', shortLabel: 'Coach', icon: MessageSquareHeart },
  { id: 'gym', label: 'Gym Studio', shortLabel: 'Gym', icon: Dumbbell },
  { id: 'profile', label: 'Biometrics', shortLabel: 'Profile', icon: UserRound },
];

export const TopSpatialNav: React.FC<TopSpatialNavProps> = ({
  activeTab,
  profile,
  darkMode,
  autoNarrate,
  showInstallButton,
  onSelectTab,
  onToggleDarkMode,
  onToggleAutoNarrate,
  onQuickSnapFood,
  onOpenInstall,
}) => {
  const goalLabel =
    profile.goal === 'gain' ? 'Lean Gain' : profile.goal === 'lose' ? 'Fat Loss' : 'Balance';

  return (
    <>
      {/* Floating Spatial Top Navigation Bar (Respects iOS Notch / Dynamic Island Safe Area) */}
      <header className="sticky top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 lg:px-8">
        <div className="dock-glass mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full px-2.5 py-2 sm:gap-3 sm:px-4">
          {/* Brand Emblem with 3D Orb */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="group flex items-center gap-2 pl-0.5 text-left sm:gap-2.5 sm:pl-1"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/25 transition group-hover:scale-105">
              <img
                src={STUDIO_3D_ASSETS.coachOrb}
                alt="NutriPulse 3D"
                className="h-full w-full scale-125 object-cover"
              />
            </div>
            <div>
              <span className="block font-display text-sm font-extrabold leading-none tracking-tight text-slate-900 sm:text-base dark:text-white">
                NutriPulse
              </span>
              <span className="hidden text-[10px] font-semibold tracking-wide text-emerald-600 sm:block dark:text-emerald-400">
                Spatial Health OS
              </span>
            </div>
          </button>

          {/* Center Spatial Pill Navigation (Desktop) */}
          <nav className="hidden items-center gap-1 rounded-full bg-slate-100/90 p-1 lg:flex dark:bg-white/[0.05]">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-md dark:bg-gradient-to-r dark:from-emerald-500 dark:to-teal-400 dark:text-slate-950 dark:shadow-emerald-500/30'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                  {item.id === 'coach' && !active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Install App + Snap Food + Voice + Theme + Avatar */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {showInstallButton && (
              <button
                type="button"
                onClick={onOpenInstall}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/25 active:scale-95 dark:text-emerald-300"
                title="Add NutriPulse to Home Screen (iOS & Android)"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            <button
              type="button"
              onClick={onQuickSnapFood}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 active:scale-95 sm:px-3.5"
              title="Insert food photo for instant AI ingredient narration"
            >
              <Camera className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden md:inline">Snap Food</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoNarrate}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                autoNarrate
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'border-slate-200 bg-white/80 text-slate-500 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 dark:hover:text-white'
              }`}
              title={autoNarrate ? 'Auto Voice Narration: ON' : 'Auto Voice Narration: OFF'}
              aria-label="Toggle Auto Voice Narration"
            >
              {autoNarrate ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-600 transition hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-amber-300 dark:hover:bg-white/15"
              title={darkMode ? 'Switch to Pearl Light Mode' : 'Switch to Biophilic Obsidian Dark Mode'}
              aria-label="Toggle color mode"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* User Profile Pill */}
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 p-1 transition hover:border-emerald-400/60 xl:pr-3 dark:border-white/10 dark:bg-white/[0.07]"
              aria-label="Open Biometrics Profile"
            >
              {profile.photoDataUrl ? (
                <img
                  src={profile.photoDataUrl}
                  alt={profile.name}
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-emerald-400/50"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 font-display text-xs font-extrabold text-white">
                  {(profile.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden items-center gap-1.5 text-left xl:flex">
                <CountryFlag code={profile.country} className="h-3.5 w-5" />
                <span className="max-w-[80px] truncate text-xs font-bold text-slate-800 dark:text-white">
                  {profile.name || 'You'}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {goalLabel}
                </span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Spatial Bottom Pill Dock (Respects iOS Home Indicator Safe Area) */}
      <nav className="fixed inset-x-3 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-40 lg:hidden">
        <div className="dock-glass mx-auto flex max-w-md items-center justify-around rounded-full px-1.5 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-bold transition active:scale-95 ${
                  active
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
