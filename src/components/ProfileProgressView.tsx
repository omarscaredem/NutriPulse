import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Dna,
  Droplet,
  Globe,
  HeartPulse,
  Info,
  RotateCcw,
  Save,
  Scale,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ActivityLevel,
  BloodGroup,
  CountryCode,
  DietGoal,
  Genotype,
  NutritionTargets,
  ProgressPhoto,
  UserProfile,
  WeightLogEntry,
} from '../types';
import { COUNTRIES } from '../data/countries';
import {
  compressImageToDataUrl,
  GENOTYPE_GUIDANCE,
  getBloodGroupGuidance,
} from '../utils/healthEngine';
import { BioHelix3D } from './SpatialCanvas3D';
import { CountryFlag } from './CountryFlag';

interface ProfileProgressViewProps {
  profile: UserProfile;
  targets: NutritionTargets;
  weightLogs: WeightLogEntry[];
  progressPhotos: ProgressPhoto[];
  onUpdateProfile: (next: UserProfile) => void;
  onAddProgressPhoto: (photoDataUrl: string, caption: string) => void;
  onDeleteProgressPhoto: (id: string) => void;
  onRestartOnboarding: () => void;
  onResetAllData: () => void;
}

const GENOTYPES: Genotype[] = ['AA', 'AS', 'SS', 'AC', 'SC', 'unknown'];
const BLOOD_GROUPS: BloodGroup[] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'unknown'];

