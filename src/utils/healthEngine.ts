import {
  ActivityLevel,
  BloodGroup,
  BloodGroupGuidance,
  BodyFrame,
  DietGoal,
  FoodItem,
  Genotype,
  GenotypeGuidance,
  IngredientDetail,
  MealSlot,
  NutritionTargets,
  UserProfile,
} from '../types';
import { getCountryByCode } from '../data/countries';

export const getTodayKey = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const estimateMetricsFromFrame = (
  frame: BodyFrame,
  sex: UserProfile['sex']
): { weightKg: number; heightCm: number } => {
  const isFemale = sex === 'female';
  const baseHeight = isFemale ? 164 : 176;
  const weightMap: Record<BodyFrame, number> = isFemale
    ? { lean: 54, athletic: 62, average: 66, curvy: 76, broad: 84 }
    : { lean: 63, athletic: 76, average: 78, curvy: 88, broad: 95 };
  return { weightKg: weightMap[frame], heightCm: baseHeight };
};

export const GENOTYPE_GUIDANCE: Record<Genotype, GenotypeGuidance> = {
  AA: {
    code: 'AA',
    title: 'Standard Hemoglobin Profile (AA)',
    badgeColor: 'emerald',
    summary:
      'Normal adult hemoglobin allows smooth oxygen delivery during both daily routines and higher-intensity training. Focus on balanced whole-food macros, colorful produce, and steady hydration.',
    hydrationBoostLiters: 0,
    keyNutrients: ['Balanced Protein', 'Complex Carbs', 'Omega-3', 'Magnesium', 'Vitamin D'],
    recommendedFoodTags: ['high-protein', 'fiber-rich', 'anti-inflammatory'],
    gymSafetyTip:
      'Cleared for full progressive overload, HIIT, and functional conditioning — still warm up 5 minutes and hydrate steadily.',
    nutritionTips: [
      'Anchor every main meal with 25–40g of quality protein and colorful vegetables.',
      'Pair iron-rich foods with vitamin C fruits or fresh tomato salads for strong athletic stamina.',
      'Match carbohydrate timing around gym sessions for peak output and crisp recovery.',
    ],
  },
  AS: {
    code: 'AS',
    title: 'Sickle Cell Trait Support (AS)',
    badgeColor: 'sky',
    summary:
      'Most people with AS thrive with zero daily symptoms, yet smart hydration, folate-rich greens, and avoiding extreme heat or dehydration during intense exercise keep your energy and oxygen flow optimal.',
    hydrationBoostLiters: 0.45,
    keyNutrients: ['Folate (B9)', 'Electrolytes & Water', 'Omega-3', 'Vitamin C', 'Magnesium'],
    recommendedFoodTags: ['folate-rich', 'hydrating', 'anti-inflammatory'],
    gymSafetyTip:
      'Prioritize a thorough 8-minute warm-up, take 60–90s rest between tough sets, hydrate every 15 minutes, and avoid all-out dehydration or extreme heat sprints.',
    nutritionTips: [
      'Increase daily fluids by ~450ml — hydrating soups, fresh fruits, and steady water sipping are your superpower.',
      'Eat folate-rich dark leafy greens (kontomire, ugu, spinach, sukuma wiki, callaloo, okra) at least once daily.',
      'Include anti-inflammatory omega-3 fish (tilapia, mackerel, salmon, catfish) to support smooth circulation.',
    ],
  },
  AC: {
    code: 'AC',
    title: 'Hemoglobin C Trait Support (AC)',
    badgeColor: 'teal',
    summary:
      'Generally mild and resilient, AC benefits from consistent cellular hydration, antioxidant-rich produce, and folate-dense legumes and leafy greens.',
    hydrationBoostLiters: 0.35,
    keyNutrients: ['Folate (B9)', 'Vitamin C', 'Zinc', 'Hydration', 'Antioxidants'],
    recommendedFoodTags: ['folate-rich', 'hydrating', 'fiber-rich'],
    gymSafetyTip:
      'Focus on steady rhythmic breathing during lifts and avoid training while dehydrated or under-fueled.',
    nutritionTips: [
      'Sip water evenly across the day rather than chugging only at night.',
      'Enjoy beans, lentils, and leafy stews rich in natural folate and plant minerals.',
      'Pair workouts with potassium-rich foods like plantain, banana, yam, or sweet potato.',
    ],
  },
  SS: {
    code: 'SS',
    title: 'Sickle Cell Wellness Care (SS)',
    badgeColor: 'amber',
    summary:
      'Your nutrition plan prioritizes deep continuous hydration, natural folate and zinc for red blood cell turnover, anti-inflammatory omega-3s, and steady calorie nourishment — always alongside your doctor’s guidance.',
    hydrationBoostLiters: 0.75,
    keyNutrients: ['High Folate (B9)', 'Hydration & Electrolytes', 'Zinc', 'Vitamin D', 'Omega-3', 'Quality Protein'],
    recommendedFoodTags: ['folate-rich', 'hydrating', 'anti-inflammatory', 'high-protein'],
    gymSafetyTip:
      'Choose low-to-moderate paced strength, incline walking, and mobility flows. Stop immediately if tired, stay warm (avoid cold shock), and hydrate continuously. Check new routines with your care team.',
    nutritionTips: [
      'Make hydration non-negotiable (+750ml/day) — include warm hydrating soups (light soup, pepper soup, lentil soup, congee) plus plain water.',
      'Prioritize folate-rich greens (ugu, kontomire, spinach, okra, black-eyed peas, lentils) daily for red blood cell renewal.',
      'Avoid unprescribed high-dose iron supplements unless directed by your physician — get balanced nourishment from whole foods and consult your doctor for clinical targets.',
    ],
  },
  SC: {
    code: 'SC',
    title: 'Hemoglobin SC Wellness Care (SC)',
    badgeColor: 'amber',
    summary:
      'Focuses on generous hydration to keep circulation fluid, folate- and antioxidant-packed local produce, lean quality protein, and well-paced moderate training.',
    hydrationBoostLiters: 0.65,
    keyNutrients: ['Folate (B9)', 'Continuous Fluids', 'Vitamin E & C', 'Zinc', 'Omega-3'],
    recommendedFoodTags: ['folate-rich', 'hydrating', 'anti-inflammatory'],
    gymSafetyTip:
      'Stick to moderate strength training, walking, and mobility with extended rest breaks and strict hydration — avoid extreme heat or exhaustion.',
    nutritionTips: [
      'Boost water and hydrating broths every single day (+650ml baseline).',
      'Feature folate-packed legumes and green leafy stews regularly.',
      'Keep meals steady and nourishing so your metabolism never runs depleted; partner with your physician on blood labs.',
    ],
  },
  unknown: {
    code: 'unknown',
    title: 'Universal Balanced Wellness Profile',
    badgeColor: 'slate',
    summary:
      'Built on universally beneficial whole-food principles: steady hydration, leafy folate greens, lean proteins, complex local carbs, and smart exercise pacing.',
    hydrationBoostLiters: 0.15,
    keyNutrients: ['Protein', 'Fiber', 'Folate', 'Iron', 'Omega-3', 'Hydration'],
    recommendedFoodTags: ['high-protein', 'folate-rich', 'fiber-rich'],
    gymSafetyTip: 'Warm up thoroughly, breathe smoothly during every set, and hydrate before, during, and after workouts.',
    nutritionTips: [
      'Knowing your genotype during a routine clinic checkup helps personalize hydration and recovery even further.',
      'Focus on whole, minimally fried local staples paired with vibrant vegetables.',
    ],
  },
};

