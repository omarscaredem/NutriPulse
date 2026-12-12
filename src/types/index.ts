export type Genotype = 'AA' | 'AS' | 'SS' | 'AC' | 'SC' | 'unknown';

export type BloodGroup = 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'unknown';

export type DietGoal = 'gain' | 'lose' | 'maintain';

export type BiologicalSex = 'male' | 'female' | 'unspecified';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';

export type BodyFrame = 'lean' | 'athletic' | 'average' | 'curvy' | 'broad';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type AppTab = 'dashboard' | 'menu' | 'coach' | 'gym' | 'profile';

export type CountryCode =
  | 'GH'
  | 'NG'
  | 'KE'
  | 'ZA'
  | 'US'
  | 'GB'
  | 'IN'
  | 'JP'
  | 'MX'
  | 'IT'
  | 'BR'
  | 'JM'
  | 'LB'
  | 'CN'
  | 'INTL';

export interface CountryProfile {
  code: CountryCode;
  name: string;
  flag: string;
  region: string;
  culinaryStyle: string;
  climateHydrationNote: string;
  signatureStaples: string[];
}

export interface UserProfile {
  name: string;
  photoDataUrl?: string;
  entryMode: 'both' | 'photo' | 'metrics';
  bodyFrame: BodyFrame;
  weightKg: number;
  heightCm: number;
  targetWeightKg?: number;
  age: number;
  sex: BiologicalSex;
  activityLevel: ActivityLevel;
  genotype: Genotype;
  bloodGroup: BloodGroup;
  country: CountryCode;
  allergies: string[];
  dietaryPreferences: string[];
  healthConditions: string[];
  sleepHours: number;
  goal: DietGoal;
  favoriteFoodIds: string[];
  onboardingComplete: boolean;
  createdAt: string;
}

export interface IngredientDetail {
  name: string;
  role: string;
  benefit: string;
}

export interface FoodItem {
  id: string;
  name: string;
  localAlias?: string;
  countries: CountryCode[];
  mealTypes: MealSlot[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  servingSize: string;
  emoji: string;
  accentGradient: string;
  imageUrl?: string;
  description: string;
  ingredients: IngredientDetail[];
  micronutrients: string[];
  goalAdvice: {
    gain: string;
    lose: string;
    maintain: string;
  };
  prepTip: string;
  allergens: string[];
  tags: string[];
  isCustom?: boolean;
}

export interface MealLogEntry {
  id: string;
  foodId: string;
  foodName: string;
  mealSlot: MealSlot;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  imageUrl?: string;
  emoji: string;
  loggedAt: string;
  dateKey: string; // YYYY-MM-DD
}

export interface WeightLogEntry {
  id: string;
  dateKey: string;
  weightKg: number;
  note?: string;
}

export interface ProgressPhoto {
  id: string;
  dateKey: string;
  photoDataUrl: string;
  weightKg?: number;
  caption?: string;
}

export interface WorkoutLogEntry {
  id: string;
  dateKey: string;
  methodId: string;
  title: string;
  durationMinutes: number;
  caloriesBurned: number;
  completedExercises: number;
  loggedAt: string;
}

export interface NutritionTargets {
  bmi: number;
  bmiCategory: string;
  healthyWeightRangeKg: [number, number];
  bmr: number;
  tdee: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  waterLiters: number;
  weeklyPaceLabel: string;
}

export interface GenotypeGuidance {
  code: Genotype;
  title: string;
  badgeColor: string;
  summary: string;
  hydrationBoostLiters: number;
  keyNutrients: string[];
  recommendedFoodTags: string[];
  gymSafetyTip: string;
  nutritionTips: string[];
}

export interface BloodGroupGuidance {
  group: BloodGroup;
  headline: string;
  digestiveFocus: string;
  pairingTips: string[];
  wellnessNotes: string[];
}

export interface GymExercise {
  id: string;
  name: string;
  muscleGroup: 'Full Body' | 'Chest' | 'Back' | 'Legs & Glutes' | 'Shoulders & Arms' | 'Core' | 'Conditioning';
  equipment: 'Gym Equipment' | 'Dumbbells' | 'Bodyweight';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  caloriesPerMin: number;
  setsByGoal: {
    gain: string;
    lose: string;
    maintain: string;
  };
  restSecondsByGoal: {
    gain: number;
    lose: number;
    maintain: number;
  };
  steps: string[];
  breathingCue: string;
  genotypeAdaptation: string;
}

export interface GymMethod {
  id: string;
  name: string;
  tagline: string;
  bestFor: DietGoal[];
  weeklySchedule: string;
  sessionDurationMin: number;
  intensity: 'Low-Moderate' | 'Moderate' | 'Moderate-High' | 'High';
  accentColor: string;
  scienceSummary: string;
  progressionRule: string;
  genotypeCaution: string;
  exerciseIds: string[];
}

export interface CoachMessage {
  id: string;
  role: 'coach' | 'user';
  text: string;
  timestamp: string;
  imageUrl?: string;
  recommendedFoodIds?: string[];
  loggedFoodName?: string;
  quickReplies?: string[];
  recommendedGymMethodId?: string;
}

export interface AppState {
  profile: UserProfile;
  customFoods: FoodItem[];
  mealLogs: MealLogEntry[];
  waterByDate: Record<string, number>; // ml
  weightLogs: WeightLogEntry[];
  progressPhotos: ProgressPhoto[];
  workoutLogs: WorkoutLogEntry[];
  coachMessages: CoachMessage[];
  darkMode: boolean;
  autoNarrate: boolean;
  swappedPlanByDate: Record<string, Partial<Record<MealSlot, string>>>;
}