export const ProfileProgressView: React.FC<ProfileProgressViewProps> = ({
  profile,
  targets,
  weightLogs,
  progressPhotos,
  onUpdateProfile,
  onAddProgressPhoto,
  onDeleteProgressPhoto,
  onRestartOnboarding,
  onResetAllData,
}) => {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');
  const avatarRef = useRef<HTMLInputElement>(null);
  const progressPhotoRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const geno = GENOTYPE_GUIDANCE[draft.genotype];
  const blood = getBloodGroupGuidance(draft.bloodGroup);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, 520, 0.82);
      const next = { ...draft, photoDataUrl: url };
      setDraft(next);
      onUpdateProfile(next);
    } catch {
      // ignore
    }
  };

  const handleProgressUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, 640, 0.8);
      onAddProgressPhoto(url, photoCaption.trim() || `Check-in · ${draft.weightKg} kg`);
      setPhotoCaption('');
    } catch {
      // ignore
    }
  };

  const chartPoints = weightLogs.slice(-10);
  const minW = chartPoints.length ? Math.min(...chartPoints.map((p) => p.weightKg)) - 2 : 50;
  const maxW = chartPoints.length ? Math.max(...chartPoints.map((p) => p.weightKg)) + 2 : 90;
  const spanW = Math.max(4, maxW - minW);

  return (
    <div className="space-y-6 pb-28 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-extrabold text-cyan-600 dark:text-cyan-300">
            <HeartPulse className="h-3.5 w-3.5" /> Biometrics & Biological Dossier
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Biometrics, Genotype & Photos
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Update weight, goal, country, genotype, or blood group anytime — every calorie ring and meal plan recalibrates instantly.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRestartOnboarding}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Re-run Setup Wizard
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local NutriPulse logs and restart fresh?')) {
                onResetAllData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-500/25 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Data
          </button>
        </div>
      </div>

      {/* Main Editable Profile Form + 3D DNA Dossier */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <form onSubmit={handleSave} className="bento-glass space-y-5 p-6 xl:col-span-7">
          {/* Avatar Row */}
          <div className="flex flex-wrap items-center gap-4 border-b border-slate-200/80 pb-5 dark:border-white/10">
            <input
              ref={avatarRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
            />
            {draft.photoDataUrl ? (
              <img
                src={draft.photoDataUrl}
                alt={draft.name}
                className="h-20 w-20 rounded-3xl object-cover ring-4 ring-emerald-500/25"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 font-display text-2xl font-extrabold text-white shadow-lg">
                {(draft.name || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  {draft.name || 'Your Profile'}
                </h2>
                <CountryFlag code={draft.country} className="h-4 w-6" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                BMI {targets.bmi} ({targets.bmiCategory}) · Target {targets.dailyCalories} kcal · Water {targets.waterLiters}L
              </p>
              <button
                type="button"
                onClick={() => avatarRef.current?.click()}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
              >
                <Camera className="h-3.5 w-3.5" /> Update Current Picture
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Name</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Diet Goal</label>
              <select
                value={draft.goal}
                onChange={(e) => setDraft({ ...draft, goal: e.target.value as DietGoal })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
              >
                <option value="gain">Gain Weight (Lean Muscle & Mass)</option>
                <option value="lose">Lose Weight (Sustainable Fat Loss)</option>
                <option value="maintain">Maintain Good Diet (Balanced Wellness)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={draft.weightKg}
                onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 65 })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Height (cm)</label>
              <input
                type="number"
                value={draft.heightCm}
                onChange={(e) => setDraft({ ...draft, heightCm: Number(e.target.value) || 170 })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Genotype</label>
              <select
                value={draft.genotype}
                onChange={(e) => setDraft({ ...draft, genotype: e.target.value as Genotype })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
              >
                {GENOTYPES.map((g) => (
                  <option key={g} value={g}>
                    {g === 'unknown' ? 'Not Sure' : g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Blood Group</label>
              <select
                value={draft.bloodGroup}
                onChange={(e) => setDraft({ ...draft, bloodGroup: e.target.value as BloodGroup })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg === 'unknown' ? 'Not Sure' : bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">
                <Globe className="mr-1 inline h-3.5 w-3.5" /> Country Menu
              </label>
              <select
                value={draft.country}
                onChange={(e) => setDraft({ ...draft, country: e.target.value as CountryCode })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">Activity Level</label>
              <select
                value={draft.activityLevel}
                onChange={(e) =>
                  setDraft({ ...draft, activityLevel: e.target.value as ActivityLevel })
                }
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
              >
                <option value="sedentary">Desk / Minimal</option>
                <option value="light">Light (1–2x/wk)</option>
                <option value="moderate">Moderate (3–4x/wk)</option>
                <option value="active">Active (5–6x/wk)</option>
                <option value="athlete">Athlete / Heavy</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" /> Profile & Targets Recalculated!
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110"
            >
              <Save className="h-4 w-4" /> Save & Recalculate Plan
            </button>
          </div>
        </form>

        {/* Interactive 3D DNA + Genotype & Blood Group Dossier */}
        <div className="space-y-4 xl:col-span-5">
          <div className="bento-glass overflow-hidden p-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                <Dna className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {geno.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Interactive 3D biological telemetry
                </p>
              </div>
            </div>

            <BioHelix3D
              className="my-3 h-32 w-full rounded-2xl bg-[#070B10] ring-1 ring-white/10"
              genotype={draft.genotype}
              bloodGroup={draft.bloodGroup}
            />

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{geno.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {geno.keyNutrients.map((n) => (
                <span
                  key={n}
                  className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300"
                >
                  {n}
                </span>
              ))}
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {geno.nutritionTips.map((t, i) => (
                <li key={i}>• {t}</li>
              ))}
            </ul>
          </div>

          <div className="bento-glass p-5">
            <div className="flex items-center gap-2">
              <Droplet className="h-4 w-4 text-rose-500" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {blood.headline}
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{blood.digestiveFocus}</p>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              {blood.pairingTips.map((t, i) => (
                <li key={i}>• {t}</li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-slate-100/80 p-3 text-[11px] text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Wellness Note: NutriPulse delivers personalized nutrition education and gym coaching. For clinical management (including SS/SC conditions), always coordinate with your physician.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* WEIGHT TREND + VISUAL TRANSFORMATION GALLERY */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="bento-glass p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-emerald-500" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Weight Trajectory
              </h3>
            </div>
            <span className="text-xs font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
              {profile.weightKg} kg
            </span>
          </div>

          {chartPoints.length >= 2 ? (
            <svg viewBox="0 0 320 130" className="h-36 w-full">
              <defs>
                <linearGradient id="weightArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const coords = chartPoints.map((pt, idx) => {
                  const x = 18 + (idx / Math.max(1, chartPoints.length - 1)) * 284;
                  const y = 105 - ((pt.weightKg - minW) / spanW) * 85;
                  return { x, y, pt };
                });
                const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
                const area = `${coords[0].x},110 ${polyline} ${coords[coords.length - 1].x},110`;
                return (
                  <>
                    <polygon points={area} fill="url(#weightArea)" />
                    <polyline
                      points={polyline}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {coords.map((c, idx) => (
                      <g key={idx}>
                        <circle cx={c.x} cy={c.y} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                        <text
                          x={c.x}
                          y={c.y - 9}
                          textAnchor="middle"
                          fontSize="9"
                          fill="currentColor"
                          className="text-slate-400"
                        >
                          {c.pt.weightKg}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          ) : (
            <div className="rounded-2xl bg-slate-100/70 p-6 text-center text-xs text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
              Log weight check-ins over multiple days to illuminate your trajectory curve here.
            </div>
          )}
        </div>

        <div className="bento-glass p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Visual Transformation Photos
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload check-in pictures privately on-device to see physical changes over time.
              </p>
            </div>
            <input
              ref={progressPhotoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleProgressUpload(e.target.files?.[0])}
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                placeholder="Caption (e.g. Week 4)"
                className="w-36 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs outline-none dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
              />
              <button
                type="button"
                onClick={() => progressPhotoRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                <Camera className="h-3.5 w-3.5" /> Add Photo
              </button>
            </div>
          </div>

          {progressPhotos.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {progressPhotos.map((ph) => (
                <div
                  key={ph.id}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-white/10"
                >
                  <img src={ph.photoDataUrl} alt={ph.caption || ph.dateKey} className="h-40 w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2.5 text-white">
                    <p className="text-[11px] font-bold">{ph.caption || 'Check-In'}</p>
                    <p className="text-[10px] text-white/75">{ph.dateKey}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProgressPhoto(ph.id)}
                    className="absolute right-2 top-2 rounded-full bg-black/55 p-1.5 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-500"
                    title="Delete photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-white/15 dark:bg-white/[0.02]">
              <Sparkles className="h-6 w-6 text-emerald-500" />
              <p className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                No check-in photos uploaded yet
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Add your Day 1 or weekly check-in picture to track real visual transformation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
