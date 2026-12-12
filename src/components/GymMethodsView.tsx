import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CheckCircle2,
  Clock,
  Dna,
  Dumbbell,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Volume2,
  X,
} from 'lucide-react';
import {
  FoodItem,
  GymExercise,
  GymMethod,
  MealSlot,
  UserProfile,
  WorkoutLogEntry,
} from '../types';
import { getCountryByCode } from '../data/countries';
import { getFoodPhoto, getGymPhoto } from '../data/media';
import { getExerciseById, GYM_EXERCISES, GYM_METHODS } from '../data/gymMethods';
import { GENOTYPE_GUIDANCE } from '../utils/healthEngine';
import { speakText } from '../utils/speech';
import { TiltCard3D } from './TiltCard3D';
import { CountryFlag } from './CountryFlag';

interface GymMethodsViewProps {
  profile: UserProfile;
  countryFoods: FoodItem[];
  todayWorkouts: WorkoutLogEntry[];
  onLogWorkout: (entry: Omit<WorkoutLogEntry, 'id' | 'dateKey' | 'loggedAt'>) => void;
  onInspectFood: (food: FoodItem, autoSpeak: boolean) => void;
  onLogMeal: (food: FoodItem, slot: MealSlot) => void;
}

export const GymMethodsView: React.FC<GymMethodsViewProps> = ({
  profile,
  countryFoods,
  todayWorkouts,
  onLogWorkout,
  onInspectFood,
  onLogMeal,
}) => {
  const recommendedMethod = useMemo(
    () => GYM_METHODS.find((m) => m.bestFor.includes(profile.goal)) || GYM_METHODS[0],
    [profile.goal]
  );

  const [selectedMethodId, setSelectedMethodId] = useState<string>(recommendedMethod.id);
  const [muscleFilter, setMuscleFilter] = useState<string>('All');
  const [equipFilter, setEquipFilter] = useState<string>('All');

  // Guided Live Workout Modal state
  const [activeSessionMethod, setActiveSessionMethod] = useState<GymMethod | null>(null);
  const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});
  const [restSeconds, setRestSeconds] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sessionSavedToast, setSessionSavedToast] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    if (restSeconds <= 0) {
      setTimerRunning(false);
      speakText('Rest time complete! Take a calm breath and start your next set cleanly.', { rate: 1.05 });
      return;
    }
    const id = window.setInterval(() => {
      setRestSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, restSeconds]);

  const activeMethod = useMemo(
    () => GYM_METHODS.find((m) => m.id === selectedMethodId) || recommendedMethod,
    [selectedMethodId, recommendedMethod]
  );

  const activeMethodExercises = useMemo(
    () => activeMethod.exerciseIds.map(getExerciseById).filter(Boolean) as GymExercise[],
    [activeMethod]
  );

  const filteredLibrary = useMemo(() => {
    return GYM_EXERCISES.filter((ex) => {
      if (muscleFilter !== 'All' && ex.muscleGroup !== muscleFilter) return false;
      if (equipFilter !== 'All' && ex.equipment !== equipFilter) return false;
      return true;
    });
  }, [muscleFilter, equipFilter]);

  const country = getCountryByCode(profile.country);
  const geno = GENOTYPE_GUIDANCE[profile.genotype];

  const preWorkoutFood = useMemo(
    () =>
      countryFoods.find((f) => f.tags.includes('pre-workout') || f.tags.includes('energy-boost')) ||
      countryFoods.find((f) => f.carbs >= 45) ||
      countryFoods[0],
    [countryFoods]
  );

  const postWorkoutFood = useMemo(
    () =>
      countryFoods.find((f) => f.tags.includes('post-workout')) ||
      [...countryFoods].sort((a, b) => b.protein - a.protein)[0],
    [countryFoods]
  );

  const openSession = (method: GymMethod) => {
    setActiveSessionMethod(method);
    setCompletedSets({});
    const firstEx = getExerciseById(method.exerciseIds[0]);
    setRestSeconds(firstEx?.restSecondsByGoal[profile.goal] ?? 60);
    setTimerRunning(false);
  };

  const handleFinishSession = () => {
    if (!activeSessionMethod) return;
    const exercises = activeSessionMethod.exerciseIds
      .map(getExerciseById)
      .filter(Boolean) as GymExercise[];
    const checkedCount = Object.values(completedSets).filter(Boolean).length;
    const avgCalPerMin =
      exercises.reduce((s, e) => s + e.caloriesPerMin, 0) / Math.max(1, exercises.length);
    const estCalories = Math.round(avgCalPerMin * activeSessionMethod.sessionDurationMin);

    onLogWorkout({
      methodId: activeSessionMethod.id,
      title: activeSessionMethod.name,
      durationMinutes: activeSessionMethod.sessionDurationMin,
      caloriesBurned: estCalories,
      completedExercises: Math.max(1, Math.round(checkedCount / 3) || exercises.length),
    });

    setActiveSessionMethod(null);
    setTimerRunning(false);
    setSessionSavedToast(true);
    setTimeout(() => setSessionSavedToast(false), 3000);
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-extrabold text-amber-600 dark:text-amber-300">
            <Dumbbell className="h-3.5 w-3.5" /> Performance Training Studio
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Gym Methods & Guided Sessions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Structured strength & conditioning protocols calibrated for{' '}
            <strong>
              {profile.goal === 'gain'
                ? 'Weight Gain'
                : profile.goal === 'lose'
                ? 'Weight Loss'
                : 'Optimal Maintenance'}
            </strong>{' '}
            with voice rest timer and {country.name} workout nutrition pairings.
          </p>
        </div>

        {todayWorkouts.length > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {todayWorkouts.length} Workout Logged Today ·{' '}
            {todayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0)} kcal burned
          </div>
        )}
      </div>

      {sessionSavedToast && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg">
          <Sparkles className="h-4 w-4" />
          Workout logged! Your Daily Calorie Ring allowance updated automatically.
        </div>
      )}

      {/* Genotype Safety & Pacing Protocol */}
      <div className="bento-glass flex items-start gap-3.5 border-cyan-500/30 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
          <Dna className="h-5 w-5" />
        </div>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            {geno.title} · Gym Pacing & Hydration Protocol
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {geno.gymSafetyTip}
          </p>
        </div>
      </div>

      {/* 6 CINEMATIC FULL-BLEED PHOTOGRAPHY GYM METHOD CARDS */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Select Your Training Method
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {GYM_METHODS.map((method) => {
            const isSelected = activeMethod.id === method.id;
            const isGoalMatch = method.bestFor[0] === profile.goal;
            return (
              <TiltCard3D
                key={method.id}
                intensity={6}
                onClick={() => setSelectedMethodId(method.id)}
                className={`group relative h-52 cursor-pointer overflow-hidden rounded-[26px] border-2 text-left transition ${
                  isSelected
                    ? 'border-emerald-400 shadow-glow'
                    : 'border-slate-200/80 hover:border-emerald-400/50 dark:border-white/10'
                }`}
              >
                <img
                  src={getGymPhoto(method)}
                  alt={method.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05080C] via-[#05080C]/65 to-[#05080C]/20" />

                <div className="relative flex h-full flex-col justify-between p-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-md">
                      {method.intensity} · {method.sessionDurationMin} min
                    </span>
                    {isGoalMatch && (
                      <span className="rounded-full bg-emerald-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                        Best For Your Goal
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      {method.weeklySchedule}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-extrabold leading-tight">
                      {method.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300">{method.tagline}</p>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      {/* ACTIVE METHOD PHOTOGRAPHIC HERO BLUEPRINT */}
      <section className="bento-glass overflow-hidden">
        <div className="relative overflow-hidden p-6 text-white sm:p-7">
          <img
            src={getGymPhoto(activeMethod)}
            alt={activeMethod.name}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05080D]/95 via-[#05080D]/82 to-[#05080D]/45" />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-400 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">
                  Active Blueprint
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  {activeMethod.weeklySchedule} · ~{activeMethod.sessionDurationMin} mins
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold sm:text-3xl">
                {activeMethod.name}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                {activeMethod.scienceSummary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => openSession(activeMethod)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-emerald-500/30 transition hover:brightness-110 active:scale-95"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Guided Workout + Timer
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.03]">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <div>
                <span className="font-extrabold text-slate-900 dark:text-white">Progression Rule: </span>
                <span className="text-slate-600 dark:text-slate-300">{activeMethod.progressionRule}</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <div>
                <span className="font-extrabold text-amber-800 dark:text-amber-300">Safety & Breathing: </span>
                <span className="text-slate-700 dark:text-slate-300">{activeMethod.genotypeCaution}</span>
              </div>
            </div>
          </div>

          {/* Method Exercises */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {activeMethodExercises.map((ex, i) => (
              <div
                key={ex.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      0{i + 1} · {ex.muscleGroup}
                    </span>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {ex.name}
                    </h4>
                  </div>
                  <span className="rounded-xl bg-slate-200/80 px-2.5 py-1 text-[11px] font-bold text-slate-800 dark:bg-white/10 dark:text-slate-200">
                    {ex.setsByGoal[profile.goal]}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{ex.steps[0]}</p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{ex.breathingCue}</span>
                  <span className="font-extrabold text-amber-600 dark:text-amber-400">
                    Rest {ex.restSecondsByGoal[profile.goal]}s
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REAL-PHOTO PRE & POST WORKOUT LOCAL NUTRITION PAIRINGS */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            badge: 'Pre-Workout Fuel · 60 min before',
            food: preWorkoutFood,
            tip: 'Clean carbs and natural potassium power stronger reps and steady stamina.',
            slot: 'snack' as MealSlot,
          },
          {
            badge: 'Post-Workout Recovery · Within 90 min',
            food: postWorkoutFood,
            tip: 'High-protein local plate repairs muscle fibers and replenishes glycogen.',
            slot: 'dinner' as MealSlot,
          },
        ].map(
          (pair) =>
            pair.food && (
              <div key={pair.badge} className="bento-glass flex items-center gap-4 p-4">
                <img
                  src={getFoodPhoto(pair.food)}
                  alt={pair.food.name}
                  className="h-24 w-28 shrink-0 rounded-2xl object-cover ring-1 ring-black/10 dark:ring-white/15"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <CountryFlag code={profile.country} className="h-3.5 w-5" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {pair.badge}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    {pair.food.name}
                  </p>
                  <p className="text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {pair.food.calories} kcal · {pair.food.protein}g P · {pair.food.carbs}g C
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectFood(pair.food!, true)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Narrate
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogMeal(pair.food!, pair.slot)}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white dark:bg-white dark:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" /> Log
                    </button>
                  </div>
                </div>
              </div>
            )
        )}
      </section>

      {/* EXERCISE FORM LIBRARY */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
            Exercise Technique Library
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-[#0E141C] dark:text-slate-200"
            >
              {['All', 'Legs & Glutes', 'Chest', 'Back', 'Shoulders & Arms', 'Core', 'Conditioning', 'Full Body'].map(
                (m) => (
                  <option key={m} value={m}>
                    Muscle: {m}
                  </option>
                )
              )}
            </select>
            <select
              value={equipFilter}
              onChange={(e) => setEquipFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-[#0E141C] dark:text-slate-200"
            >
              {['All', 'Gym Equipment', 'Dumbbells', 'Bodyweight'].map((eq) => (
                <option key={eq} value={eq}>
                  Gear: {eq}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredLibrary.map((ex) => (
            <div key={ex.id} className="bento-glass p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {ex.muscleGroup}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {ex.equipment} · {ex.difficulty}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                    {ex.name}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                  <Flame className="h-3 w-3" /> ~{ex.caloriesPerMin} kcal/m
                </span>
              </div>

              <p className="mt-2 rounded-xl bg-slate-100/80 px-3 py-1.5 text-xs font-bold text-slate-800 dark:bg-white/[0.05] dark:text-slate-200">
                Prescription: {ex.setsByGoal[profile.goal]} · Rest {ex.restSecondsByGoal[profile.goal]}s
              </p>

              <ol className="mt-2.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {ex.steps.map((s, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-bold text-emerald-500">{idx + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-2.5 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
                <strong>Genotype & Safety:</strong> {ex.genotypeAdaptation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PORTALED GUIDED LIVE WORKOUT SESSION & REST TIMER HUD */}
      {activeSessionMethod &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
            <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[30px] border border-slate-200/80 bg-white shadow-2xl dark:border-white/15 dark:bg-[#0D131A]">
              {/* Top Photographic Header */}
              <div className="relative flex items-center justify-between overflow-hidden px-6 py-5 text-white">
                <img
                  src={getGymPhoto(activeSessionMethod)}
                  alt={activeSessionMethod.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#05080D]/95 via-[#05080D]/80 to-[#05080D]/60" />
                <div className="relative">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                    Guided Live Gym Session
                  </p>
                  <h3 className="font-display text-xl font-extrabold">{activeSessionMethod.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setActiveSessionMethod(null);
                  }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md hover:bg-black/75"
                  aria-label="Close guided workout modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Smart Rest Timer HUD */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-emerald-500/10 px-6 py-4 dark:border-white/10">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25">
                    <Timer className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Smart Rest Timer (Voice Cue)
                    </p>
                    <p className="font-display text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {String(Math.floor(restSeconds / 60)).padStart(2, '0')}:
                      {String(restSeconds % 60).padStart(2, '0')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {timerRunning ? 'Pause' : 'Start Rest'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setRestSeconds(60);
                    }}
                    className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
                  >
                    <RotateCcw className="inline h-3.5 w-3.5" /> 60s
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestSeconds((s) => s + 15)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
                  >
                    +15s
                  </button>
                </div>
              </div>

              {/* Exercise Checklist */}
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {activeSessionMethod.exerciseIds.map((exId, idx) => {
                  const ex = getExerciseById(exId);
                  if (!ex) return null;
                  return (
                    <div
                      key={ex.id}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                            {idx + 1}. {ex.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {ex.setsByGoal[profile.goal]} · {ex.breathingCue}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRestSeconds(ex.restSecondsByGoal[profile.goal]);
                            setTimerRunning(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-300"
                        >
                          <Clock className="h-3 w-3" /> Rest {ex.restSecondsByGoal[profile.goal]}s
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {[1, 2, 3].map((setNum) => {
                          const key = `${ex.id}-${setNum}`;
                          const done = Boolean(completedSets[key]);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() =>
                                setCompletedSets((prev) => ({ ...prev, [key]: !prev[key] }))
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                                done
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300/80 dark:bg-white/10 dark:text-slate-300'
                              }`}
                            >
                              {done && <Check className="h-3.5 w-3.5" />} Set {setNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-slate-200/80 bg-white px-6 py-4 dark:border-white/10 dark:bg-[#0B1016]">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Sip water steadily between every set
                </span>
                <button
                  type="button"
                  onClick={handleFinishSession}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <CheckCircle2 className="h-4 w-4" /> Finish & Log Workout
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