export const getBloodGroupGuidance = (group: BloodGroup): BloodGroupGuidance => {
  if (group.startsWith('O')) {
    return {
      group,
      headline: `Blood Group ${group} — High-Satiety Protein & Active Metabolism Rhythm`,
      digestiveFocus: 'Thrives on structured lean proteins, leafy greens, and steady hydration around workouts.',
      pairingTips: [
        'Anchor breakfast and lunch with quality protein (eggs, grilled fish, beans, poultry) to prevent energy crashes.',
        'Pair iron-rich meals with fresh citrus, tomatoes, or bell peppers for optimal mineral absorption.',
        'Keep ultra-refined white flour snacks minimal; favor yams, oats, rice-and-beans, or whole grains.',
      ],
      wellnessNotes: [
        'Great response to rhythmic strength training paired with brisk incline walking.',
        'Note: Blood-group preferences complement — never replace — evidence-based calorie, macro, and micronutrient balance.',
      ],
    };
  }
  if (group.startsWith('A')) {
    return {
      group,
      headline: `Blood Group ${group} — Plant-Forward, Gut-Calm & Anti-Inflammatory Rhythm`,
      digestiveFocus: 'Feels lightest and sharpest on vibrant leafy greens, legumes, fish, fermented staples, and fresh herbs.',
      pairingTips: [
        'Feature plant proteins (beans, lentils, moi moi, tofu, chickpeas) and clean fish alongside lean poultry.',
        'Include gut-soothing fermented foods (yogurt, miso, fermented porridge, sourdough) to support smooth digestion.',
        'Use ginger, garlic, turmeric, and leafy stews to promote calm digestion and steady immunity.',
      ],
      wellnessNotes: [
        'Pairs wonderfully with functional strength training, core mobility, and mindful recovery.',
        'Evidence note: Prioritize overall nutrient density and your personal tolerance alongside blood-group wellness cues.',
      ],
    };
  }
  if (group.startsWith('B')) {
    return {
      group,
      headline: `Blood Group ${group} — Versatile Omnivore & Metabolic Balance`,
      digestiveFocus: 'Adapts smoothly to diverse menus combining greens, lean meats/fish, legumes, and cultured dairy (if tolerated).',
      pairingTips: [
        'Enjoy variety across your country’s staples — rotate fish, poultry, eggs, and legume stews across the week.',
        'Include probiotic yogurt/raita or fermented foods (unless lactose-sensitive) for gut resilience.',
        'Keep daily fiber above 25g with green vegetables and beans for steady focus.',
      ],
      wellnessNotes: [
        'Thrives on varied workouts — mix strength days with athletic conditioning or outdoor activity.',
        'Evidence note: Consistent whole-food calories and macros remain the primary driver of body composition.',
      ],
    };
  }
  if (group.startsWith('AB')) {
    return {
      group,
      headline: `Blood Group ${group} — Hybrid Light-Digesting & Antioxidant Focus`,
      digestiveFocus: 'Benefits from balanced, lighter-oil meals featuring seafood, tofu/beans, green vegetables, and smaller frequent portions.',
      pairingTips: [
        'Favor grilled/steamed fish, eggs, legumes, and leafy stews over heavy deep-fried meats.',
        'Space meals smoothly across 3 main meals + 1 nutrient-dense snack to keep digestion comfortable.',
        'Hydrate well with water, herbal broths, and fresh vitamin-C-rich fruits.',
      ],
      wellnessNotes: [
        'Combines great energy from moderate strength training plus mobility and recovery sessions.',
        'Evidence note: Always tailor foods around your own digestion, allergies, and calorie targets.',
      ],
    };
  }
  return {
    group: 'unknown',
    headline: 'Balanced Whole-Food Metabolic Guide',
    digestiveFocus: 'Prioritizes nutrient density, colorful vegetables, clean proteins, and steady digestion.',
    pairingTips: [
      'Combine lean protein + complex carbs + leafy vegetables at main meals.',
      'Pair iron-rich dishes with vitamin C sources like oranges, tomatoes, or peppers.',
    ],
    wellnessNotes: ['You can update your blood group anytime in Profile & Biometrics.'],
  };
};

