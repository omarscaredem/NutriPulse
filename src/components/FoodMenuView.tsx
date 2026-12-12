import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Heart,
  Plus,
  Search,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { CountryCode, FoodItem, MealSlot, UserProfile } from '../types';
import { COUNTRIES, getCountryByCode } from '../data/countries';
import { getAllFoods, getFoodsForCountry } from '../data/foods';
import { getFoodPhoto } from '../data/media';
import { getFoodAllergyWarnings, scoreFoodForUser } from '../utils/healthEngine';
import { TiltCard3D } from './TiltCard3D';
import { CountryFlag } from './CountryFlag';

interface FoodMenuViewProps {
  profile: UserProfile;
  customFoods: FoodItem[];
  onToggleFavorite: (foodId: string) => void;
  onInspectFood: (food: FoodItem, autoSpeak: boolean) => void;
  onQuickLogFood: (food: FoodItem, slot: MealSlot) => void;
  onOpenCustomFood: (initialQuery?: string) => void;
}

type FilterMode = 'all' | 'favorites' | 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'folate' | 'protein' | 'custom';

export const FoodMenuView: React.FC<FoodMenuViewProps> = ({
  profile,
  customFoods,
  onToggleFavorite,
  onInspectFood,
  onQuickLogFood,
  onOpenCustomFood,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | 'ALL'>(profile.country);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [justLoggedId, setJustLoggedId] = useState<string | null>(null);

  const userCountryInfo = getCountryByCode(profile.country);

  const displayedFoods = useMemo(() => {
    const base =
      selectedCountry === 'ALL'
        ? getAllFoods(customFoods)
        : getFoodsForCountry(selectedCountry, customFoods);

    const q = searchQuery.toLowerCase().trim();

    return base
      .filter((food) => {
        if (filterMode === 'favorites' && !profile.favoriteFoodIds.includes(food.id)) return false;
        if (filterMode === 'custom' && !food.isCustom) return false;
        if (['breakfast', 'lunch', 'dinner', 'snack'].includes(filterMode)) {
          if (!food.mealTypes.includes(filterMode as MealSlot)) return false;
        }
        if (filterMode === 'folate' && !food.tags.includes('folate-rich') && !food.tags.includes('iron-rich')) {
          return false;
        }
        if (filterMode === 'protein' && food.protein < 25) return false;

        if (q) {
          const hay = `${food.name} ${food.localAlias || ''} ${food.description} ${food.ingredients
            .map((i) => i.name)
            .join(' ')}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile));
  }, [selectedCountry, customFoods, filterMode, searchQuery, profile]);

  const handleQuickLog = (food: FoodItem) => {
    onQuickLogFood(food, food.mealTypes[0] || 'lunch');
    setJustLoggedId(food.id);
    setTimeout(() => setJustLoggedId(null), 1400);
  };

  return (
    <div className="space-y-6 pb-28 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-bold text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
            <CountryFlag code={profile.country} className="h-3.5 w-5" />
            {userCountryInfo.name} & Global Culinary Studio
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            Country Menu & Voice Narrator
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select dishes you mostly eat, tap <strong>Narrate</strong> for spoken ingredient education, or upload a photo of any unlisted dish.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCustomFood(searchQuery)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
        >
          <Camera className="h-4 w-4" />
          Add Food + Insert Picture
        </button>
      </div>

      {/* Search & Country Switcher Bento Bar */}
      <div className="bento-glass p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search local dishes or ingredients (Waakye, Jollof, Tilapia, Salmon, Folate, Beans)..."
              className="w-full rounded-2xl border border-slate-200/80 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            />
          </div>

          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value as CountryCode | 'ALL')}
            className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500 dark:border-white/10 dark:bg-[#0F1720] dark:text-white"
          >
            <option value={profile.country}>My Country ({userCountryInfo.name})</option>
            <option value="ALL">Explore All 15 Regions</option>
            {COUNTRIES.filter((c) => c.code !== profile.country).map((c) => (
              <option key={c.code} value={c.code}>
                {c.name} ({c.region})
              </option>
            ))}
          </select>
        </div>

        {/* Filter Chips */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {(
            [
              { id: 'all', label: 'All Menu' },
              { id: 'favorites', label: `Mostly Eat (${profile.favoriteFoodIds.length})` },
              { id: 'breakfast', label: 'Breakfast' },
              { id: 'lunch', label: 'Lunch' },
              { id: 'dinner', label: 'Dinner' },
              { id: 'snack', label: 'Snacks & Shakes' },
              { id: 'protein', label: 'High Protein (25g+)' },
              { id: 'folate', label: 'Folate & Iron Rich' },
              { id: 'custom', label: `Uploaded (${customFoods.length})` },
            ] as { id: FilterMode; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filterMode === f.id
                  ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/15'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real-Photo 3D Tilt Dish Gallery */}
      {displayedFoods.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {displayedFoods.map((food) => {
            const isFav = profile.favoriteFoodIds.includes(food.id);
            const match = scoreFoodForUser(food, profile);
            const allergyHits = getFoodAllergyWarnings(food, profile);

            return (
              <TiltCard3D
                key={food.id}
                intensity={5}
                className="bento-glass-hover group flex flex-col justify-between overflow-hidden"
              >
                <div onClick={() => onInspectFood(food, false)} className="cursor-pointer">
                  {/* Full-Bleed Real Dish Photograph */}
                  <div className="relative h-52 w-full overflow-hidden">
                    <img
                      src={getFoodPhoto(food)}
                      alt={food.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05080C] via-[#05080C]/30 to-transparent" />

                    {/* Top Floating Glass Badges */}
                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-black/55 px-3 py-1 text-[11px] font-extrabold text-emerald-300 backdrop-blur-md">
                        <Sparkles className="h-3 w-3" /> {match}% Match
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(food.id);
                        }}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
                          isFav
                            ? 'border-rose-400/60 bg-rose-500/90 text-white'
                            : 'border-white/20 bg-black/45 text-white hover:bg-black/70'
                        }`}
                        title="Toggle Mostly Eat"
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Dish Title over Dark Photographic Vignette */}
                    <div className="absolute bottom-3.5 left-4 right-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        {food.mealTypes.join(' · ')}
                      </p>
                      <h3 className="mt-0.5 line-clamp-1 font-display text-lg font-extrabold text-white">
                        {food.name}
                      </h3>
                      {food.localAlias && (
                        <p className="line-clamp-1 text-[11px] text-slate-300">{food.localAlias}</p>
                      )}
                    </div>
                  </div>

                  {/* Clean Glass Telemetry Body */}
                  <div className="space-y-3 p-4">
                    {allergyHits.length > 0 && (
                      <div className="flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3 py-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Contains {allergyHits.join(', ')} (profile sensitivity)
                      </div>
                    )}

                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="rounded-xl bg-slate-100/80 py-2 dark:bg-white/[0.04]">
                        <p className="font-display text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                          {food.calories}
                        </p>
                        <p className="text-[10px] text-slate-500">kcal</p>
                      </div>
                      <div className="rounded-xl bg-emerald-500/10 py-2">
                        <p className="font-display text-sm font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {food.protein}g
                        </p>
                        <p className="text-[10px] text-slate-500">protein</p>
                      </div>
                      <div className="rounded-xl bg-amber-500/10 py-2">
                        <p className="font-display text-sm font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                          {food.carbs}g
                        </p>
                        <p className="text-[10px] text-slate-500">carbs</p>
                      </div>
                      <div className="rounded-xl bg-purple-500/10 py-2">
                        <p className="font-display text-sm font-extrabold tabular-nums text-purple-600 dark:text-purple-400">
                          {food.fiber}g
                        </p>
                        <p className="text-[10px] text-slate-500">fiber</p>
                      </div>
                    </div>

                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {food.goalAdvice[profile.goal]}
                    </p>
                  </div>
                </div>

                {/* Action Controls */}
                <div className="flex items-center gap-2 border-t border-slate-200/70 px-4 py-3 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onInspectFood(food, true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Narrate & Educate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLog(food)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-emerald-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {justLoggedId === food.id ? 'Logged' : 'Log'}
                  </button>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      ) : (
        <div className="bento-glass border-2 border-dashed border-slate-300 p-12 text-center dark:border-white/15">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
            <Upload className="h-6 w-6" />
          </div>
          <h3 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
            {searchQuery ? `"${searchQuery}" isn't on this menu yet` : 'No dishes match this filter'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            Insert a picture & NutriPulse will immediately analyze its ingredients, calculate macros, and narrate how it supports your {profile.goal} goal.
          </p>
          <button
            type="button"
            onClick={() => onOpenCustomFood(searchQuery)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-xs font-extrabold text-slate-950 shadow-lg"
          >
            <Camera className="h-4 w-4" />
            Add "{searchQuery || 'Custom Food'}" & Insert Picture
          </button>
        </div>
      )}
    </div>
  );
};
