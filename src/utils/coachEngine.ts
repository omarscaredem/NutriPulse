import {
  CoachMessage,
  FoodItem,
  MealLogEntry,
  MealSlot,
  NutritionTargets,
  UserProfile,
} from '../types';
import { getCountryByCode } from '../data/countries';
import { GYM_METHODS } from '../data/gymMethods';
import {
  analyzeCustomFood,
  GENOTYPE_GUIDANCE,
  getBloodGroupGuidance,
  getCurrentMealSlot,
  scoreFoodForUser,
} from './healthEngine';

export interface CoachResponsePayload {
  message: CoachMessage;
  logMeal?: { food: FoodItem; slot: MealSlot };
  logWaterMl?: number;
  newCustomFood?: FoodItem;
}

export const createWelcomeCoachMessage = (
  profile: UserProfile,
  targets: NutritionTargets,
  countryFoods: FoodItem[]
): CoachMessage => {
  const country = getCountryByCode(profile.country);
  const slot = getCurrentMealSlot();
  const goalPhrase =
    profile.goal === 'gain'
      ? 'gain healthy weight & lean muscle'
      : profile.goal === 'lose'
      ? 'lose weight steadily without starving'
      : 'maintain a strong, balanced diet';

  const topPicks = [...countryFoods]
    .filter((f) => f.mealTypes.includes(slot))
    .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile))
    .slice(0, 2);

  const pickNames = topPicks.map((p) => p.name).join(' or ');

  return {
    id: `coach-welcome-${Date.now()}`,
    role: 'coach',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    text:
      `Hello ${profile.name || 'friend'}! I'm your NutriPulse Nutrition Concierge — ready whenever you need meal direction.\n\n` +
      `Your **${country.name}** blueprint is calibrated to **${goalPhrase}**: **${targets.dailyCalories} kcal/day** (${targets.proteinGrams}g protein · ${targets.carbsGrams}g carbs · ${targets.fatGrams}g fat) and **${targets.waterLiters}L daily hydration** for your ${profile.genotype !== 'unknown' ? `${profile.genotype} genotype` : 'wellness profile'}.\n\n` +
      `For **${slot}** right now, I direct you toward **${pickNames || 'a balanced local plate'}**. Tell me what you ate, drop a meal photo, or ask what to eat next.`,
    recommendedFoodIds: topPicks.map((p) => p.id),
    quickReplies: [
      'What should I eat right now?',
      'Build my full meal plan today',
      `How does my ${profile.genotype !== 'unknown' ? profile.genotype : ''} genotype & ${profile.bloodGroup !== 'unknown' ? profile.bloodGroup : ''} blood group affect my diet?`,
      'Give me a gym workout today',
      'I drank 500ml water',
    ],
  };
};