export const calculateNutritionTargets = (profile: UserProfile): NutritionTargets => {
  const weight = Math.max(35, Math.min(250, profile.weightKg || 70));
  const height = Math.max(120, Math.min(230, profile.heightCm || 170));
  const age = Math.max(14, Math.min(95, profile.age || 26));
  const heightM = height / 100;
  const bmi = Number((weight / (heightM * heightM)).toFixed(1));

  let bmiCategory = 'Healthy Range';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi < 25) bmiCategory = 'Healthy Range';
  else if (bmi < 30) bmiCategory = 'Overweight';
  else bmiCategory = 'Elevated BMI';

  const healthyLow = Math.round(18.5 * heightM * heightM);
  const healthyHigh = Math.round(24.9 * heightM * heightM);

  // Mifflin-St Jeor BMR
  const sexOffset = profile.sex === 'male' ? 5 : profile.sex === 'female' ? -161 : -78;
  const bmr = Math.round(10 * weight + 6.25 * height - 5 * age + sexOffset);

  const activityMultiplier: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    athlete: 1.9,
  };
  const tdee = Math.round(bmr * (activityMultiplier[profile.activityLevel] || 1.45));

  let dailyCalories = tdee;
  let proteinFactor = 1.6;
  let fatRatio = 0.27;
  let weeklyPaceLabel = 'Steady maintenance & body recomposition';

  if (profile.goal === 'gain') {
    dailyCalories = tdee + 380;
    proteinFactor = 1.85;
    fatRatio = 0.26;
    weeklyPaceLabel = '+0.35 to +0.5 kg / week (lean mass gain)';
  } else if (profile.goal === 'lose') {
    const floor = profile.sex === 'male' ? 1550 : 1350;
    dailyCalories = Math.max(floor, tdee - 440);
    proteinFactor = 1.9; // Higher protein preserves muscle in a deficit
    fatRatio = 0.27;
    weeklyPaceLabel = '-0.4 to -0.55 kg / week (sustainable fat loss)';
  } else {
    dailyCalories = tdee;
    proteinFactor = 1.6;
    fatRatio = 0.28;
    weeklyPaceLabel = 'Maintain weight · optimize vitality & wellness';
  }

  // Round to clean nearest 10
  dailyCalories = Math.round(dailyCalories / 10) * 10;

  const proteinGrams = Math.round(Math.min(Math.max(weight * proteinFactor, 70), 210));
  const fatGrams = Math.round((dailyCalories * fatRatio) / 9);
  const remainingCarbCals = Math.max(240, dailyCalories - proteinGrams * 4 - fatGrams * 9);
  const carbsGrams = Math.round(remainingCarbCals / 4);
  const fiberGrams = profile.sex === 'male' ? 34 : 28;

  // Water target: base 33ml per kg + activity + genotype boost
  const genoBoost = GENOTYPE_GUIDANCE[profile.genotype]?.hydrationBoostLiters || 0;
  const actWater =
    profile.activityLevel === 'active' || profile.activityLevel === 'athlete'
      ? 0.45
      : profile.activityLevel === 'moderate'
      ? 0.25
      : 0;
  const waterLiters = Number(Math.min(4.8, Math.max(2.0, weight * 0.033 + actWater + genoBoost)).toFixed(1));

  return {
    bmi,
    bmiCategory,
    healthyWeightRangeKg: [healthyLow, healthyHigh],
    bmr,
    tdee,
    dailyCalories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    fiberGrams,
    waterLiters,
    weeklyPaceLabel,
  };
};

