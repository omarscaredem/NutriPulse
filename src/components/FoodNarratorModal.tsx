import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Check,
  ChefHat,
  Dna,
  Heart,
  Plus,
  Sparkles,
  Square,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import { FoodItem, MealSlot, NutritionTargets, UserProfile } from '../types';
import { getFoodPhoto } from '../data/media';
import {
  buildFoodNarrationScript,
  GENOTYPE_GUIDANCE,
  getBloodGroupGuidance,
  getFoodAllergyWarnings,
  scoreFoodForUser,
} from '../utils/healthEngine';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/speech';

interface FoodNarratorModalProps {
  food: FoodItem | null;
  profile: UserProfile;
  targets: NutritionTargets;
  autoSpeakOnOpen?: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (foodId: string) => void;
  onLogFood?: (food: FoodItem, slot: MealSlot, servings: number) => void;
}

export const FoodNarratorModal: React.FC<FoodNarratorModalProps> = ({
  food,
  profile,
  targets,
  autoSpeakOnOpen = false,
  isFavorite,
  onClose,
  onToggleFavorite,
  onLogFood,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [showScript, setShowScript] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('lunch');
  const [servings, setServings] = useState(1);
  const [justLogged, setJustLogged] = useState(false);

  const narrationScript = useMemo(() => {
    if (!food) return '';
    return buildFoodNarrationScript(food, profile, targets);
  }, [food, profile, targets]);

  useEffect(() => {
    if (!food) return;
    setSelectedSlot(food.mealTypes[0] || 'lunch');
    setServings(1);
    setJustLogged(false);

    if (autoSpeakOnOpen && isSpeechSynthesisSupported()) {
      speakText(narrationScript, {
        rate,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }

    return () => {
      stopSpeaking();
      setIsSpeaking(false);
    };
  }, [food?.id, autoSpeakOnOpen]);

  if (!food) return null;

  const matchScore = scoreFoodForUser(food, profile);
  const allergyWarnings = getFoodAllergyWarnings(food, profile);
  const geno = GENOTYPE_GUIDANCE[profile.genotype];
  const blood = getBloodGroupGuidance(profile.bloodGroup);

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    speakText(narrationScript, {
      rate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleLog = () => {
    if (!onLogFood) return;
    onLogFood(food, selectedSlot, servings);
    setJustLogged(true);
    setTimeout(() => setJustLogged(false), 1800);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[30px] border border-slate-200/80 bg-white shadow-2xl dark:border-white/15 dark:bg-[#0D131A]">
        {/* Full-Bleed Real Dish Photograph Hero */}
        <div className="relative h-56 shrink-0 overflow-hidden">
          <img
            src={getFoodPhoto(food)}
            alt={food.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060A0E] via-[#060A0E]/45 to-black/20" />

          <button
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/80"
            aria-label="Close food narrator"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-extrabold text-slate-950">
                <Sparkles className="h-3 w-3" /> {matchScore}% Match
              </span>
              <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-md">
                {food.servingSize}
              </span>
              {food.isCustom && (
                <span className="rounded-full bg-cyan-500/85 px-2.5 py-0.5 text-xs font-bold text-slate-950">
                  Custom Analyzed
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">{food.name}</h2>
            {food.localAlias && <p className="text-xs text-slate-300">{food.localAlias}</p>}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Interactive Voice Narration Player */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg transition ${
                    isSpeaking
                      ? 'bg-rose-500 text-white hover:bg-rose-600'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  }`}
                >
                  {isSpeaking ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-5 w-5" />}
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isSpeaking ? 'Narrating Ingredients & Health Benefits...' : 'Auto Voice Food Narrator'}
                    </p>
                    {isSpeaking && (
                      <span className="flex h-4 items-end gap-0.5">
                        <span className="h-3 w-1 rounded-full bg-emerald-500 animate-wave" />
                        <span className="h-4 w-1 rounded-full bg-teal-400 animate-wave [animation-delay:150ms]" />
                        <span className="h-2.5 w-1 rounded-full bg-emerald-500 animate-wave [animation-delay:300ms]" />
                        <span className="h-4 w-1 rounded-full bg-cyan-400 animate-wave [animation-delay:450ms]" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Speaks every ingredient, how it serves your {profile.goal} goal & genotype profile.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {[0.9, 1.0, 1.15].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRate(r)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      rate === r
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/80 text-slate-600 hover:bg-white dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowScript((v) => !v)}
                  className="ml-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-white dark:bg-white/10 dark:text-emerald-300"
                >
                  {showScript ? 'Hide Script' : 'Read Script'}
                </button>
              </div>
            </div>

            {showScript && (
              <p className="mt-3 rounded-xl bg-white/90 p-3 text-xs leading-relaxed text-slate-700 dark:bg-black/40 dark:text-slate-300">
                {narrationScript}
              </p>
            )}
          </div>

          {/* Allergy Warning */}
          {allergyWarnings.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="text-xs leading-relaxed">
                <span className="font-bold">Allergy Alert:</span> Lists <strong>{allergyWarnings.join(', ')}</strong>, matching your sensitivity profile.
              </div>
            </div>
          )}

          {/* Macro Telemetry Strip */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { label: 'Calories', value: `${Math.round(food.calories * servings)}`, unit: 'kcal', color: 'text-slate-900 dark:text-white' },
              { label: 'Protein', value: `${Math.round(food.protein * servings)}g`, unit: 'muscle', color: 'text-emerald-600 dark:text-emerald-400' },
              { label: 'Carbs', value: `${Math.round(food.carbs * servings)}g`, unit: 'energy', color: 'text-amber-600 dark:text-amber-400' },
              { label: 'Fats', value: `${Math.round(food.fat * servings)}g`, unit: 'hormones', color: 'text-sky-600 dark:text-sky-400' },
              { label: 'Fiber', value: `${Math.round(food.fiber * servings)}g`, unit: 'satiety', color: 'text-purple-600 dark:text-purple-400' },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-slate-200/80 bg-slate-50 p-2.5 text-center dark:border-white/10 dark:bg-white/[0.04]"
              >
                <p className="text-[10px] font-semibold text-slate-500">{m.label}</p>
                <p className={`mt-0.5 font-display text-base font-extrabold tabular-nums sm:text-lg ${m.color}`}>
                  {m.value}
                </p>
                <p className="text-[10px] text-slate-400">{m.unit}</p>
              </div>
            ))}
          </div>

          {/* Ingredients Breakdown */}
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <h3 className="font-display text-xs font-extrabold uppercase tracking-widest text-slate-700 dark:text-slate-200">
                Ingredients & How They Help Your Body
              </h3>
            </div>
            <div className="space-y-2.5">
              {food.ingredients.map((ing, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{ing.name}</span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {ing.role}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {ing.benefit}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Goal & Biological Guidance */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <Target className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {profile.goal === 'gain' ? 'Weight Gain Fit' : profile.goal === 'lose' ? 'Weight Loss Fit' : 'Maintenance Fit'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {food.goalAdvice[profile.goal]}
              </p>
            </div>

            <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4">
              <div className="mb-1.5 flex items-center gap-2 text-cyan-700 dark:text-cyan-300">
                <Dna className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Genotype {profile.genotype !== 'unknown' ? profile.genotype : ''} & Blood {profile.bloodGroup !== 'unknown' ? profile.bloodGroup : 'Guide'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {profile.genotype === 'AS' || profile.genotype === 'SS' || profile.genotype === 'SC'
                  ? `${geno.nutritionTips[1]} Pair with water toward your ${targets.waterLiters}L target.`
                  : `${blood.digestiveFocus} Key nutrients: ${food.micronutrients.slice(0, 4).join(', ')}.`}
              </p>
            </div>
          </div>

          {/* Prep Tip */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="mb-1.5 flex items-center gap-2 text-slate-800 dark:text-slate-200">
              <ChefHat className="h-4 w-4 text-amber-500" />
              <span className="text-xs font-extrabold uppercase tracking-wider">Smart Preparation Tip</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{food.prepTip}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {food.micronutrients.map((mi) => (
                <span
                  key={mi}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300"
                >
                  {mi}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-white px-5 py-3.5 dark:border-white/10 dark:bg-[#0B1016]">
          <button
            type="button"
            onClick={() => onToggleFavorite(food.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition ${
              isFavorite
                ? 'bg-rose-500/15 text-rose-600 ring-1 ring-rose-500/35 dark:text-rose-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Mostly Eat' : 'Add to Favorites'}
          </button>

          {onLogFood && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value as MealSlot)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-[#131B24] dark:text-slate-200"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>

              <select
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-[#131B24] dark:text-slate-200"
              >
                <option value={0.5}>0.5x serving</option>
                <option value={1}>1x serving</option>
                <option value={1.5}>1.5x serving</option>
                <option value={2}>2x serving</option>
              </select>

              <button
                type="button"
                onClick={handleLog}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
              >
                {justLogged ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {justLogged ? 'Logged!' : 'Log to Today'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