export const generateCoachReply = (params: {
  userText: string;
  attachedImageUrl?: string;
  profile: UserProfile;
  targets: NutritionTargets;
  allFoods: FoodItem[];
  countryFoods: FoodItem[];
  todayLogs: MealLogEntry[];
  todayWaterMl: number;
}): CoachResponsePayload => {
  const {
    userText,
    attachedImageUrl,
    profile,
    targets,
    allFoods,
    countryFoods,
    todayLogs,
    todayWaterMl,
  } = params;

  const lower = userText.toLowerCase().trim();
  const country = getCountryByCode(profile.country);
  const consumedCal = todayLogs.reduce((s, m) => s + m.calories, 0);
  const consumedPro = todayLogs.reduce((s, m) => s + m.protein, 0);
  const remainingCal = targets.dailyCalories - consumedCal;
  const remainingPro = Math.max(0, targets.proteinGrams - consumedPro);
  const waterL = (todayWaterMl / 1000).toFixed(2);
  const slot = getCurrentMealSlot();
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // 1. User uploaded a food photo in chat
  if (attachedImageUrl) {
    const cleanName =
      userText.trim().length > 2
        ? userText.trim().replace(/^(i ate|i just ate|eating|had|this is|analyze)\s+/i, '')
        : `${country.name} Home-Cooked Plate`;
    const analyzed = analyzeCustomFood({
      name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
      extraIngredientsText: userText,
      mealSlot: slot,
      imageUrl: attachedImageUrl,
      profile,
    });

    const ingList = analyzed.ingredients
      .slice(0, 4)
      .map((i) => `• **${i.name}** (${i.role}): ${i.benefit}`)
      .join('\n');

    return {
      newCustomFood: analyzed,
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        text:
          `Photo analyzed for **${analyzed.name}**.\n\n` +
          `**Nutrition Estimate:** ~${analyzed.calories} kcal · ${analyzed.protein}g protein · ${analyzed.carbs}g carbs · ${analyzed.fat}g fat · ${analyzed.fiber}g fiber\n\n` +
          `**Key Ingredients & Benefits:**\n${ingList}\n\n` +
          `**Goal Direction (${profile.goal}):** ${analyzed.goalAdvice[profile.goal]}\n\n` +
          `Saved to your menu — tap **Narrate** to hear the spoken ingredient breakdown or **Log** below.`,
        recommendedFoodIds: [analyzed.id],
        quickReplies: ['What should I eat next?', 'Check my progress today', 'Give me a gym workout today'],
      },
    };
  }

  // 2. Water logging
  if (/(drank|drink|water|hydrate|glass|ml|liter|litre)/i.test(lower) && /(drank|log|had|just|add|plus|\d)/i.test(lower)) {
    const mlMatch = lower.match(/(\d{2,4})\s*ml/);
    const glassMatch = lower.match(/(\d)\s*(glass|cup|bottle)/);
    const literMatch = lower.match(/(\d(\.\d)?)\s*(l|liter|litre)/);
    let addedMl = 350;
    if (mlMatch) addedMl = Math.min(2000, parseInt(mlMatch[1], 10));
    else if (literMatch) addedMl = Math.min(2000, Math.round(parseFloat(literMatch[1]) * 1000));
    else if (glassMatch) addedMl = Math.min(2000, parseInt(glassMatch[1], 10) * 250);

    const newTotalL = ((todayWaterMl + addedMl) / 1000).toFixed(2);
    const remainingWater = Math.max(0, targets.waterLiters - (todayWaterMl + addedMl) / 1000).toFixed(2);
    return {
      logWaterMl: addedMl,
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        text:
          `Hydration updated — logged **+${addedMl}ml of water** into your 3D Liquid Vessel.\n\n` +
          `**Daily Total:** **${newTotalL}L / ${targets.waterLiters}L**` +
          (Number(remainingWater) > 0
            ? ` (${remainingWater}L remaining for your ${profile.genotype !== 'unknown' ? `${profile.genotype}-calibrated ` : ''}target).`
            : ` — daily target achieved!`),
        quickReplies: ['What should I eat right now?', 'Build my full meal plan today'],
      },
    };
  }

  // 3. Logging a meal via natural language
  if (/^(i ate|i just ate|i had|just had|log |ate |eating )/i.test(lower)) {
    const query = lower
      .replace(/^(i ate|i just ate|i had|just had|log |ate |eating )\s*/i, '')
      .replace(/\b(for breakfast|for lunch|for dinner|for snack|today|now)\b/gi, '')
      .trim();

    const matched =
      allFoods.find((f) => f.name.toLowerCase().includes(query) && query.length > 2) ||
      allFoods.find((f) =>
        query
          .split(/\s+/)
          .filter((w) => w.length > 3)
          .some((w) => f.name.toLowerCase().includes(w) || (f.localAlias || '').toLowerCase().includes(w))
      );

    if (matched) {
      const newRemCal = remainingCal - matched.calories;
      return {
        logMeal: { food: matched, slot },
        message: {
          id: `coach-${Date.now()}`,
          role: 'coach',
          timestamp: nowStr,
          loggedFoodName: matched.name,
          text:
            `Logged **${matched.name}** (${matched.calories} kcal · ${matched.protein}g protein) to your **${slot}** diary.\n\n` +
            `**Goal Coaching:** ${matched.goalAdvice[profile.goal]}\n\n` +
            `**Remaining Today:** **${Math.max(0, newRemCal)} kcal**` +
            (newRemCal < 0 ? ` (${Math.abs(newRemCal)} kcal above target — keep your next plate light and protein-rich, or complete a 20-minute incline walk).` : '.'),
          recommendedFoodIds: [matched.id],
          quickReplies: ['What should I eat next?', 'I drank 500ml water', 'Give me a gym workout today'],
        },
      };
    }

    if (query.length > 2) {
      const analyzed = analyzeCustomFood({
        name: query.charAt(0).toUpperCase() + query.slice(1),
        mealSlot: slot,
        profile,
      });
      return {
        newCustomFood: analyzed,
        logMeal: { food: analyzed, slot },
        message: {
          id: `coach-${Date.now()}`,
          role: 'coach',
          timestamp: nowStr,
          loggedFoodName: analyzed.name,
          text:
            `Analyzed and logged **${analyzed.name}** (~${analyzed.calories} kcal · ${analyzed.protein}g protein · ${analyzed.carbs}g carbs) to your diary.\n\n` +
            `**Goal Fit:** ${analyzed.goalAdvice[profile.goal]}\n\n` +
            `Tap **Narrate** on the card below to hear every ingredient explained aloud.`,
          recommendedFoodIds: [analyzed.id],
          quickReplies: ['What should I eat next?', 'Build my full meal plan today'],
        },
      };
    }
  }

  // 4. Genotype & Blood group education
  if (/(genotype|blood group|blood type|\baa\b|\bas\b|\bss\b|\bsc\b|\bac\b|sickle)/i.test(lower)) {
    const geno = GENOTYPE_GUIDANCE[profile.genotype];
    const blood = getBloodGroupGuidance(profile.bloodGroup);
    const folateFoods = countryFoods
      .filter((f) => f.tags.includes('folate-rich') || f.tags.includes('hydrating'))
      .slice(0, 3);

    return {
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        text:
          `Your personalized biological nutrition dossier:\n\n` +
          `**Genotype — ${geno.title}**\n${geno.summary}\n` +
          `• **Priority Nutrients:** ${geno.keyNutrients.join(', ')}\n` +
          `• **Hydration Target:** ${targets.waterLiters}L/day\n` +
          `• **Gym Pacing:** ${geno.gymSafetyTip}\n\n` +
          `**${blood.headline}**\n${blood.digestiveFocus}\n` +
          `• ${blood.pairingTips[0]}\n\n` +
          `**Top ${country.name} Dishes for Your Profile:**`,
        recommendedFoodIds: folateFoods.map((f) => f.id),
        quickReplies: ['What should I eat right now?', 'Give me a gym workout today', 'Build my full meal plan today'],
      },
    };
  }

  // 5. Full Meal Plan Today
  if (/(meal plan|full plan|whole day|today's plan|schedule|menu for today)/i.test(lower)) {
    const slots: MealSlot[] = ['breakfast', 'lunch', 'snack', 'dinner'];
    const used = new Set<string>();
    const chosen: FoodItem[] = [];
    const lines: string[] = [];

    for (const s of slots) {
      const pick =
        countryFoods
          .filter((f) => f.mealTypes.includes(s) && !used.has(f.id))
          .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile))[0] ||
        countryFoods[0];
      if (pick) {
        used.add(pick.id);
        chosen.push(pick);
        lines.push(`• **${s.toUpperCase()}:** ${pick.name} (${pick.calories} kcal · ${pick.protein}g protein)`);
      }
    }

    const totalPlanCal = chosen.reduce((s, f) => s + f.calories, 0);
    return {
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        text:
          `Your curated **${country.name} Full-Day Plan** for **${
            profile.goal === 'gain' ? 'Lean Weight Gain' : profile.goal === 'lose' ? 'Precision Fat Loss' : 'Optimal Balance'
          }**:\n\n` +
          `${lines.join('\n')}\n\n` +
          `**Plan Total:** ~${totalPlanCal} kcal (Target: ${targets.dailyCalories} kcal)` +
          (profile.goal === 'gain' && totalPlanCal < targets.dailyCalories - 150
            ? ` — add a Protein Smoothie or extra egg & avocado to cleanly hit your surplus.`
            : profile.goal === 'lose' && totalPlanCal > targets.dailyCalories + 120
            ? ` — trim carb sides by ~20% and double leafy greens to keep fat loss effortless.`
            : ` — tightly dialed to your daily energy ring.`),
        recommendedFoodIds: chosen.map((c) => c.id),
        quickReplies: ['What should I eat right now?', 'Give me a gym workout today', 'I drank 500ml water'],
      },
    };
  }

  // 6. Gym / Workout guidance
  if (/(gym|workout|exercise|train|muscle|belly fat|abs|cardio|lift|pre-workout|post-workout)/i.test(lower)) {
    const bestMethod = GYM_METHODS.find((m) => m.bestFor.includes(profile.goal)) || GYM_METHODS[0];
    const isCareGenotype = profile.genotype === 'SS' || profile.genotype === 'SC' || profile.genotype === 'AS';
    const postWorkoutFoods = countryFoods
      .filter((f) => f.protein >= 24)
      .sort((a, b) => b.protein - a.protein)
      .slice(0, 2);

    return {
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        recommendedGymMethodId: bestMethod.id,
        recommendedFoodIds: postWorkoutFoods.map((f) => f.id),
        text:
          `**Recommended Gym Method:** **${bestMethod.name}**\n` +
          `${bestMethod.tagline} (${bestMethod.weeklySchedule} · ~${bestMethod.sessionDurationMin} min)\n\n` +
          `**Science Focus:** ${bestMethod.scienceSummary}\n` +
          `**Genotype & Recovery Protocol:** ${
            isCareGenotype ? GENOTYPE_GUIDANCE[profile.genotype].gymSafetyTip : bestMethod.genotypeCaution
          }\n\n` +
          `**Top Post-Workout ${country.name} Recovery Plates:**`,
        quickReplies: ['What should I eat right now?', 'Build my full meal plan today', 'I drank 500ml water'],
      },
    };
  }

  // 7. Cravings / Hungry
  if (/(hungry|craving|snack|sweet|late|night|starving)/i.test(lower)) {
    const snacks = countryFoods
      .filter((f) => f.mealTypes.includes('snack') || f.calories <= 420)
      .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile))
      .slice(0, 2);

    return {
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        recommendedFoodIds: snacks.map((s) => s.id),
        text:
          `Drink one 300ml glass of water first — mild dehydration frequently mimics hunger.\n\n` +
          `You have **${Math.max(0, remainingCal)} kcal** and **${remainingPro}g protein** remaining today. Reach for one of these high-satiety options aligned with your **${profile.goal}** goal:`,
        quickReplies: ['Log 300ml water', 'What should I eat right now?', 'Build my full meal plan today'],
      },
    };
  }

  // 8. Progress check
  if (/(progress|remaining|how am i|status|summary|left today|macros)/i.test(lower)) {
    return {
      message: {
        id: `coach-${Date.now()}`,
        role: 'coach',
        timestamp: nowStr,
        text:
          `Live Telemetry Check-In for ${profile.name || 'You'}:\n\n` +
          `• **Calories:** ${consumedCal} / ${targets.dailyCalories} kcal (${remainingCal >= 0 ? `${remainingCal} kcal left` : `${Math.abs(remainingCal)} kcal over`})\n` +
          `• **Protein:** ${consumedPro} / ${targets.proteinGrams}g (${remainingPro}g remaining)\n` +
          `• **Hydration:** ${waterL}L / ${targets.waterLiters}L\n` +
          `• **Meals Logged:** ${todayLogs.length}\n\n` +
          `${
            remainingPro > 30
              ? `Next priority: choose a 25–40g protein ${country.name} dish to stay right on pace.`
              : `Protein pace is strong — stay steady on hydration and colorful vegetables.`
          }`,
        quickReplies: ['What should I eat right now?', 'I drank 500ml water', 'Give me a gym workout today'],
      },
    };
  }

  // 9. Default / "What should I eat right now?"
  const targetedSlot: MealSlot = lower.includes('breakfast')
    ? 'breakfast'
    : lower.includes('lunch')
    ? 'lunch'
    : lower.includes('dinner')
    ? 'dinner'
    : lower.includes('snack')
    ? 'snack'
    : slot;

  const ranked = [...countryFoods]
    .filter((f) => f.mealTypes.includes(targetedSlot))
    .sort((a, b) => scoreFoodForUser(b, profile) - scoreFoodForUser(a, profile));

  const best = ranked.slice(0, 2);
  const top = best[0] || countryFoods[0];

  return {
    message: {
      id: `coach-${Date.now()}`,
      role: 'coach',
      timestamp: nowStr,
      recommendedFoodIds: best.map((f) => f.id),
      text:
        `For **${targetedSlot}** right now, you have **${Math.max(0, remainingCal)} kcal** and **${remainingPro}g protein** remaining.\n\n` +
        `**Top Recommendation:** **${top.name}** (${top.calories} kcal · ${top.protein}g protein · ${top.fiber}g fiber)\n` +
        `**Why It Fits You:** ${top.goalAdvice[profile.goal]}\n` +
        `**Prep Tip:** ${top.prepTip}\n\n` +
        `Tap **Narrate** to hear the spoken ingredient breakdown or **Log** directly — or type "I ate ..." anytime.`,
      quickReplies: [
        'Build my full meal plan today',
        'Check my progress today',
        'I drank 500ml water',
        'Give me a gym workout today',
      ],
    },
  };
};