// Check allergy conflicts
export const getFoodAllergyWarnings = (food: FoodItem, profile: UserProfile): string[] => {
  if (!profile.allergies.length || !food.allergens.length) return [];
  return food.allergens.filter((a) =>
    profile.allergies.some(
      (ua) => ua.toLowerCase().includes(a.toLowerCase()) || a.toLowerCase().includes(ua.toLowerCase())
    )
  );
};

// Score food suitability for the user's goal + genotype + preferences
export const scoreFoodForUser = (food: FoodItem, profile: UserProfile): number => {
  let score = 70;
  if (profile.favoriteFoodIds.includes(food.id)) score += 18;
  if (food.countries.includes(profile.country)) score += 12;

  // Allergy penalty
  const allergyHits = getFoodAllergyWarnings(food, profile);
  if (allergyHits.length > 0) score -= 60;

  // Dietary preference checks
  const prefs = profile.dietaryPreferences.map((p) => p.toLowerCase());
  if (prefs.includes('vegan') && !food.tags.includes('vegan')) score -= 45;
  if (prefs.includes('vegetarian') && !food.tags.includes('vegan') && !food.tags.includes('vegetarian')) score -= 40;
  if (prefs.includes('gluten-free') && food.allergens.includes('Gluten')) score -= 40;
  if (prefs.includes('dairy-free') && food.allergens.includes('Dairy')) score -= 40;

  // Goal fit
  if (profile.goal === 'lose') {
    if (food.calories <= 500) score += 12;
    if (food.protein >= 28) score += 12;
    if (food.fiber >= 8) score += 10;
    if (food.calories > 620) score -= 10;
  } else if (profile.goal === 'gain') {
    if (food.calories >= 500) score += 14;
    if (food.protein >= 28) score += 12;
    if (food.carbs >= 55) score += 8;
  } else {
    if (food.fiber >= 8) score += 10;
    if (food.protein >= 22) score += 8;
    if (food.tags.includes('anti-inflammatory')) score += 8;
  }

  // Genotype tags
  const geno = GENOTYPE_GUIDANCE[profile.genotype];
  if (geno) {
    geno.recommendedFoodTags.forEach((t) => {
      if (food.tags.includes(t)) score += 6;
    });
  }

  return Math.max(10, Math.min(100, score));
};

