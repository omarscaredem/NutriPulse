import React, { useEffect, useMemo, useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  AppState,
  AppTab,
  FoodItem,
  MealLogEntry,
  MealSlot,
  UserProfile,
  WorkoutLogEntry,
} from './types';
import { getAllFoods, getFoodsForCountry } from './data/foods';
import { STUDIO_3D_ASSETS } from './data/media';
import { calculateNutritionTargets, getTodayKey } from './utils/healthEngine';
import { createWelcomeCoachMessage, generateCoachReply } from './utils/coachEngine';
import { OnboardingWizard } from './components/OnboardingWizard';
import { TopSpatialNav } from './components/TopSpatialNav';
import { DashboardView } from './components/DashboardView';
import { FoodMenuView } from './components/FoodMenuView';
import { CoachChatView } from './components/CoachChatView';
import { GymMethodsView } from './components/GymMethodsView';
import { ProfileProgressView } from './components/ProfileProgressView';
import { FoodNarratorModal } from './components/FoodNarratorModal';
import { CustomFoodModal } from './components/CustomFoodModal';
import {
  BeforeInstallPromptEvent,
  detectMobilePlatform,
  InstallAppModal,
} from './components/InstallAppModal';

const STORAGE_KEY = 'nutripulse_diet_tracker_v2';
const INSTALL_DISMISSED_KEY = 'nutripulse_install_banner_dismissed';

const createDefaultProfile = (): UserProfile => ({
  name: '',
  entryMode: 'both',
  bodyFrame: 'average',
  weightKg: 72,
  heightCm: 172,
  age: 26,
  sex: 'male',
  activityLevel: 'moderate',
  genotype: 'AA',
  bloodGroup: 'O+',
  country: 'GH',
  allergies: [],
  dietaryPreferences: [],
  healthConditions: [],
  sleepHours: 7.5,
  goal: 'maintain',
  favoriteFoodIds: [],
  onboardingComplete: false,
  createdAt: new Date().toISOString(),
});

const createDefaultState = (): AppState => ({
  profile: createDefaultProfile(),
  customFoods: [],
  mealLogs: [],
  waterByDate: {},
  weightLogs: [],
  progressPhotos: [],
  workoutLogs: [],
  coachMessages: [],
  darkMode: true,
  autoNarrate: false,
  swappedPlanByDate: {},
});

