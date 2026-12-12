import { FoodItem, GymMethod } from '../types';

const IMG_BASE =
  typeof window !== 'undefined' && window.location.protocol === 'file:'
    ? './public/images'
    : '/images';

const img = (file: string) => `${IMG_BASE}/${file}`;

export const STUDIO_3D_ASSETS = {
  heroWellness: img('hero-3d-wellness.jpg'),
  goalGain: img('goal-3d-gain.jpg'),
  coachOrb: img('coach-3d-orb.jpg'),
};

export const FOOD_PHOTO_MAP: Record<string, string> = {
  // Ghana
  'gh-waakye': img('food-waakye.jpg'),
  'gh-banku-tilapia': img('food-tilapia.jpg'),
  'gh-kontomire-yam': img('food-leafy-stew.jpg'),
  'gh-red-red': img('food-beans-plantain.jpg'),
  'gh-fufu-light-soup': img('food-herbal-soup.jpg'),
  'gh-hausa-koko-koose': img('food-oatmeal-bowl.jpg'),
  'gh-kelewele-groundnuts': img('food-beans-plantain.jpg'),
  // Nigeria
  'ng-jollof-chicken': img('food-jollof.jpg'),
  'ng-moi-moi': img('food-beans-plantain.jpg'),
  'ng-egusi-swallow': img('food-leafy-stew.jpg'),
  'ng-catfish-peppersoup': img('food-herbal-soup.jpg'),
  'ng-okra-soup': img('food-leafy-stew.jpg'),
  'ng-suya-bowl': img('food-suya-grill.jpg'),
  // Kenya
  'ke-ugali-sukuma': img('food-githeri.jpg'),
  'ke-githeri': img('food-githeri.jpg'),
  'ke-uji-millet': img('food-oatmeal-bowl.jpg'),
  'ke-ndengu-chapati': img('food-indian-dal.jpg'),
  // South Africa
  'za-pap-chakalaka': img('food-jollof.jpg'),
  'za-samp-beans': img('food-githeri.jpg'),
  'za-grilled-snoek': img('food-tilapia.jpg'),
  'za-biltong-bowl': img('food-suya-grill.jpg'),
  // USA
  'us-chicken-quinoa': img('food-chicken-quinoa.jpg'),
  'us-salmon-sweet-potato': img('food-salmon-plate.jpg'),
  'us-avocado-egg-toast': img('food-avocado-eggs.jpg'),
  'us-oatmeal-pb-banana': img('food-oatmeal-bowl.jpg'),
  'us-greek-yogurt-parfait': img('food-yogurt-berries.jpg'),
  // UK
  'gb-jacket-tuna': img('food-jacket-potato.jpg'),
  'gb-lentil-soup': img('food-minestrone.jpg'),
  'gb-lean-english': img('food-avocado-eggs.jpg'),
  // India
  'in-dal-tadka-rice': img('food-indian-dal.jpg'),
  'in-palak-paneer-roti': img('food-palak-paneer.jpg'),
  'in-tandoori-chicken': img('food-tandoori.jpg'),
  'in-poha-peanuts': img('food-indian-dal.jpg'),
  // Japan
  'jp-salmon-teriyaki': img('food-japanese-bento.jpg'),
  'jp-miso-tofu-soba': img('food-miso-soba.jpg'),
  'jp-yakitori-bowl': img('food-suya-grill.jpg'),
  // Mexico
  'mx-chicken-fajita-bowl': img('food-mexican-bowl.jpg'),
  'mx-huevos-rancheros': img('food-avocado-eggs.jpg'),
  'mx-fish-tacos': img('food-fish-tacos.jpg'),
  // Italy
  'it-minestrone-beans': img('food-minestrone.jpg'),
  'it-caprese-chicken-pasta': img('food-italian-pasta.jpg'),
  'it-spinach-frittata': img('food-avocado-eggs.jpg'),
  // Brazil
  'br-feijoada-light': img('food-githeri.jpg'),
  'br-acai-bowl': img('food-acai-bowl.jpg'),
  'br-tapioca-egg': img('food-avocado-eggs.jpg'),
  // Jamaica
  'jm-jerk-chicken-rice': img('food-jerk-chicken.jpg'),
  'jm-ackee-saltfish': img('food-tilapia.jpg'),
  'jm-ital-stew': img('food-leafy-stew.jpg'),
  // Lebanon
  'lb-shawarma-plate': img('food-shawarma-plate.jpg'),
  'lb-ful-medames': img('food-shawarma-plate.jpg'),
  'lb-mujadara': img('food-indian-dal.jpg'),
  // China
  'cn-ginger-fish-bokchoy': img('food-tilapia.jpg'),
  'cn-chicken-broccoli': img('food-asian-stirfry.jpg'),
  'cn-egg-congee': img('food-oatmeal-bowl.jpg'),
  // Universal
  'uni-green-protein-smoothie': img('food-green-smoothie.jpg'),
  'uni-boiled-eggs-fruit': img('food-avocado-eggs.jpg'),
};