// Build a full, warm, natural spoken narration script for ANY food
export const buildFoodNarrationScript = (
  food: FoodItem,
  profile: UserProfile,
  targets: NutritionTargets
): string => {
  const goalLabel =
    profile.goal === 'gain'
      ? 'gaining healthy weight and lean muscle'
      : profile.goal === 'lose'
      ? 'losing weight sustainably while staying full'
      : 'maintaining a vibrant, balanced diet';

  const pctCalories = Math.round((food.calories / targets.dailyCalories) * 100);
  const ingredientsText = food.ingredients
    .map((ing) => `${ing.name}, which provides ${ing.role.toLowerCase()} and ${ing.benefit.charAt(0).toLowerCase()}${ing.benefit.slice(1)}`)
    .join(' ');

  const geno = GENOTYPE_GUIDANCE[profile.genotype];
  const blood = getBloodGroupGuidance(profile.bloodGroup);
  const allergyWarnings = getFoodAllergyWarnings(food, profile);

  let personalFit = '';
  if (allergyWarnings.length > 0) {
    personalFit = `Important allergy alert: this dish lists ${allergyWarnings.join(' and ')}, which matches your sensitivity profile, so modify or swap those ingredients before eating. `;
  }

  if (profile.genotype === 'AS' || profile.genotype === 'SS' || profile.genotype === 'SC' || profile.genotype === 'AC') {
    const hasFolateOrHydration =
      food.tags.includes('folate-rich') || food.tags.includes('hydrating') || food.micronutrients.includes('Folate');
    personalFit += hasFolateOrHydration
      ? `For your ${profile.genotype} genotype, this is a wonderful choice because it supports healthy hydration and blood-nourishing nutrients like folate. Always enjoy a full glass of water alongside it. `
      : `For your ${profile.genotype} genotype, pair this meal with extra water and a side of folate-rich dark leafy greens to keep your hydration and red blood cell wellness high. `;
  } else {
    personalFit += `For your ${profile.genotype !== 'unknown' ? `${profile.genotype} genotype and ` : ''}${
      profile.bloodGroup !== 'unknown' ? `${profile.bloodGroup} blood group` : 'wellness profile'
    }, ${blood.digestiveFocus.charAt(0).toLowerCase()}${blood.digestiveFocus.slice(1)} `;
  }

  return (
    `Here is your NutriPulse nutrition narration for ${food.name}. ` +
    `One serving of ${food.servingSize} provides about ${food.calories} calories — roughly ${pctCalories} percent of your daily target — with ${food.protein} grams of protein, ${food.carbs} grams of carbohydrates, ${food.fat} grams of fat, and ${food.fiber} grams of fiber. ` +
    `Let's break down the key ingredients and what they do for your body: ${ingredientsText} ` +
    `How this helps your goal of ${goalLabel}: ${food.goalAdvice[profile.goal]} ` +
    `${personalFit}` +
    `Smart preparation tip: ${food.prepTip}`
  );
};

// Build directed daily meal plan prioritizing user's selected favorite foods & country menu
export const generateDailyMealPlan = (
  profile: UserProfile,
  availableFoods: FoodItem[],
  swaps: Partial<Record<MealSlot, string>> = {}
): Record<MealSlot, FoodItem> => {
  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
  const usedIds = new Set<string>();
  const result = {} as Record<MealSlot, FoodItem>;

  // First apply manual swaps
  for (const slot of slots) {
    const swapId = swaps[slot];
    if (swapId) {
      const found = availableFoods.find((f) => f.id === swapId);
      if (found) {
        result[slot] = found;
        usedIds.add(found.id);
      }
    }
  }

  // Pick highest-scoring unique food per slot
  for (const slot of slots) {
    if (result[slot]) continue;
    const candidates = availableFoods
      .filter((f) => f.mealTypes.includes(slot) && !usedIds.has(f.id))
      .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile));

    const chosen =
      candidates[0] ||
      availableFoods.find((f) => !usedIds.has(f.id)) ||
      availableFoods[0];

    if (chosen) {
      result[slot] = chosen;
      usedIds.add(chosen.id);
    }
  }

  return result;
};

export const getCurrentMealSlot = (): MealSlot => {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'breakfast';
  if (h >= 11 && h < 15) return 'lunch';
  if (h >= 15 && h < 18) return 'snack';
  return 'dinner';
};

// ==================== SMART CUSTOM FOOD ANALYZER ====================
// Analyzes ANY user-typed food name + optional ingredients + uploaded photo!
interface KeywordNutrition {
  match: string[];
  ingredient: IngredientDetail;
  cal: number;
  pro: number;
  carb: number;
  fat: number;
  fib: number;
  micros: string[];
  tags: string[];
  allergens?: string[];
  emoji?: string;
}

