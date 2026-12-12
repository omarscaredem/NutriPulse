import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Sparkles, Upload, Utensils, Volume2, X } from 'lucide-react';
import { FoodItem, MealSlot, UserProfile } from '../types';
import { analyzeCustomFood, compressImageToDataUrl } from '../utils/healthEngine';

interface CustomFoodModalProps {
  isOpen: boolean;
  initialQuery?: string;
  profile: UserProfile;
  onClose: () => void;
  onFoodCreated: (food: FoodItem, openNarrator: boolean) => void;
}

const MEAL_SLOTS: { id: MealSlot; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack / Drink' },
];

export const CustomFoodModal: React.FC<CustomFoodModalProps> = ({
  isOpen,
  initialQuery = '',
  profile,
  onClose,
  onFoodCreated,
}) => {
  const [name, setName] = useState(initialQuery);
  const [extraIngredients, setExtraIngredients] = useState('');
  const [mealSlot, setMealSlot] = useState<MealSlot>('lunch');
  const [servingSize, setServingSize] = useState('1 medium plate / bowl');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setName(initialQuery);
      setError('');
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const handleImageSelect = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImageToDataUrl(file, 640, 0.8);
      setImageUrl(compressed);
    } catch {
      setError('Could not process that image. Please try another photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the name of the food.');
      return;
    }

    const created = analyzeCustomFood({
      name: name.trim(),
      extraIngredientsText: extraIngredients,
      mealSlot,
      servingSize,
      imageUrl,
      profile,
    });

    onFoodCreated(created, true);
    setName('');
    setExtraIngredients('');
    setImageUrl(undefined);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0D131A]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-warm-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Add Food & Insert Picture
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Not in your country menu? Add it and NutriPulse will automatically narrate its ingredients & benefits.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image Upload Zone */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Food Picture (Optional but recommended)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageSelect(e.target.files?.[0])}
            />
            {imageUrl ? (
              <div className="group relative overflow-hidden rounded-2xl border border-warm-200 dark:border-white/10">
                <img src={imageUrl} alt="Uploaded meal preview" className="h-48 w-full object-cover" />
                <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/90 px-3 py-1 text-xs font-semibold text-white">
                    <Camera className="h-3.5 w-3.5" /> Photo Ready for Analysis
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-white"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl(undefined)}
                      className="rounded-xl bg-rose-500/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-warm-300 bg-warm-50/70 px-4 py-7 text-center transition hover:border-brand-500 hover:bg-brand-50/40 dark:border-white/15 dark:bg-white/5 dark:hover:border-brand-500"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-sm dark:bg-warm-800 dark:text-brand-400">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {uploading ? 'Processing photo...' : 'Click to insert a picture of your food'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Supports JPG, PNG, WEBP or mobile camera snap
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Food Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Food Name *
            </label>
            <div className="relative">
              <Utensils className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Grilled Plantain & Mackerel, Tuo Zaafi, Chicken Avocado Wrap..."
                className="w-full rounded-2xl border border-warm-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-white/10 dark:bg-warm-800 dark:text-white"
              />
            </div>
          </div>

          {/* Ingredients / Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Key Ingredients (Optional — makes narration even sharper)
            </label>
            <textarea
              rows={2}
              value={extraIngredients}
              onChange={(e) => setExtraIngredients(e.target.value)}
              placeholder="e.g. beans, boiled eggs, spinach, olive oil, avocado, roasted yam..."
              className="w-full rounded-2xl border border-warm-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 dark:border-white/10 dark:bg-warm-800 dark:text-white"
            />
          </div>

          {/* Meal Slot & Serving */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Typical Meal Time
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {MEAL_SLOTS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setMealSlot(slot.id)}
                    className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                      mealSlot === slot.id
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Serving Description
              </label>
              <input
                type="text"
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                placeholder="e.g. 1 bowl, 2 slices"
                className="w-full rounded-2xl border border-warm-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-warm-800 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-warm-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110"
            >
              <Volume2 className="h-4 w-4" />
              Analyze & Narrate Food
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