export const GYM_PHOTO_MAP: Record<string, string> = {
  'progressive-overload': img('gym-hypertrophy.jpg'),
  'metabolic-fat-burn': img('gym-fatburn.jpg'),
  'functional-strength': img('gym-functional.jpg'),
  'calisthenics-home': img('gym-calisthenics.jpg'),
  'superset-sculpt': img('gym-superset.jpg'),
  'mobility-recovery': img('gym-mobility.jpg'),
};

export const getFoodPhoto = (food: Pick<FoodItem, 'id' | 'name' | 'imageUrl'>): string => {
  if (food.imageUrl) return food.imageUrl;
  if (FOOD_PHOTO_MAP[food.id]) return FOOD_PHOTO_MAP[food.id];

  const lower = food.name.toLowerCase();
  if (/waakye/.test(lower)) return img('food-waakye.jpg');
  if (/jollof/.test(lower)) return img('food-jollof.jpg');
  if (/salmon/.test(lower)) return img('food-salmon-plate.jpg');
  if (/tilapia|mackerel|fish|catfish|snoek|seafood/.test(lower)) return img('food-tilapia.jpg');
  if (/kontomire|ugu|egusi|spinach|okra|palak|greens|leaf/.test(lower)) return img('food-leafy-stew.jpg');
  if (/plantain|red-red|bean|moi moi|kelewele|dodo/.test(lower)) return img('food-beans-plantain.jpg');
  if (/soup|broth|fufu|stew/.test(lower)) return img('food-herbal-soup.jpg');
  if (/suya|beef|steak|skewer|grill|yakitori/.test(lower)) return img('food-suya-grill.jpg');
  if (/smoothie|shake|juice/.test(lower)) return img('food-green-smoothie.jpg');
  if (/yogurt|parfait|acai|berry|berries/.test(lower)) return img('food-yogurt-berries.jpg');
  if (/oat|porridge|koko|uji|cereal|congee/.test(lower)) return img('food-oatmeal-bowl.jpg');
  if (/egg|toast|avocado|frittata|breakfast/.test(lower)) return img('food-avocado-eggs.jpg');
  if (/taco|fajita|mexican/.test(lower)) return img('food-fish-tacos.jpg');
  if (/pasta|spaghetti|noodle/.test(lower)) return img('food-italian-pasta.jpg');
  if (/dal|curry|paneer|roti|indian|lentil/.test(lower)) return img('food-indian-dal.jpg');
  if (/shawarma|hummus|falafel|tabbouleh/.test(lower)) return img('food-shawarma-plate.jpg');
  if (/stir|broccoli|asian|rice/.test(lower)) return img('food-asian-stirfry.jpg');
  return img('food-chicken-quinoa.jpg');
};

export const getGymPhoto = (method: Pick<GymMethod, 'id'>): string => {
  return GYM_PHOTO_MAP[method.id] || img('gym-hypertrophy.jpg');
};
