import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Check,
  Dna,
  Dumbbell,
  Flame,
  Plus,
  RefreshCw,
  Scale,
  Send,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  AppTab,
  FoodItem,
  MealLogEntry,
  MealSlot,
  NutritionTargets,
  UserProfile,
  WeightLogEntry,
  WorkoutLogEntry,
} from '../types';
import { getCountryByCode } from '../data/countries';
import { getFoodPhoto, getGymPhoto, STUDIO_3D_ASSETS } from '../data/media';
import { GYM_METHODS } from '../data/gymMethods';
import {
  generateDailyMealPlan,
  GENOTYPE_GUIDANCE,
  getCurrentMealSlot,
} from '../utils/healthEngine';
import { TiltCard3D } from './TiltCard3D';
import { CalorieRing3D } from './CalorieRing3D';
import { HydrationVessel3D } from './HydrationVessel3D';
import { BioHelix3D } from './SpatialCanvas3D';
import { CountryFlag } from './CountryFlag';

interface DashboardViewProps {
  profile: UserProfile;
  targets: NutritionTargets;
  countryFoods: FoodItem[];
  allFoods: FoodItem[];
  todayLogs: MealLogEntry[];
  todayWaterMl: number;
  todayWorkouts: WorkoutLogEntry[];
  weightLogs: WeightLogEntry[];
  todaySwaps: Partial<Record<MealSlot, string>>;
  onLogMeal: (food: FoodItem, slot: MealSlot, servings?: number) => void;
  onDeleteMealLog: (logId: string) => void;
  onAdjustWater: (deltaMl: number) => void;
  onSwapMealSlot: (slot: MealSlot, nextFoodId: string) => void;
  onInspectFood: (food: FoodItem, autoSpeak: boolean) => void;
  onOpenCustomFood: () => void;
  onLogWeight: (weightKg: number) => void;
  onQuickCoachPrompt: (text: string) => void;
  onNavigate: (tab: AppTab) => void;
}

