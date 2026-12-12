import React from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { STUDIO_3D_ASSETS } from '../data/media';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const detectMobilePlatform = () => {
  if (typeof window === 'undefined') {
    return { isIOS: false, isAndroid: false, isMobile: false, isStandalone: false };
  }
  const ua = window.navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid || window.innerWidth < 768;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);

  return { isIOS, isAndroid, isMobile, isStandalone };
};

interface InstallAppModalProps {
  isOpen: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  onClose: () => void;
  onTriggerNativeInstall: () => Promise<void>;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  deferredPrompt,
  isStandalone,
  onClose,
  onTriggerNativeInstall,
}) => {
  const { isIOS, isAndroid } = detectMobilePlatform();
  const [activeGuide, setActiveGuide] = React.useState<'ios' | 'android'>(
    isIOS ? 'ios' : 'android'
  );

  React.useEffect(() => {
    if (isIOS) setActiveGuide('ios');
    else if (isAndroid) setActiveGuide('android');
  }, [isIOS, isAndroid, isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-t-[30px] border border-slate-200/80 bg-white pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[30px] sm:pb-6 dark:border-white/15 dark:bg-[#0D131A]">
        {/* Header */}
        <div className="relative bg-[#080C11] px-6 pb-5 pt-6 text-white">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Close install guide"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <img
              src={STUDIO_3D_ASSETS.coachOrb}
              alt="NutriPulse App Icon"
              className="h-14 w-14 rounded-[18px] object-cover ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/25"
            />
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                <Smartphone className="h-3 w-3" /> Native Home Screen App
              </span>
              <h2 className="font-display text-xl font-extrabold">Install NutriPulse</h2>
              <p className="text-xs text-slate-300">
                Full-screen experience · Works offline · Instant launch
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {isStandalone ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-4 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <div className="text-xs leading-relaxed">
                <p className="font-extrabold">Already Installed!</p>
                <p>You are running NutriPulse in native full-screen Home Screen mode.</p>
              </div>
            </div>
          ) : (
            <>
              {/* One-Tap Native Install Button (Android Chrome / Edge / Desktop) */}
              {deferredPrompt && (
                <button
                  type="button"
                  onClick={onTriggerNativeInstall}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:brightness-110 active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" />
                  Install Directly to Home Screen
                </button>
              )}

              {/* Platform Switcher Tabs */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setActiveGuide('ios')}
                  className={`rounded-xl py-2 text-xs font-extrabold transition ${
                    activeGuide === 'ios'
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  iPhone / iPad (iOS)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGuide('android')}
                  className={`rounded-xl py-2 text-xs font-extrabold transition ${
                    activeGuide === 'android'
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Android (Chrome / Edge)
                </button>
              </div>

              {activeGuide === 'ios' ? (
                <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
                      <Share className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold">1. Open in Safari & tap Share</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Tap the square Share icon with the upward arrow at the bottom bar of Safari.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <PlusSquare className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold">2. Tap "Add to Home Screen"</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Scroll down the share sheet and choose <strong>Add to Home Screen</strong>.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold">3. Tap "Add" at top right</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        NutriPulse appears with its 3D icon and runs full-screen without Safari toolbars.
                      </p>
                    </div>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <MoreVertical className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold">1. Open Browser Menu (⋮)</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        In Chrome, Edge, or Samsung Internet, tap the three-dot menu at the top right.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
                      <Download className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-bold">2. Tap "Install app" or "Add to Home screen"</p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Confirm installation — NutriPulse installs as a standalone app with quick shortcuts.
                      </p>
                    </div>
                  </li>
                </ol>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