const loadSavedState = (): AppState => {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AppState>;
      return {
        ...createDefaultState(),
        ...parsed,
        profile: {
          ...createDefaultProfile(),
          ...(parsed.profile || {}),
        },
      };
    }
    const rawV1 = localStorage.getItem('nutripulse_diet_tracker_v1');
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<AppState>;
      return {
        ...createDefaultState(),
        ...parsed,
        darkMode: true,
        coachMessages: [],
        profile: {
          ...createDefaultProfile(),
          ...(parsed.profile || {}),
        },
      };
    }
    return createDefaultState();
  } catch {
    return createDefaultState();
  }
};

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadSavedState());
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [inspectingFood, setInspectingFood] = useState<{ food: FoodItem; autoSpeak: boolean } | null>(
    null
  );
  const [customFoodModal, setCustomFoodModal] = useState<{ open: boolean; initialQuery: string }>({
    open: false,
    initialQuery: '',
  });

  // PWA Add-to-Home-Screen state (iOS & Android)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(
    () => detectMobilePlatform().isStandalone
  );
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const todayKey = getTodayKey();

  // Handle Android/Desktop beforeinstallprompt + PWA home-screen shortcuts
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setInstallModalOpen(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    // Support Home Screen App Shortcuts (/?tab=coach, /?tab=gym, /?action=snap)
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as AppTab | null;
    if (tabParam && ['dashboard', 'menu', 'coach', 'gym', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (params.get('action') === 'snap') {
      setCustomFoodModal({ open: true, initialQuery: '' });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota overflow gracefully
    }
  }, [state]);

  // Sync Dark/Light mode + iOS/Android status-bar theme-color
  useEffect(() => {
    if (state.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const themeColor = state.darkMode ? '#070a0f' : '#f2f6f3';
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute('content', themeColor);
    });
  }, [state.darkMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const handleTriggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setIsStandalone(true);
      setInstallModalOpen(false);
    }
    setDeferredPrompt(null);
  };

  const handleOpenInstall = () => {
    setInstallModalOpen(true);
  };

  const handleDismissMobileBanner = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const targets = useMemo(() => calculateNutritionTargets(state.profile), [state.profile]);
  const allFoods = useMemo(() => getAllFoods(state.customFoods), [state.customFoods]);
  const countryFoods = useMemo(
    () => getFoodsForCountry(state.profile.country, state.customFoods),
    [state.profile.country, state.customFoods]
  );

  const todayLogs = useMemo(
    () => state.mealLogs.filter((m) => m.dateKey === todayKey),
    [state.mealLogs, todayKey]
  );

  const todayWaterMl = state.waterByDate[todayKey] || 0;

  const todayWorkouts = useMemo(
    () => state.workoutLogs.filter((w) => w.dateKey === todayKey),
    [state.workoutLogs, todayKey]
  );

  const todaySwaps = state.swappedPlanByDate[todayKey] || {};

  useEffect(() => {
    if (state.profile.onboardingComplete && state.coachMessages.length === 0) {
      const welcome = createWelcomeCoachMessage(state.profile, targets, countryFoods);
      setState((prev) => ({
        ...prev,
        coachMessages: [welcome],
      }));
    }
  }, [state.profile.onboardingComplete, state.coachMessages.length]);

  const handleCompleteOnboarding = (completedProfile: UserProfile) => {
    const newTargets = calculateNutritionTargets(completedProfile);
    const nextCountryFoods = getFoodsForCountry(completedProfile.country, state.customFoods);
    const welcome = createWelcomeCoachMessage(completedProfile, newTargets, nextCountryFoods);

    setState((prev) => {
      const hasInitialWeight = prev.weightLogs.length > 0;
      const hasInitialPhoto = prev.progressPhotos.length > 0;

      return {
        ...prev,
        profile: completedProfile,
        weightLogs: hasInitialWeight
          ? prev.weightLogs
          : [
              {
                id: `wt-${Date.now()}`,
                dateKey: todayKey,
                weightKg: completedProfile.weightKg,
                note: 'Day 1 Baseline',
              },
            ],
        progressPhotos:
          completedProfile.photoDataUrl && !hasInitialPhoto
            ? [
                {
                  id: `ph-${Date.now()}`,
                  dateKey: todayKey,
                  photoDataUrl: completedProfile.photoDataUrl,
                  weightKg: completedProfile.weightKg,
                  caption: 'Day 1 Starting Picture',
                },
              ]
            : prev.progressPhotos,
        coachMessages: [welcome],
      };
    });
    setActiveTab('dashboard');
  };

  const handleAddCustomFood = (food: FoodItem) => {
    setState((prev) => ({
      ...prev,
      customFoods: [food, ...prev.customFoods],
      profile: {
        ...prev.profile,
        favoriteFoodIds: prev.profile.favoriteFoodIds.includes(food.id)
          ? prev.profile.favoriteFoodIds
          : [...prev.profile.favoriteFoodIds, food.id],
      },
    }));
  };

  const handleToggleFavorite = (foodId: string) => {
    setState((prev) => {
      const exists = prev.profile.favoriteFoodIds.includes(foodId);
      return {
        ...prev,
        profile: {
          ...prev.profile,
          favoriteFoodIds: exists
            ? prev.profile.favoriteFoodIds.filter((id) => id !== foodId)
            : [...prev.profile.favoriteFoodIds, foodId],
        },
      };
    });
  };

  const handleLogMeal = (food: FoodItem, slot: MealSlot, servings = 1) => {
    const entry: MealLogEntry = {
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      foodId: food.id,
      foodName: food.name,
      mealSlot: slot,
      servings,
      calories: Math.round(food.calories * servings),
      protein: Math.round(food.protein * servings),
      carbs: Math.round(food.carbs * servings),
      fat: Math.round(food.fat * servings),
      fiber: Math.round(food.fiber * servings),
      imageUrl: food.imageUrl,
      emoji: food.emoji,
      loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateKey: todayKey,
    };

    setState((prev) => ({
      ...prev,
      mealLogs: [entry, ...prev.mealLogs],
    }));
  };

  const handleDeleteMealLog = (logId: string) => {
    setState((prev) => ({
      ...prev,
      mealLogs: prev.mealLogs.filter((m) => m.id !== logId),
    }));
  };

  const handleAdjustWater = (deltaMl: number) => {
    setState((prev) => ({
      ...prev,
      waterByDate: {
        ...prev.waterByDate,
        [todayKey]: Math.max(0, (prev.waterByDate[todayKey] || 0) + deltaMl),
      },
    }));
  };

  const handleSwapMealSlot = (slot: MealSlot, nextFoodId: string) => {
    setState((prev) => ({
      ...prev,
      swappedPlanByDate: {
        ...prev.swappedPlanByDate,
        [todayKey]: {
          ...(prev.swappedPlanByDate[todayKey] || {}),
          [slot]: nextFoodId,
        },
      },
    }));
  };

  const handleLogWeight = (weightKg: number) => {
    setState((prev) => {
      const existingToday = prev.weightLogs.findIndex((w) => w.dateKey === todayKey);
      const updatedLogs = [...prev.weightLogs];
      if (existingToday >= 0) {
        updatedLogs[existingToday] = { ...updatedLogs[existingToday], weightKg };
      } else {
        updatedLogs.push({ id: `wt-${Date.now()}`, dateKey: todayKey, weightKg });
      }
      return {
        ...prev,
        profile: { ...prev.profile, weightKg },
        weightLogs: updatedLogs,
      };
    });
  };

  const handleLogWorkout = (entry: Omit<WorkoutLogEntry, 'id' | 'dateKey' | 'loggedAt'>) => {
    const full: WorkoutLogEntry = {
      ...entry,
      id: `wk-${Date.now()}`,
      dateKey: todayKey,
      loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState((prev) => ({
      ...prev,
      workoutLogs: [full, ...prev.workoutLogs],
    }));
  };

  const handleSendCoachMessage = (text: string, attachedImageUrl?: string) => {
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user' as const,
      text,
      imageUrl: attachedImageUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const reply = generateCoachReply({
      userText: text,
      attachedImageUrl,
      profile: state.profile,
      targets,
      allFoods,
      countryFoods,
      todayLogs,
      todayWaterMl,
    });

    setState((prev) => {
      let nextCustomFoods = prev.customFoods;
      let nextMealLogs = prev.mealLogs;
      let nextWaterByDate = prev.waterByDate;

      if (reply.newCustomFood) {
        nextCustomFoods = [reply.newCustomFood, ...prev.customFoods];
      }

      if (reply.logMeal) {
        const f = reply.logMeal.food;
        const entry: MealLogEntry = {
          id: `meal-${Date.now()}`,
          foodId: f.id,
          foodName: f.name,
          mealSlot: reply.logMeal.slot,
          servings: 1,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
          fiber: f.fiber,
          imageUrl: f.imageUrl,
          emoji: f.emoji,
          loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          dateKey: todayKey,
        };
        nextMealLogs = [entry, ...prev.mealLogs];
      }

      if (reply.logWaterMl) {
        nextWaterByDate = {
          ...prev.waterByDate,
          [todayKey]: (prev.waterByDate[todayKey] || 0) + reply.logWaterMl,
        };
      }

      return {
        ...prev,
        customFoods: nextCustomFoods,
        mealLogs: nextMealLogs,
        waterByDate: nextWaterByDate,
        coachMessages: [...prev.coachMessages, userMsg, reply.message],
      };
    });
  };

  const handleQuickCoachPrompt = (text: string) => {
    handleSendCoachMessage(text);
    setActiveTab('coach');
  };

  const handleResetChat = () => {
    const welcome = createWelcomeCoachMessage(state.profile, targets, countryFoods);
    setState((prev) => ({ ...prev, coachMessages: [welcome] }));
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setState((prev) => {
      const countryChanged = prev.profile.country !== nextProfile.country;
      const goalChanged = prev.profile.goal !== nextProfile.goal;
      const updatedSwaps = countryChanged ? {} : prev.swappedPlanByDate;

      const updated: AppState = {
        ...prev,
        profile: nextProfile,
        swappedPlanByDate: updatedSwaps,
      };

      if (countryChanged || goalChanged) {
        const nextTargets = calculateNutritionTargets(nextProfile);
        const nextFoods = getFoodsForCountry(nextProfile.country, prev.customFoods);
        updated.coachMessages = [
          ...prev.coachMessages,
          createWelcomeCoachMessage(nextProfile, nextTargets, nextFoods),
        ];
      }

      return updated;
    });
  };

  const handleAddProgressPhoto = (photoDataUrl: string, caption: string) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: [
        {
          id: `ph-${Date.now()}`,
          dateKey: todayKey,
          photoDataUrl,
          weightKg: prev.profile.weightKg,
          caption,
        },
        ...prev.progressPhotos,
      ],
    }));
  };

  const handleDeleteProgressPhoto = (id: string) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: prev.progressPhotos.filter((p) => p.id !== id),
    }));
  };

  if (!state.profile.onboardingComplete) {
    return (
      <>
        <OnboardingWizard
          initialProfile={state.profile}
          customFoods={state.customFoods}
          onAddCustomFood={handleAddCustomFood}
          onComplete={handleCompleteOnboarding}
        />
        <InstallAppModal
          isOpen={installModalOpen}
          deferredPrompt={deferredPrompt}
          isStandalone={isStandalone}
          onClose={() => setInstallModalOpen(false)}
          onTriggerNativeInstall={handleTriggerNativeInstall}
        />
      </>
    );
  }

  return (
    <div className="ambient-canvas min-h-[100dvh] text-slate-900 dark:text-slate-100">
      <TopSpatialNav
        activeTab={activeTab}
        profile={state.profile}
        darkMode={state.darkMode}
        autoNarrate={state.autoNarrate}
        showInstallButton={!isStandalone}
        onSelectTab={setActiveTab}
        onToggleDarkMode={() => setState((p) => ({ ...p, darkMode: !p.darkMode }))}
        onToggleAutoNarrate={() => setState((p) => ({ ...p, autoNarrate: !p.autoNarrate }))}
        onQuickSnapFood={() => setCustomFoodModal({ open: true, initialQuery: '' })}
        onOpenInstall={handleOpenInstall}
      />

      {/* Mobile Add-to-Home-Screen Smart Banner (shown cleanly on mobile when not yet installed) */}
      {!isStandalone && !bannerDismissed && activeTab === 'dashboard' && (
        <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 lg:hidden">
          <div className="bento-glass flex items-center justify-between gap-3 rounded-2xl border-emerald-500/30 px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={STUDIO_3D_ASSETS.coachOrb}
                alt="NutriPulse App"
                className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-emerald-400/40"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                  Add NutriPulse to Home Screen
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  Full-screen app experience on iOS & Android
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={deferredPrompt ? handleTriggerNativeInstall : handleOpenInstall}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-extrabold text-slate-950"
              >
                <Download className="h-3 w-3" /> Add
              </button>
              <button
                type="button"
                onClick={handleDismissMobileBanner}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10"
                aria-label="Dismiss install banner"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spacious Centered Spatial Container */}
      <main className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6 lg:px-8 lg:py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={state.profile}
            targets={targets}
            countryFoods={countryFoods}
            allFoods={allFoods}
            todayLogs={todayLogs}
            todayWaterMl={todayWaterMl}
            todayWorkouts={todayWorkouts}
            weightLogs={state.weightLogs}
            todaySwaps={todaySwaps}
            onLogMeal={handleLogMeal}
            onDeleteMealLog={handleDeleteMealLog}
            onAdjustWater={handleAdjustWater}
            onSwapMealSlot={handleSwapMealSlot}
            onInspectFood={(food, autoSpeak) => setInspectingFood({ food, autoSpeak })}
            onOpenCustomFood={() => setCustomFoodModal({ open: true, initialQuery: '' })}
            onLogWeight={handleLogWeight}
            onQuickCoachPrompt={handleQuickCoachPrompt}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'menu' && (
          <FoodMenuView
            profile={state.profile}
            customFoods={state.customFoods}
            onToggleFavorite={handleToggleFavorite}
            onInspectFood={(food, autoSpeak) => setInspectingFood({ food, autoSpeak })}
            onQuickLogFood={(food, slot) => handleLogMeal(food, slot, 1)}
            onOpenCustomFood={(q = '') => setCustomFoodModal({ open: true, initialQuery: q })}
          />
        )}

        {activeTab === 'coach' && (
          <CoachChatView
            profile={state.profile}
            targets={targets}
            allFoods={allFoods}
            messages={state.coachMessages}
            autoNarrate={state.autoNarrate}
            onToggleAutoNarrate={() => setState((p) => ({ ...p, autoNarrate: !p.autoNarrate }))}
            onSendMessage={handleSendCoachMessage}
            onResetChat={handleResetChat}
            onInspectFood={(food, autoSpeak) => setInspectingFood({ food, autoSpeak })}
            onLogFood={(food, slot) => handleLogMeal(food, slot, 1)}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'gym' && (
          <GymMethodsView
            profile={state.profile}
            countryFoods={countryFoods}
            todayWorkouts={todayWorkouts}
            onLogWorkout={handleLogWorkout}
            onInspectFood={(food, autoSpeak) => setInspectingFood({ food, autoSpeak })}
            onLogMeal={(food, slot) => handleLogMeal(food, slot, 1)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileProgressView
            profile={state.profile}
            targets={targets}
            weightLogs={state.weightLogs}
            progressPhotos={state.progressPhotos}
            onUpdateProfile={handleUpdateProfile}
            onAddProgressPhoto={handleAddProgressPhoto}
            onDeleteProgressPhoto={handleDeleteProgressPhoto}
            onRestartOnboarding={() =>
              setState((p) => ({
                ...p,
                profile: { ...p.profile, onboardingComplete: false },
              }))
            }
            onResetAllData={() => {
              localStorage.removeItem(STORAGE_KEY);
              localStorage.removeItem('nutripulse_diet_tracker_v1');
              setState(createDefaultState());
            }}
          />
        )}
      </main>

      {/* Global Food Narrator Modal */}
      <FoodNarratorModal
        food={inspectingFood?.food || null}
        profile={state.profile}
        targets={targets}
        autoSpeakOnOpen={Boolean(inspectingFood?.autoSpeak || state.autoNarrate)}
        isFavorite={Boolean(
          inspectingFood && state.profile.favoriteFoodIds.includes(inspectingFood.food.id)
        )}
        onClose={() => setInspectingFood(null)}
        onToggleFavorite={handleToggleFavorite}
        onLogFood={(food, slot, servings) => handleLogMeal(food, slot, servings)}
      />

      {/* Global Custom Food + Photo Upload Modal */}
      <CustomFoodModal
        isOpen={customFoodModal.open}
        initialQuery={customFoodModal.initialQuery}
        profile={state.profile}
        onClose={() => setCustomFoodModal({ open: false, initialQuery: '' })}
        onFoodCreated={(newFood, openNarrator) => {
          handleAddCustomFood(newFood);
          if (openNarrator) {
            setInspectingFood({ food: newFood, autoSpeak: true });
          }
        }}
      />

      {/* Global iOS & Android Add-to-Home-Screen Install Modal */}
      <InstallAppModal
        isOpen={installModalOpen}
        deferredPrompt={deferredPrompt}
        isStandalone={isStandalone}
        onClose={() => setInstallModalOpen(false)}
        onTriggerNativeInstall={handleTriggerNativeInstall}
      />
    </div>
  );
};

export default App;
