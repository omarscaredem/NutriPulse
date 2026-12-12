import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Dna,
  Flame,
  Globe,
  Plus,
  Scale,
  Search,
  Sparkles,
  Target,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  ActivityLevel,
  BiologicalSex,
  BloodGroup,
  BodyFrame,
  CountryCode,
  DietGoal,
  FoodItem,
  Genotype,
  UserProfile,
} from '../types';
import { COUNTRIES, getCountryByCode } from '../data/countries';
import { getFoodsForCountry } from '../data/foods';
import { getFoodPhoto, STUDIO_3D_ASSETS } from '../data/media';
import {
  calculateNutritionTargets,
  compressImageToDataUrl,
  estimateMetricsFromFrame,
  GENOTYPE_GUIDANCE,
} from '../utils/healthEngine';
import { CustomFoodModal } from './CustomFoodModal';
import { FoodNarratorModal } from './FoodNarratorModal';
import { CountryFlag } from './CountryFlag';
import { BioHelix3D, GoalOrb3D } from './SpatialCanvas3D';
import { TiltCard3D } from './TiltCard3D';

interface OnboardingWizardProps {
  initialProfile: UserProfile;
  customFoods: FoodItem[];
  onAddCustomFood: (food: FoodItem) => void;
  onComplete: (profile: UserProfile) => void;
}

const GENOTYPES: Genotype[] = ['AA', 'AS', 'SS', 'AC', 'SC', 'unknown'];
const BLOOD_GROUPS: BloodGroup[] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'unknown'];

const ALLERGY_OPTIONS = ['Peanuts', 'Tree Nuts', 'Dairy', 'Eggs', 'Fish', 'Shellfish', 'Gluten', 'Soy'];
const DIET_PREF_OPTIONS = [
  'Balanced / No Restriction',
  'Halal',
  'Vegetarian',
  'Vegan',
  'Low-Sodium',
  'Diabetic-Friendly',
  'Ulcer / Low-Spice',
];
const CONDITION_OPTIONS = [
  'None',
  'Blood Pressure Care',
  'Blood Sugar Balance',
  'Acid Reflux / Ulcer',
  'Low Iron / Anemia',
  'Joint Support',
];