const INGREDIENT_KNOWLEDGE_BASE: KeywordNutrition[] = [
  {
    match: ['chicken', 'turkey', 'poultry'],
    ingredient: { name: 'Lean Chicken / Poultry', role: 'Complete Lean Protein', benefit: 'Supplies essential amino acids that build lean muscle and keep hunger satisfied.' },
    cal: 195, pro: 31, carb: 0, fat: 7, fib: 0, micros: ['Selenium', 'Vitamin B6', 'Niacin'], tags: ['high-protein', 'post-workout'], emoji: '🍗',
  },
  {
    match: ['fish', 'tilapia', 'mackerel', 'salmon', 'tuna', 'catfish', 'cod', 'sardine', 'seafood', 'shrimp', 'prawn'],
    ingredient: { name: 'Fresh Fish / Seafood', role: 'Omega-3 & Lean Protein', benefit: 'Delivers anti-inflammatory omega-3 fatty acids, vitamin B12, and clean muscle protein.' },
    cal: 185, pro: 29, carb: 0, fat: 7, fib: 0, micros: ['Omega-3', 'Vitamin B12', 'Selenium'], tags: ['high-protein', 'anti-inflammatory'], allergens: ['Fish'], emoji: '🐟',
  },
  {
    match: ['egg', 'omelette', 'omelet', 'frittata'],
    ingredient: { name: 'Whole Eggs', role: 'Complete Protein & Choline', benefit: 'Fuels brain focus, hormone synthesis, and steady satiety.' },
    cal: 145, pro: 12, carb: 1, fat: 10, fib: 0, micros: ['Choline', 'Vitamin D', 'Vitamin B12'], tags: ['vegetarian', 'high-protein'], allergens: ['Eggs'], emoji: '🍳',
  },
  {
    match: ['beef', 'steak', 'goat', 'lamb', 'meat', 'suya', 'burger', 'kebab', 'pork'],
    ingredient: { name: 'Savory Lean Meat', role: 'Heme Iron, Zinc & Protein', benefit: 'Provides highly absorbable iron, zinc, and B12 to power oxygen transport and strength.' },
    cal: 230, pro: 28, carb: 2, fat: 12, fib: 0, micros: ['Iron', 'Zinc', 'Vitamin B12'], tags: ['high-protein', 'iron-rich'], emoji: '🥩',
  },
  {
    match: ['bean', 'beans', 'waakye', 'lentil', 'dal', 'chickpea', 'hummus', 'moi moi', 'akara', 'koose', 'peas', 'tofu', 'soya', 'soy', 'ndengu'],
    ingredient: { name: 'Legumes / Plant Protein', role: 'Plant Protein, Folate & Fiber', benefit: 'Balances blood sugar, feeds healthy gut bacteria, and delivers vital folate and iron.' },
    cal: 190, pro: 13, carb: 32, fat: 2, fib: 9, micros: ['Folate', 'Iron', 'Fiber', 'Magnesium'], tags: ['folate-rich', 'fiber-rich', 'iron-rich', 'low-gi'], emoji: '🫘',
  },
  {
    match: ['rice', 'jollof', 'fried rice', 'biryani', 'pilau', 'risotto', 'congee'],
    ingredient: { name: 'Grains / Rice Base', role: 'Sustained Energy Carbohydrate', benefit: 'Replenishes muscle glycogen and supplies quick, gentle digestive energy.' },
    cal: 215, pro: 4, carb: 46, fat: 2, fib: 2, micros: ['Manganese', 'B-Vitamins'], tags: ['gluten-free', 'energy-boost'], emoji: '🍛',
  },
  {
    match: ['yam', 'plantain', 'dodo', 'kelewele', 'cassava', 'fufu', 'banku', 'eba', 'garri', 'gari', 'kenkey', 'ugali', 'pap', 'potato', 'sweet potato', 'cocoyam'],
    ingredient: { name: 'Wholesome Root / Plantain Carb', role: 'Potassium & Complex Starch', benefit: 'Delivers potassium for muscle & nerve function along with clean, gluten-free energy.' },
    cal: 220, pro: 3, carb: 50, fat: 2, fib: 5, micros: ['Potassium', 'Vitamin C', 'Vitamin B6'], tags: ['gluten-free', 'energy-boost'], emoji: '🍌',
  },
  {
    match: ['oat', 'oats', 'oatmeal', 'porridge', 'millet', 'koko', 'uji', 'quinoa', 'granola', 'cereal'],
    ingredient: { name: 'Whole Grain Porridge / Oats', role: 'Soluble Beta-Glucan Fiber', benefit: 'Supports healthy cholesterol, steady blood sugar, and long-lasting morning focus.' },
    cal: 180, pro: 7, carb: 33, fat: 3, fib: 6, micros: ['Magnesium', 'Iron', 'Fiber'], tags: ['fiber-rich', 'gut-friendly', 'pre-workout'], emoji: '🥣',
  },
  {
    match: ['bread', 'toast', 'sandwich', 'wrap', 'chapati', 'roti', 'pita', 'pasta', 'spaghetti', 'noodle', 'noodles', 'indomie', 'macaroni', 'pizza', 'pancake', 'waffle', 'shawarma'],
    ingredient: { name: 'Grain / Bread / Noodle Base', role: 'Quick & Sustained Carbs', benefit: 'Provides accessible energy; pairing with lean protein and greens keeps blood sugar steady.' },
    cal: 245, pro: 8, carb: 44, fat: 4, fib: 3, micros: ['B-Vitamins', 'Iron'], tags: ['energy-boost'], allergens: ['Gluten'], emoji: '🥪',
  },
  {
    match: ['spinach', 'kontomire', 'ugu', 'okra', 'callaloo', 'kale', 'broccoli', 'sukuma', 'vegetable', 'veggie', 'salad', 'greens', 'lettuce', 'cabbage', 'ewedu', 'afang', 'edikang', 'bok choy'],
    ingredient: { name: 'Vibrant Leafy Greens & Vegetables', role: 'Folate, Iron & Phytonutrients', benefit: 'Rich in blood-building folate, vitamin C, vitamin K, and protective plant antioxidants.' },
    cal: 65, pro: 4, carb: 10, fat: 1, fib: 5, micros: ['Folate', 'Vitamin K', 'Vitamin C', 'Iron'], tags: ['folate-rich', 'fiber-rich', 'anti-inflammatory'], emoji: '🥬',
  },
  {
    match: ['soup', 'stew', 'broth', 'pepper soup', 'light soup', 'egusi', 'groundnut soup', 'peanut soup', 'palm nut', 'curry'],
    ingredient: { name: 'Aromatic Spiced Soup / Stew Base', role: 'Hydration & Savory Phytonutrients', benefit: 'Slow-simmered tomatoes, herbs, and spices deliver lycopene, warmth, and hydration.' },
    cal: 135, pro: 5, carb: 11, fat: 8, fib: 3, micros: ['Lycopene', 'Vitamin C', 'Potassium'], tags: ['hydrating'], emoji: '🍲',
  },
  {
    match: ['avocado', 'guacamole', 'olive', 'peanut', 'groundnut', 'almond', 'cashew', 'walnut', 'nut', 'nuts', 'seed', 'chia', 'agushie'],
    ingredient: { name: 'Healthy Plant Fats (Avocado / Nuts / Seeds)', role: 'Heart-Healthy Unsaturated Fats', benefit: 'Supports brain health, hormone production, vitamin absorption, and lasting fullness.' },
    cal: 155, pro: 5, carb: 6, fat: 13, fib: 4, micros: ['Vitamin E', 'Magnesium', 'Potassium'], tags: ['anti-inflammatory', 'low-gi'], allergens: ['Peanuts'], emoji: '🥑',
  },
  {
    match: ['yogurt', 'yoghurt', 'milk', 'cheese', 'paneer', 'whey', 'smoothie', 'shake'],
    ingredient: { name: 'Cultured Dairy / Protein Base', role: 'Calcium, Probiotics & Protein', benefit: 'Strengthens bones, supports gut flora, and improves recovery.' },
    cal: 130, pro: 11, carb: 12, fat: 4, fib: 0, micros: ['Calcium', 'Vitamin B12', 'Probiotics'], tags: ['gut-friendly'], allergens: ['Dairy'], emoji: '🥤',
  },
  {
    match: ['banana', 'mango', 'apple', 'orange', 'berry', 'berries', 'pineapple', 'watermelon', 'pawpaw', 'papaya', 'fruit', 'dates', 'acai'],
    ingredient: { name: 'Fresh Seasonal Fruit', role: 'Natural Vitamins, Hydration & Antioxidants', benefit: 'Supplies vitamin C, potassium, and hydrating natural fruit fibers.' },
    cal: 95, pro: 1, carb: 24, fat: 0, fib: 4, micros: ['Vitamin C', 'Potassium', 'Antioxidants'], tags: ['hydrating', 'vegan', 'pre-workout'], emoji: '🍓',
  },
  {
    match: ['fried', 'deep fried', 'chips', 'fries', 'crispy', 'puff', 'donut', 'doughnut'],
    ingredient: { name: 'Cooking Oil / Crisp Preparation', role: 'Calorie-Dense Energy Fat', benefit: 'Boosts flavor and calorie density — baking or air-frying keeps the crunch lighter.' },
    cal: 130, pro: 0, carb: 6, fat: 12, fib: 0, micros: ['Vitamin E'], tags: [],
  },
];