const SLOT_META: { id: MealSlot; label: string; timeHint: string }[] = [
  { id: 'breakfast', label: 'Breakfast', timeHint: '07:00 – 10:00' },
  { id: 'lunch', label: 'Lunch', timeHint: '12:30 – 14:30' },
  { id: 'snack', label: 'Power Snack', timeHint: '16:00 – 17:30' },
  { id: 'dinner', label: 'Dinner', timeHint: '18:30 – 20:30' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  targets,
  countryFoods,
  allFoods,
  todayLogs,
  todayWaterMl,
  todayWorkouts,
  weightLogs,
  todaySwaps,
  onLogMeal,
  onDeleteMealLog,
  onAdjustWater,
  onSwapMealSlot,
  onInspectFood,
  onOpenCustomFood,
  onLogWeight,
  onQuickCoachPrompt,
  onNavigate,
}) => {
  const [quickWeight, setQuickWeight] = useState(String(profile.weightKg));
  const [weightSaved, setWeightSaved] = useState(false);
  const [quickCommand, setQuickCommand] = useState('');

  const country = getCountryByCode(profile.country);
  const geno = GENOTYPE_GUIDANCE[profile.genotype];
  const currentSlot = getCurrentMealSlot();

  const dailyPlan = useMemo(
    () => generateDailyMealPlan(profile, countryFoods, todaySwaps),
    [profile, countryFoods, todaySwaps]
  );

  const recommendedGym = useMemo(
    () => GYM_METHODS.find((m) => m.bestFor.includes(profile.goal)) || GYM_METHODS[0],
    [profile.goal]
  );

  const consumed = useMemo(
    () =>
      todayLogs.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
          fiber: acc.fiber + m.fiber,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
      ),
    [todayLogs]
  );

  const burnedCal = useMemo(
    () => todayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0),
    [todayWorkouts]
  );

  const nextMeal = dailyPlan[currentSlot] || countryFoods[0];

  const handleSwap = (slot: MealSlot) => {
    const currentId = dailyPlan[slot]?.id;
    const candidates = countryFoods.filter((f) => f.mealTypes.includes(slot) && f.id !== currentId);
    const pool = candidates.length > 0 ? candidates : countryFoods.filter((f) => f.id !== currentId);
    if (pool.length > 0) {
      const next = pool[Math.floor(Math.random() * pool.length)];
      onSwapMealSlot(slot, next.id);
    }
  };

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(quickWeight);
    if (!isNaN(val) && val >= 30 && val <= 250) {
      onLogWeight(val);
      setWeightSaved(true);
      setTimeout(() => setWeightSaved(false), 1800);
    }
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCommand.trim()) return;
    onQuickCoachPrompt(quickCommand.trim());
    setQuickCommand('');
  };

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  const goalDisplay =
    profile.goal === 'gain'
      ? 'Lean Mass Gain'
      : profile.goal === 'lose'
      ? 'Precision Fat Loss'
      : 'Optimal Balance';

  return (
    <div className="space-y-6 pb-44 lg:pb-32 animate-fade-up">
      {/* TOP CONTEXT STRIP */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-bold text-slate-700 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              <CountryFlag code={profile.country} className="h-3.5 w-5" />
              {country.name} Culinary Profile
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3 w-3" /> {goalDisplay}
            </span>
            {profile.genotype !== 'unknown' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2.5 py-1 text-xs font-bold text-cyan-700 dark:text-cyan-300">
                <Dna className="h-3 w-3" /> {profile.genotype}
              </span>
            )}
            {profile.bloodGroup !== 'unknown' && (
              <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                Blood {profile.bloodGroup}
              </span>
            )}
          </div>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {greeting}, {profile.name || 'Athlete'}
          </h1>
        </div>

        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {targets.weeklyPaceLabel}
        </p>
      </div>

      {/* ==================== BENTO ROW 1: 3D ENERGY CORE + REAL-PHOTO MEAL SPOTLIGHT ==================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 7-COL: 3D SPATIAL CALORIE & MACRO CORE */}
        <TiltCard3D intensity={5} className="bento-glass overflow-hidden p-6 lg:col-span-7">
          <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Metabolic Energy Core
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Daily Calorie & Macro Telemetry
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1 text-[11px] font-bold tabular-nums text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
                BMI {targets.bmi} · {targets.bmiCategory}
              </span>
              {burnedCal > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  <Flame className="h-3 w-3" /> +{burnedCal} burned
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-7 sm:flex-row">
            <CalorieRing3D
              eaten={consumed.calories}
              target={targets.dailyCalories}
              burned={burnedCal}
            />

            <div className="grid w-full flex-1 grid-cols-2 gap-3">
              {[
                {
                  label: 'Protein',
                  val: consumed.protein,
                  max: targets.proteinGrams,
                  grad: 'from-emerald-400 to-teal-500',
                  accent: 'text-emerald-600 dark:text-emerald-400',
                  sub: 'Muscle repair',
                },
                {
                  label: 'Carbs',
                  val: consumed.carbs,
                  max: targets.carbsGrams,
                  grad: 'from-amber-400 to-orange-500',
                  accent: 'text-amber-600 dark:text-amber-400',
                  sub: 'Clean energy',
                },
                {
                  label: 'Healthy Fats',
                  val: consumed.fat,
                  max: targets.fatGrams,
                  grad: 'from-sky-400 to-cyan-500',
                  accent: 'text-sky-600 dark:text-sky-400',
                  sub: 'Hormone balance',
                },
                {
                  label: 'Fiber',
                  val: consumed.fiber,
                  max: targets.fiberGrams,
                  grad: 'from-fuchsia-400 to-purple-500',
                  accent: 'text-purple-600 dark:text-purple-400',
                  sub: 'Satiety & gut',
                },
              ].map((m) => {
                const pct = Math.min(100, Math.round((m.val / Math.max(1, m.max)) * 100));
                return (
                  <div
                    key={m.label}
                    className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-white/[0.03]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {m.label}
                      </span>
                      <span className={`text-[11px] font-extrabold tabular-nums ${m.accent}`}>
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-1 font-display text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {m.val}g
                      <span className="ml-1 text-xs font-medium text-slate-400">/ {m.max}g</span>
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${m.grad} transition-all duration-700`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[10px] text-slate-400">{m.sub}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </TiltCard3D>

        {/* 5-COL: FULL-BLEED REAL FOOD PHOTOGRAPHY — DIRECTED MEAL RIGHT NOW */}
        {nextMeal && (
          <TiltCard3D
            intensity={6}
            className="group relative min-h-[330px] overflow-hidden rounded-[28px] border border-slate-200/70 shadow-spatial lg:col-span-5 dark:border-white/15"
          >
            <img
              src={getFoodPhoto(nextMeal)}
              alt={nextMeal.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05080C] via-[#05080C]/55 to-[#05080C]/20" />

            <div className="relative flex h-full flex-col justify-between p-5 text-white">
              {/* Top Glass Strip */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                  <Sparkles className="h-3 w-3" /> Eat For {currentSlot} Now
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[11px] font-bold tabular-nums backdrop-blur-md">
                    {nextMeal.calories} kcal · {nextMeal.protein}g P
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSwap(currentSlot)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition hover:bg-white/25"
                    title="Swap directed meal"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Bottom Culinary Spotlight & Instant Actions */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/90">
                  {nextMeal.servingSize}
                </p>
                <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight text-white">
                  {nextMeal.name}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-200/90">
                  {nextMeal.goalAdvice[profile.goal]}
                </p>

                <div className="mt-4 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => onInspectFood(nextMeal, true)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/25 py-2.5 text-xs font-extrabold text-white backdrop-blur-md transition hover:bg-emerald-500/40"
                  >
                    <Volume2 className="h-4 w-4 text-emerald-300" /> Voice Narrate
                  </button>
                  <button
                    type="button"
                    onClick={() => onLogMeal(nextMeal, currentSlot, 1)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-white py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-50 active:scale-95"
                  >
                    <Plus className="h-4 w-4" /> Eat & Log
                  </button>
                </div>
              </div>
            </div>
          </TiltCard3D>
        )}
      </div>

      {/* ==================== BENTO ROW 2: 3D LIQUID HYDRATION + 3D DNA HELIX + 3D AI COACH & GYM ==================== */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
        {/* 4-COL: 3D LIQUID HYDRATION VESSEL */}
        <TiltCard3D intensity={5} className="bento-glass p-5 xl:col-span-4">
          <HydrationVessel3D
            currentMl={todayWaterMl}
            targetLiters={targets.waterLiters}
            genotypeNote={
              geno.hydrationBoostLiters > 0
                ? `+${Math.round(geno.hydrationBoostLiters * 1000)}ml genotype ${profile.genotype} boost`
                : `Calibrated for ${country.name} climate`
            }
            onAdjust={onAdjustWater}
          />
        </TiltCard3D>

        {/* 4-COL: INTERACTIVE 3D DNA DOUBLE HELIX & BLOOD TELEMETRY */}
        <TiltCard3D
          intensity={5}
          onClick={() => onNavigate('profile')}
          className="bento-glass-hover cursor-pointer overflow-hidden p-5 xl:col-span-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                Biological Signature
              </span>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Genotype {profile.genotype !== 'unknown' ? profile.genotype : 'Wellness'} · Blood{' '}
                {profile.bloodGroup !== 'unknown' ? profile.bloodGroup : 'Guide'}
              </h3>
            </div>
            <ArrowUpRight className="h-4 w-4 text-slate-400" />
          </div>

          <BioHelix3D
            className="my-1.5 h-24 w-full rounded-2xl bg-slate-950/90 dark:bg-black/40"
            genotype={profile.genotype}
            bloodGroup={profile.bloodGroup}
          />

          <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
            {geno.nutritionTips[0]}
          </p>
        </TiltCard3D>

        {/* 4-COL: 3D AI COACH ORB + REAL-PHOTO GYM STUDIO SHORTCUT */}
        <div className="grid grid-cols-1 gap-4 xl:col-span-4">
          {/* 3D AI Coach Card */}
          <TiltCard3D
            intensity={5}
            onClick={() => onNavigate('coach')}
            className="bento-glass-hover flex cursor-pointer items-center gap-4 p-4"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-500/20">
              <img
                src={STUDIO_3D_ASSETS.coachOrb}
                alt="AI Diet Coach 3D"
                className="h-full w-full object-cover scale-125"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Live Nutrition Concierge
                </span>
              </div>
              <p className="mt-0.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                Communicate With Coach Anytime
              </p>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                Ask what to eat, log meals, or snap food photos
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
          </TiltCard3D>

          {/* Real-Photo Gym Studio Tile */}
          <TiltCard3D
            intensity={5}
            onClick={() => onNavigate('gym')}
            className="group relative cursor-pointer overflow-hidden rounded-[24px] border border-slate-200/70 p-4 text-white shadow-card dark:border-white/15"
          >
            <img
              src={getGymPhoto(recommendedGym)}
              alt={recommendedGym.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#060A0F]/92 via-[#060A0F]/75 to-[#060A0F]/35" />
            <div className="relative flex items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  <Dumbbell className="h-3 w-3" /> Today’s Gym Method
                </span>
                <p className="mt-0.5 font-display text-sm font-extrabold">{recommendedGym.name}</p>
                <p className="text-[11px] text-slate-300">
                  {todayWorkouts.length > 0
                    ? `${todayWorkouts.length} session completed · ${burnedCal} kcal`
                    : `${recommendedGym.sessionDurationMin} min · Guided Rest Timer`}
                </p>
              </div>
              <span className="rounded-full bg-amber-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950">
                Train →
              </span>
            </div>
          </TiltCard3D>
        </div>
      </div>

      {/* ==================== BENTO ROW 3: REAL-PHOTO DIRECTED DAILY MEAL TIMELINE ==================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Curated From Your {country.name} Favorites
            </p>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Today’s Directed Meal Plan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-emerald-500/50 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
          >
            Explore Full Country Menu <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {SLOT_META.map((slot) => {
            const food = dailyPlan[slot.id];
            if (!food) return null;
            const loggedInSlot = todayLogs.some((m) => m.mealSlot === slot.id);
            const isNow = currentSlot === slot.id;

            return (
              <TiltCard3D
                key={slot.id}
                intensity={6}
                className={`group overflow-hidden rounded-[26px] border bg-white shadow-soft dark:bg-[#0D131A] ${
                  isNow
                    ? 'border-emerald-500/60 ring-2 ring-emerald-500/20'
                    : 'border-slate-200/80 dark:border-white/[0.09]'
                }`}
              >
                {/* Full-bleed real photograph header */}
                <div
                  onClick={() => onInspectFood(food, false)}
                  className="relative h-44 cursor-pointer overflow-hidden"
                >
                  <img
                    src={getFoodPhoto(food)}
                    alt={food.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15" />

                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                      {slot.label} · {slot.timeHint}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSwap(slot.id);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-white/25"
                      title="Swap dish"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="rounded-md bg-emerald-500/90 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                        {food.calories} kcal
                      </span>
                      <span className="rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
                        {food.protein}g protein
                      </span>
                      {loggedInSlot && (
                        <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <Check className="h-3 w-3" /> Logged
                        </span>
                      )}
                    </div>
                    <h3 className="line-clamp-1 font-display text-base font-bold text-white">
                      {food.name}
                    </h3>
                  </div>
                </div>

                {/* Clean Glass Action Footer */}
                <div className="p-3.5">
                  <p className="line-clamp-2 min-h-[32px] text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {food.goalAdvice[profile.goal]}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectFood(food, true)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/12 py-2 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Narrate
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogMeal(food, slot.id, 1)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-slate-900 py-2 text-[11px] font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-emerald-100"
                    >
                      <Plus className="h-3.5 w-3.5" /> Log
                    </button>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      {/* ==================== BENTO ROW 4: VISUAL MEAL LOG DIARY + WEIGHT PULSE ==================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="bento-glass p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Today’s Food Diary ({todayLogs.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Every logged plate updates your 3D Energy Ring live
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCustomFood}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300"
            >
              <Camera className="h-3.5 w-3.5" /> Snap Unlisted Food
            </button>
          </div>

          {todayLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-white/15 dark:bg-white/[0.02]">
              <img
                src={STUDIO_3D_ASSETS.heroWellness}
                alt="Start tracking"
                className="h-20 w-28 rounded-2xl object-cover shadow-md"
              />
              <p className="mt-3 font-display text-sm font-bold text-slate-800 dark:text-white">
                Log your first meal to calibrate today’s ring
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Tap <strong>Eat & Log</strong> on your directed meal above, or use the floating AI bar below to type what you ate.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {todayLogs.map((entry) => {
                const fullFood = allFoods.find((f) => f.id === entry.foodId);
                const photo = entry.imageUrl || getFoodPhoto({ id: entry.foodId, name: entry.foodName });
                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={photo}
                        alt={entry.foodName}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-black/10 dark:ring-white/15"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {entry.foodName}
                        </p>
                        <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                          <span className="capitalize font-semibold text-emerald-600 dark:text-emerald-400">
                            {entry.mealSlot}
                          </span>{' '}
                          · {entry.calories} kcal · {entry.protein}g P
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {fullFood && (
                        <button
                          type="button"
                          onClick={() => onInspectFood(fullFood, true)}
                          className="rounded-xl p-2 text-emerald-600 hover:bg-emerald-500/15 dark:text-emerald-400"
                          title="Narrate meal"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteMealLog(entry.id)}
                        className="rounded-xl p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500"
                        title="Remove entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Weight Telemetry Tile */}
        <div className="bento-glass flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-emerald-500" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Body Weight Check-In
                </h3>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                {profile.weightKg} kg
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Healthy range for {profile.heightCm}cm: {targets.healthyWeightRangeKg[0]}–{targets.healthyWeightRangeKg[1]} kg
            </p>

            <form onSubmit={handleWeightSubmit} className="mt-4 flex gap-2">
              <input
                type="number"
                step="0.1"
                value={quickWeight}
                onChange={(e) => setQuickWeight(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
              <button
                type="submit"
                className="shrink-0 rounded-2xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                {weightSaved ? 'Saved' : 'Log kg'}
              </button>
            </form>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
            <span>{weightLogs.length} weigh-in{weightLogs.length === 1 ? '' : 's'} tracked</span>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="font-bold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Progress Photos →
            </button>
          </div>
        </div>
      </div>

      {/* ==================== FLOATING CAL.AI AMBIENT COMMAND BAR (Desktop Spatial Dock) ==================== */}
      <div className="pointer-events-none fixed inset-x-4 bottom-6 z-30 hidden justify-center lg:flex">
        <form
          onSubmit={handleCommandSubmit}
          className="dock-glass pointer-events-auto flex w-full max-w-2xl items-center gap-2 rounded-full p-1.5 pl-2"
        >
          <img
            src={STUDIO_3D_ASSETS.coachOrb}
            alt="Coach"
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-emerald-400/40"
          />
          <input
            type="text"
            value={quickCommand}
            onChange={(e) => setQuickCommand(e.target.value)}
            placeholder='Ask AI: "I ate Waakye", "What to eat now?"...'
            className="min-w-0 flex-1 bg-transparent px-1.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onOpenCustomFood}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-emerald-500/20 hover:text-emerald-600 dark:bg-white/10 dark:text-slate-300 dark:hover:text-emerald-300"
            title="Snap / upload food picture"
            aria-label="Snap or upload food photo"
          >
            <Camera className="h-4 w-4" />
          </button>
          <button
            type="submit"
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-3.5 text-xs font-extrabold text-slate-950 shadow-md shadow-emerald-500/25 transition hover:brightness-110 sm:px-4"
            aria-label="Send to AI Coach"
          >
            <span className="hidden sm:inline">Ask AI</span>
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