const BODY_FRAMES: { id: BodyFrame; label: string; desc: string }[] = [
  { id: 'lean', label: 'Slim / Lean', desc: 'Narrow frame, fast burn' },
  { id: 'athletic', label: 'Athletic', desc: 'Defined muscle build' },
  { id: 'average', label: 'Balanced', desc: 'Proportional frame' },
  { id: 'curvy', label: 'Full / Curvy', desc: 'Softer body mass' },
  { id: 'broad', label: 'Broad', desc: 'Wide muscular frame' },
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialProfile,
  customFoods,
  onAddCustomFood,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [countryQuery, setCountryQuery] = useState('');
  const [foodQuery, setFoodQuery] = useState('');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [narratingFood, setNarratingFood] = useState<FoodItem | null>(null);
  const [autoSpeakModal, setAutoSpeakModal] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const targets = useMemo(() => calculateNutritionTargets(profile), [profile]);
  const countryInfo = useMemo(() => getCountryByCode(profile.country), [profile.country]);
  const countryFoods = useMemo(
    () => getFoodsForCountry(profile.country, customFoods),
    [profile.country, customFoods]
  );

  const filteredCountries = useMemo(() => {
    const q = countryQuery.toLowerCase().trim();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.signatureStaples.some((s) => s.toLowerCase().includes(q))
    );
  }, [countryQuery]);

  const filteredFoods = useMemo(() => {
    const q = foodQuery.toLowerCase().trim();
    if (!q) return countryFoods;
    return countryFoods.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        (f.localAlias || '').toLowerCase().includes(q) ||
        f.ingredients.some((i) => i.name.toLowerCase().includes(q))
    );
  }, [countryFoods, foodQuery]);

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 520, 0.82);
      setProfile((prev) => ({ ...prev, photoDataUrl: dataUrl }));
    } catch {
      // ignore
    }
  };

  const handleFrameSelect = (frame: BodyFrame) => {
    const est = estimateMetricsFromFrame(frame, profile.sex);
    setProfile((prev) => ({
      ...prev,
      bodyFrame: frame,
      ...(prev.entryMode === 'photo' ? { weightKg: est.weightKg, heightCm: est.heightCm } : {}),
    }));
  };

  const toggleArrayItem = (field: 'allergies' | 'dietaryPreferences' | 'healthConditions', item: string) => {
    setProfile((prev) => {
      const list = prev[field];
      if (item === 'None' || item === 'Balanced / No Restriction') {
        return { ...prev, [field]: [] };
      }
      const exists = list.includes(item);
      return {
        ...prev,
        [field]: exists ? list.filter((i) => i !== item) : [...list, item],
      };
    });
  };

  const toggleFavorite = (foodId: string) => {
    setProfile((prev) => {
      const exists = prev.favoriteFoodIds.includes(foodId);
      return {
        ...prev,
        favoriteFoodIds: exists
          ? prev.favoriteFoodIds.filter((id) => id !== foodId)
          : [...prev.favoriteFoodIds, foodId],
      };
    });
  };

  const stepLabels = ['Body & Photo', 'Genotype & Blood', 'Country', 'Diet Goal', 'Country Menu'];

  const weightLbs = Math.round(profile.weightKg * 2.20462);
  const totalInches = Math.round(profile.heightCm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;

  const canProceed = () => {
    if (step === 1) {
      if (profile.entryMode === 'photo') return Boolean(profile.photoDataUrl) || profile.weightKg > 30;
      return profile.weightKg >= 30 && profile.heightCm >= 110;
    }
    return true;
  };

  const finishOnboarding = () => {
    const favorites =
      profile.favoriteFoodIds.length > 0
        ? profile.favoriteFoodIds
        : countryFoods.slice(0, 4).map((f) => f.id);
    onComplete({
      ...profile,
      name: profile.name.trim() || 'Explorer',
      favoriteFoodIds: favorites,
      onboardingComplete: true,
    });
  };

  return (
    <div className="ambient-canvas min-h-[100dvh] px-3.5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-slate-900 sm:px-4 sm:py-10 dark:text-slate-100">
      <div className="mx-auto max-w-5xl">
        {/* Top Spatial Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-full ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/25">
              <img
                src={STUDIO_3D_ASSETS.coachOrb}
                alt="NutriPulse 3D"
                className="h-full w-full object-cover scale-125"
              />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                NutriPulse
              </h1>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Spatial Diet Tracker · Voice Food Narrator · Gym Coach
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {stepLabels.map((lbl, idx) => {
              const sNum = idx + 1;
              const active = step === sNum;
              const done = step > sNum;
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => sNum < step && setStep(sNum)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                      : done
                      ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                      : 'bg-slate-200/70 text-slate-400 dark:bg-white/[0.06] dark:text-slate-500'
                  }`}
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/15 text-[10px]">
                    {done ? <Check className="h-3 w-3" /> : sNum}
                  </span>
                  <span className="hidden md:inline">{lbl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spatial Bento Card Shell */}
        <div className="bento-glass overflow-hidden p-6 sm:p-8 animate-fade-up">
          {/* ================= STEP 1: 3D HERO + PICTURE OR WEIGHT/HEIGHT ================= */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Visual 3D Studio Intro Banner */}
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#080C10] p-5 text-white sm:p-6">
                <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                      <Scale className="h-3.5 w-3.5" /> Step 1 of 5 · Visual & Body Calibration
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                      Insert your current picture or enter your weight & height
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      Upload a baseline photo for visual tracking, enter your measurements for exact calorie targets, or combine both for maximum accuracy.
                    </p>
                  </div>
                  <div className="flex justify-center md:col-span-5">
                    <img
                      src={STUDIO_3D_ASSETS.heroWellness}
                      alt="3D Spatial Nutrition Showcase"
                      className="h-44 w-full max-w-[290px] rounded-2xl object-cover shadow-2xl shadow-emerald-500/20 ring-1 ring-white/15 animate-float-slow"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your First Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Kwame, Amara, Alex..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Starting Mode
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                    {(
                      [
                        { id: 'both', label: 'Photo + Stats' },
                        { id: 'photo', label: 'Picture Only' },
                        { id: 'metrics', label: 'Weight & Height' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, entryMode: m.id }))}
                        className={`rounded-xl py-2.5 text-xs font-bold transition ${
                          profile.entryMode === m.id
                            ? 'bg-emerald-500 text-slate-950 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {(profile.entryMode === 'both' || profile.entryMode === 'photo') && (
                  <div
                    className={`${
                      profile.entryMode === 'photo' ? 'lg:col-span-12' : 'lg:col-span-5'
                    } rounded-3xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]`}
                  >
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                    />
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                        Current Picture
                      </span>
                      {profile.photoDataUrl && (
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                          Day 1 Saved
                        </span>
                      )}
                    </div>

                    {profile.photoDataUrl ? (
                      <div className="relative overflow-hidden rounded-2xl">
                        <img
                          src={profile.photoDataUrl}
                          alt="Current baseline"
                          className="h-56 w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-3">
                          <span className="text-xs font-bold text-white">Baseline Ready</span>
                          <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-950"
                          >
                            Replace
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="flex h-52 w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 p-4 text-center transition hover:border-emerald-500 dark:border-white/15 dark:bg-white/[0.02]"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                          <Camera className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800 dark:text-white">
                            Insert Your Current Picture
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Saved privately on-device for visual transformation tracking
                          </p>
                        </div>
                      </button>
                    )}

                    {profile.entryMode === 'photo' && (
                      <div className="mt-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                          Select visual build (calibrates baseline nutrition)
                        </p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                          {BODY_FRAMES.map((bf) => (
                            <button
                              key={bf.id}
                              type="button"
                              onClick={() => handleFrameSelect(bf.id)}
                              className={`rounded-2xl border p-2.5 text-left transition ${
                                profile.bodyFrame === bf.id
                                  ? 'border-emerald-500 bg-emerald-500/15 text-slate-900 dark:text-white'
                                  : 'border-slate-200 bg-white text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
                              }`}
                            >
                              <p className="text-xs font-bold">{bf.label}</p>
                              <p className="mt-0.5 text-[10px] opacity-75">{bf.desc}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(profile.entryMode === 'both' || profile.entryMode === 'metrics') && (
                  <div
                    className={`${
                      profile.entryMode === 'metrics' ? 'lg:col-span-12' : 'lg:col-span-7'
                    } space-y-4`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Precision Measurements
                      </span>
                      <div className="inline-flex rounded-xl bg-slate-100 p-0.5 dark:bg-white/10">
                        <button
                          type="button"
                          onClick={() => setUnitSystem('metric')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            unitSystem === 'metric'
                              ? 'bg-emerald-500 text-slate-950'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          kg / cm
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnitSystem('imperial')}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                            unitSystem === 'imperial'
                              ? 'bg-emerald-500 text-slate-950'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          lbs / ft
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Current Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
                        </label>
                        {unitSystem === 'metric' ? (
                          <input
                            type="number"
                            min={30}
                            max={250}
                            value={profile.weightKg}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, weightKg: Number(e.target.value) || 0 }))
                            }
                            className="mt-1 w-full bg-transparent font-display text-2xl font-extrabold tabular-nums text-slate-900 outline-none dark:text-white"
                          />
                        ) : (
                          <input
                            type="number"
                            min={66}
                            max={550}
                            value={weightLbs}
                            onChange={(e) =>
                              setProfile((p) => ({
                                ...p,
                                weightKg: Math.round((Number(e.target.value) || 0) / 2.20462),
                              }))
                            }
                            className="mt-1 w-full bg-transparent font-display text-2xl font-extrabold tabular-nums text-slate-900 outline-none dark:text-white"
                          />
                        )}
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Height ({unitSystem === 'metric' ? 'cm' : 'ft & in'})
                        </label>
                        {unitSystem === 'metric' ? (
                          <input
                            type="number"
                            min={110}
                            max={235}
                            value={profile.heightCm}
                            onChange={(e) =>
                              setProfile((p) => ({ ...p, heightCm: Number(e.target.value) || 0 }))
                            }
                            className="mt-1 w-full bg-transparent font-display text-2xl font-extrabold tabular-nums text-slate-900 outline-none dark:text-white"
                          />
                        ) : (
                          <div className="mt-1 flex items-center gap-2">
                            <input
                              type="number"
                              min={3}
                              max={7}
                              value={feet}
                              onChange={(e) => {
                                const ft = Number(e.target.value) || 0;
                                setProfile((p) => ({
                                  ...p,
                                  heightCm: Math.round((ft * 12 + inches) * 2.54),
                                }));
                              }}
                              className="w-16 bg-transparent font-display text-2xl font-extrabold text-slate-900 outline-none dark:text-white"
                            />
                            <span className="text-sm text-slate-400">ft</span>
                            <input
                              type="number"
                              min={0}
                              max={11}
                              value={inches}
                              onChange={(e) => {
                                const inc = Number(e.target.value) || 0;
                                setProfile((p) => ({
                                  ...p,
                                  heightCm: Math.round((feet * 12 + inc) * 2.54),
                                }));
                              }}
                              className="w-16 bg-transparent font-display text-2xl font-extrabold text-slate-900 outline-none dark:text-white"
                            />
                            <span className="text-sm text-slate-400">in</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-xs font-semibold text-slate-500">Age</label>
                        <input
                          type="number"
                          min={14}
                          max={95}
                          value={profile.age}
                          onChange={(e) => setProfile((p) => ({ ...p, age: Number(e.target.value) || 25 }))}
                          className="mt-1 w-full bg-transparent font-display text-xl font-bold text-slate-900 outline-none dark:text-white"
                        />
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-xs font-semibold text-slate-500">Biological Sex</label>
                        <select
                          value={profile.sex}
                          onChange={(e) =>
                            setProfile((p) => ({ ...p, sex: e.target.value as BiologicalSex }))
                          }
                          className="mt-1 w-full bg-transparent text-sm font-bold text-slate-900 outline-none dark:bg-[#0E141C] dark:text-white"
                        >
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="unspecified">Prefer not to say</option>
                        </select>
                      </div>

                      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-xs font-semibold text-slate-500">Activity Level</label>
                        <select
                          value={profile.activityLevel}
                          onChange={(e) =>
                            setProfile((p) => ({
                              ...p,
                              activityLevel: e.target.value as ActivityLevel,
                            }))
                          }
                          className="mt-1 w-full bg-transparent text-sm font-bold text-slate-900 outline-none dark:bg-[#0E141C] dark:text-white"
                        >
                          <option value="sedentary">Desk / Minimal</option>
                          <option value="light">Light (1–2x/wk)</option>
                          <option value="moderate">Moderate (3–4x/wk)</option>
                          <option value="active">Active (5–6x/wk)</option>
                          <option value="athlete">Athlete / Heavy</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Flame className="h-4 w-4 text-emerald-500" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          Calculated BMI: <strong>{targets.bmi}</strong> ({targets.bmiCategory})
                        </span>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Healthy range: {targets.healthyWeightRangeKg[0]}–{targets.healthyWeightRangeKg[1]} kg · TDEE {targets.tdee} kcal
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= STEP 2: INTERACTIVE 3D DNA HELIX + GENOTYPE & BLOOD GROUP ================= */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 items-center gap-5 rounded-3xl border border-white/10 bg-[#080C10] p-5 text-white md:grid-cols-12">
                <div className="md:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                    <Dna className="h-3.5 w-3.5" /> Step 2 of 5 · Biological Profile
                  </span>
                  <h2 className="mt-2.5 font-display text-2xl font-extrabold sm:text-3xl">
                    Genotype, Blood Group & Wellness Essentials
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Tailors daily hydration targets, folate & iron food pairings, allergy alerts, and safe gym workout pacing.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <BioHelix3D
                    className="h-32 w-full rounded-2xl bg-black/50 ring-1 ring-white/10"
                    genotype={profile.genotype}
                    bloodGroup={profile.bloodGroup}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    Your Genotype
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {GENOTYPES.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, genotype: g }))}
                        className={`rounded-2xl py-2.5 text-sm font-extrabold transition ${
                          profile.genotype === g
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/25'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-400 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200'
                        }`}
                      >
                        {g === 'unknown' ? 'Not Sure' : g}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-black/30 dark:text-slate-300">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {GENOTYPE_GUIDANCE[profile.genotype].title}:
                    </span>{' '}
                    {GENOTYPE_GUIDANCE[profile.genotype].summary}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                    Your Blood Group
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {BLOOD_GROUPS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, bloodGroup: bg }))}
                        className={`rounded-2xl py-2.5 text-sm font-extrabold transition ${
                          profile.bloodGroup === bg
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                            : 'border border-slate-200 bg-white text-slate-700 hover:border-rose-400 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200'
                        }`}
                      >
                        {bg === 'unknown' ? 'Not Sure' : bg}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-xs dark:border-white/10 dark:bg-black/30">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      Average Sleep / Night
                    </span>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="range"
                        min={4}
                        max={10}
                        step={0.5}
                        value={profile.sleepHours}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, sleepHours: Number(e.target.value) }))
                        }
                        className="w-24 accent-emerald-500"
                      />
                      <span className="font-display text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {profile.sleepHours}h
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Allergies or Sensitivities
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ALLERGY_OPTIONS.map((item) => {
                      const active = profile.allergies.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleArrayItem('allergies', item)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-rose-500 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.07] dark:text-slate-300'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Dietary Preferences
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIET_PREF_OPTIONS.map((item) => {
                      const active =
                        item === 'Balanced / No Restriction'
                          ? profile.dietaryPreferences.length === 0
                          : profile.dietaryPreferences.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleArrayItem('dietaryPreferences', item)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.07] dark:text-slate-300'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Health Focus (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CONDITION_OPTIONS.map((item) => {
                      const active =
                        item === 'None'
                          ? profile.healthConditions.length === 0
                          : profile.healthConditions.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleArrayItem('healthConditions', item)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.07] dark:text-slate-300'
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: YOUR COUNTRY (CRISP VECTOR FLAGS) ================= */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <Globe className="h-3.5 w-3.5" /> Step 3 of 5 · Culinary Region
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  Select your country
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Your country unlocks real local dishes, authentic regional menus, and climate-aware hydration guidance.
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={countryQuery}
                  onChange={(e) => setCountryQuery(e.target.value)}
                  placeholder="Search country or staple dish (Ghana, Nigeria, India, USA, Waakye, Tacos...)"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                />
              </div>

              <div className="grid max-h-[360px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCountries.map((c) => {
                  const selected = profile.country === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() =>
                        setProfile((p) => ({
                          ...p,
                          country: c.code as CountryCode,
                          favoriteFoodIds: [],
                        }))
                      }
                      className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-emerald-500 bg-emerald-500/12 ring-2 ring-emerald-500/25'
                          : 'border-slate-200/80 bg-white/80 hover:border-emerald-400/50 dark:border-white/10 dark:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <CountryFlag code={c.code} className="h-6 w-9" />
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 font-display text-sm font-extrabold text-slate-900 dark:text-white">
                        {c.name}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">{c.region}</p>
                      <p className="mt-1.5 line-clamp-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {c.signatureStaples.slice(0, 3).join(' · ')}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <CountryFlag code={countryInfo.code} className="h-6 w-9" />
                <div>
                  <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    {countryInfo.name} Culinary Focus
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {countryInfo.culinaryStyle}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: AUTOMATIC GOAL PROMPT WITH 3D SCULPTURES ================= */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <Target className="h-3.5 w-3.5" /> Step 4 of 5 · Automatic Goal Calibration
                </span>
                <h2 className="mt-2.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {profile.name ? `${profile.name}, choose` : 'Choose'} your transformation goal
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Calibrated automatically from your {profile.weightKg}kg / {profile.heightCm}cm profile,{' '}
                  {profile.genotype !== 'unknown' ? `${profile.genotype} genotype, ` : ''}and {countryInfo.name} cuisine.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {(
                  [
                    {
                      id: 'gain' as DietGoal,
                      title: 'Gain Weight',
                      subtitle: 'Lean Muscle & Mass Surplus',
                      desc: '+380 kcal/day surplus, protein-rich local dishes, smoothies & Progressive Overload gym programming.',
                    },
                    {
                      id: 'lose' as DietGoal,
                      title: 'Lose Weight',
                      subtitle: 'Sustainable Fat Loss',
                      desc: '-440 kcal/day smart deficit, high-satiety fiber & lean protein local meals + Metabolic Fat-Burn gym methods.',
                    },
                    {
                      id: 'maintain' as DietGoal,
                      title: 'Maintain Good Diet',
                      subtitle: 'Balanced Vitality & Health',
                      desc: 'Precision maintenance fuel, genotype & blood-group nutrient balance + Functional Strength gym routine.',
                    },
                  ]
                ).map((g) => {
                  const active = profile.goal === g.id;
                  return (
                    <TiltCard3D
                      key={g.id}
                      intensity={6}
                      onClick={() => setProfile((p) => ({ ...p, goal: g.id }))}
                      className={`cursor-pointer overflow-hidden rounded-3xl border-2 transition-all ${
                        active
                          ? 'border-emerald-500 bg-emerald-500/10 shadow-glow'
                          : 'border-slate-200/80 bg-white hover:border-emerald-400/50 dark:border-white/10 dark:bg-white/[0.04]'
                      }`}
                    >
                      {/* 3D Visual Stage */}
                      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#0A0F14]">
                        {g.id === 'gain' ? (
                          <img
                            src={STUDIO_3D_ASSETS.goalGain}
                            alt="3D Muscle Gain Dumbbell"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <GoalOrb3D variant={g.id === 'lose' ? 'lose' : 'maintain'} className="h-full w-full" />
                        )}
                        {active && (
                          <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                            Selected
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <h3 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                          {g.title}
                        </h3>
                        <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          {g.subtitle}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {g.desc}
                        </p>
                      </div>
                    </TiltCard3D>
                  );
                })}
              </div>

              {/* Automatic Live Telemetry Blueprint */}
              <div className="rounded-3xl border border-white/10 bg-[#080C11] p-5 text-white shadow-spatial">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400">
                    Computed Daily Metabolic Blueprint
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
                    {targets.weeklyPaceLabel}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div>
                    <p className="text-[11px] text-slate-400">Daily Calories</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums text-emerald-400">
                      {targets.dailyCalories}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Protein</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums">{targets.proteinGrams}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Carbs</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums">{targets.carbsGrams}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Healthy Fats</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums">{targets.fatGrams}g</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">
                      Water ({profile.genotype !== 'unknown' ? profile.genotype : 'Daily'})
                    </p>
                    <p className="font-display text-2xl font-extrabold tabular-nums text-cyan-400">
                      {targets.waterLiters}L
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 5: REAL-PHOTO COUNTRY MENU SELECTION ================= */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CountryFlag code={countryInfo.code} className="h-3.5 w-5" />
                    Step 5 of 5 · {countryInfo.name} Menu
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    Select the foods you mostly eat
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Tap real dishes to personalize your daily coach, tap <strong>Narrate</strong> to hear how ingredients nourish you, or upload a picture of any unlisted dish.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-4 py-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  {profile.favoriteFoodIds.length} Selected
                </span>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={foodQuery}
                    onChange={(e) => setFoodQuery(e.target.value)}
                    placeholder={`Search ${countryInfo.name} menu or type a food you eat...`}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCustomModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-md transition hover:brightness-110"
                >
                  <Upload className="h-4 w-4" />
                  Not Listed? Add Food + Picture
                </button>
              </div>

              {/* Real-Photo Dish Selector Grid */}
              <div className="grid max-h-[400px] grid-cols-1 gap-3.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFoods.map((food) => {
                  const selected = profile.favoriteFoodIds.includes(food.id);
                  return (
                    <div
                      key={food.id}
                      onClick={() => toggleFavorite(food.id)}
                      className={`group cursor-pointer overflow-hidden rounded-2xl border-2 transition ${
                        selected
                          ? 'border-emerald-500 ring-2 ring-emerald-500/25'
                          : 'border-slate-200/80 hover:border-emerald-400/50 dark:border-white/10'
                      }`}
                    >
                      <div className="relative h-32 w-full overflow-hidden">
                        <img
                          src={getFoodPhoto(food)}
                          alt={food.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                        <span
                          className={`absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border transition ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                              : 'border-white/40 bg-black/40 text-transparent backdrop-blur-sm'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <div className="absolute bottom-2.5 left-3 right-3">
                          <p className="line-clamp-1 font-display text-sm font-extrabold text-white">
                            {food.name}
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-300">
                            {food.calories} kcal · {food.protein}g P · {food.fiber}g Fiber
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between bg-white px-3 py-2 dark:bg-[#0E141C]">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          {food.mealTypes.join(' / ')}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAutoSpeakModal(true);
                            setNarratingFood(food);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                        >
                          <Volume2 className="h-3 w-3" /> Narrate
                        </button>
                      </div>
                    </div>
                  );
                })}

                {filteredFoods.length === 0 && (
                  <div className="col-span-full rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center dark:border-white/15">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      "{foodQuery}" isn't in the preset menu yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Insert a picture & NutriPulse will automatically narrate its ingredients and how it helps you.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCustomModalOpen(true)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                    >
                      <Plus className="h-4 w-4" /> Add "{foodQuery}" with Picture
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Navigation Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-200/80 pt-5 dark:border-white/10">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                disabled={!canProceed()}
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-7 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 disabled:opacity-40"
              >
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishOnboarding}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-8 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                Launch My Spatial Diet OS
              </button>
            )}
          </div>
        </div>
      </div>

      <CustomFoodModal
        isOpen={customModalOpen}
        initialQuery={foodQuery}
        profile={profile}
        onClose={() => setCustomModalOpen(false)}
        onFoodCreated={(newFood, openNarrator) => {
          onAddCustomFood(newFood);
          setProfile((p) => ({
            ...p,
            favoriteFoodIds: [...p.favoriteFoodIds, newFood.id],
          }));
          if (openNarrator) {
            setAutoSpeakModal(true);
            setNarratingFood(newFood);
          }
        }}
      />

      <FoodNarratorModal
        food={narratingFood}
        profile={profile}
        targets={targets}
        autoSpeakOnOpen={autoSpeakModal}
        isFavorite={Boolean(narratingFood && profile.favoriteFoodIds.includes(narratingFood.id))}
        onClose={() => setNarratingFood(null)}
        onToggleFavorite={toggleFavorite}
      />
    </div>
  );
};