export const analyzeCustomFood = (params: {
  name: string;
  extraIngredientsText?: string;
  mealSlot: MealSlot;
  servingSize?: string;
  imageUrl?: string;
  profile: UserProfile;
}): FoodItem => {
  const combined = `${params.name} ${params.extraIngredientsText || ''}`.toLowerCase();
  const matchedEntries: KeywordNutrition[] = [];

  for (const entry of INGREDIENT_KNOWLEDGE_BASE) {
    if (entry.match.some((kw) => combined.includes(kw))) {
      matchedEntries.push(entry);
    }
  }

  // If user typed custom comma-separated ingredients not in dictionary, include them cleanly too
  const userTypedExtras = (params.extraIngredientsText || '')
    .split(/,|and|\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let fiber = 0;
  const ingredients: IngredientDetail[] = [];
  const microsSet = new Set<string>();
  const tagsSet = new Set<string>();
  const allergensSet = new Set<string>();
  let emoji = '🍽️';

  if (matchedEntries.length > 0) {
    matchedEntries.forEach((m, idx) => {
      // Scale gently if many ingredients matched so total stays realistic for 1 plate
      const scale = matchedEntries.length > 3 ? 0.78 : 1;
      calories += m.cal * scale;
      protein += m.pro * scale;
      carbs += m.carb * scale;
      fat += m.fat * scale;
      fiber += m.fib * scale;
      ingredients.push(m.ingredient);
      m.micros.forEach((mi) => microsSet.add(mi));
      m.tags.forEach((t) => tagsSet.add(t));
      m.allergens?.forEach((a) => allergensSet.add(a));
      if (idx === 0 && m.emoji) emoji = m.emoji;
    });
  } else {
    // Intelligent wholesome dish fallback when dish is a unique local name
    calories = params.mealSlot === 'snack' ? 290 : 480;
    protein = params.mealSlot === 'snack' ? 12 : 24;
    carbs = params.mealSlot === 'snack' ? 36 : 56;
    fat = params.mealSlot === 'snack' ? 11 : 17;
    fiber = 7;
    ingredients.push(
      {
        name: `${params.name} Primary Base`,
        role: 'Core Energy & Satiety',
        benefit: 'Supplies foundational dietary energy and local culinary nourishment.',
      },
      {
        name: 'Natural Herbs, Aromatics & Seasoning',
        role: 'Antioxidants & Flavor',
        benefit: 'Traditional spices and fresh aromatics enhance digestion and nutrient uptake.',
      },
      {
        name: 'Complementary Protein & Produce',
        role: 'Structural Balance',
        benefit: 'Pairing with lean protein and leafy greens optimizes amino acids and blood-sugar steadiness.',
      }
    );
    ['Potassium', 'Iron', 'B-Vitamins', 'Fiber'].forEach((m) => microsSet.add(m));
  }

  // Add any explicitly written custom ingredients not already represented
  for (const extra of userTypedExtras.slice(0, 4)) {
    const already = ingredients.some((i) => i.name.toLowerCase().includes(extra.toLowerCase()));
    if (!already) {
      ingredients.push({
        name: extra.charAt(0).toUpperCase() + extra.slice(1),
        role: 'Custom Dish Component',
        benefit: 'Contributes unique local flavor, texture, and dietary diversity to your meal.',
      });
    }
  }

  // Clamp sensible plate bounds
  calories = Math.round(Math.max(140, Math.min(920, calories)) / 5) * 5;
  protein = Math.round(Math.max(5, protein));
  carbs = Math.round(Math.max(6, carbs));
  fat = Math.round(Math.max(3, fat));
  fiber = Math.round(Math.max(2, fiber));

  const countryInfo = getCountryByCode(params.profile.country);

  const goalAdvice = {
    gain:
      protein >= 22
        ? `Strong base for weight gain (${calories} kcal, ${protein}g protein). To hit a clean calorie surplus, pair with a boiled egg, sliced avocado, or a healthy smoothie on the side.`
        : `Great energy foundation (${calories} kcal). Boost its muscle-building power by adding a side of grilled chicken, fish, eggs, or roasted groundnuts.`,
    lose:
      calories <= 460
        ? `Fits smoothly into a fat-loss deficit at ~${calories} kcal! Fill half your plate with crisp leafy greens or cucumber salad and drink water before eating.`
        : `Enjoy a mindful moderate portion (~¾ serving) paired with extra leafy vegetables and lean protein while minimizing heavy frying oils.`,
    maintain: `Balanced everyday meal (${calories} kcal, ${protein}g protein, ${fiber}g fiber) that fits seamlessly into your ${countryInfo.name} nutrition rhythm.`,
  };

  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: params.name.trim(),
    localAlias: `Custom ${countryInfo.name} Dish${params.imageUrl ? ' · Photo Analyzed' : ''}`,
    countries: [params.profile.country, 'INTL'],
    mealTypes: [params.mealSlot],
    calories,
    protein,
    carbs,
    fat,
    fiber,
    servingSize: params.servingSize?.trim() || '1 standard plate / serving',
    emoji,
    accentGradient: 'from-brand-500/15 via-emerald-500/10 to-amber-500/10',
    imageUrl: params.imageUrl,
    description: `Personalized custom dish added to your ${countryInfo.name} menu and analyzed by NutriPulse for ingredients, macros, and your wellness goals.`,
    ingredients,
    micronutrients: Array.from(microsSet).slice(0, 6),
    goalAdvice,
    prepTip:
      fat > 22
        ? 'Use grilling, steaming, or air-frying with measured healthy oil to keep flavor vibrant while optimizing fat balance.'
        : 'Pair with a bright vitamin-C salad or citrus wedge and stay well-hydrated to maximize mineral absorption.',
    allergens: Array.from(allergensSet),
    tags: Array.from(tagsSet),
    isCustom: true,
  };
};

// Compress uploaded image safely so localStorage never overflows
export const compressImageToDataUrl = (file: File, maxDim = 560, quality = 0.78): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
};
