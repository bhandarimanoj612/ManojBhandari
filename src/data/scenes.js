// Scene themes: background, fog, floor and trail colours. Every scene uses the
// jungle's deep green family so the page feels like one world.
export const THEMES = {
  jungle: {
    id: "jungle", label: "JUNGLE",
    bg: "#0d1b12", fog: "#0d1b12", fogNear: 30, fogFar: 78,
    ground: "#202824", trail: "#95724c",
  },
  mountain: {
    id: "mountain", label: "MOUNTAIN",
    bg: "#14231b", fog: "#1d3327", fogNear: 28, fogFar: 90,
    ground: "#26372d", trail: "#6e6d52",
  },
  sea: {
    id: "sea", label: "SEA",
    bg: "#0f2a24", fog: "#174439", fogNear: 30, fogFar: 95,
    ground: "#123a33", trail: "#b3a77a",
  },
  sky: {
    id: "sky", label: "SKY",
    bg: "#1b3328", fog: "#2b4f40", fogNear: 30, fogFar: 90,
    ground: "#22402f", trail: "#cdc79c",
  },
};
export const THEME_LIST = Object.values(THEMES);

// Body options. `size` scales the figure, `width` widens the torso,
// `beard` and `longHair` add those features in the given colour.
export const GENDERS = {
  boy: { id: "boy", label: "BOY", size: 1, width: 1, beard: null, longHair: null },
  man: { id: "man", label: "MAN", size: 1.05, width: 1.14, beard: "#2a2826", longHair: null },
  girl: { id: "girl", label: "GIRL", size: 0.95, width: 0.9, beard: null, longHair: "#161514" },
};
export const GENDER_LIST = Object.values(GENDERS);

// Dresses for each body. `hat` picks the headwear, `skirt` replaces the trousers,
// `khukuri` adds the blade, `pote` adds the gold necklace worn with Newari dress.
export const DRESSES = {
  boy: {
    newari: {
      id: "newari", label: "NEWARI",
      top: "#17191b", topShade: "#202427", trim: "#b8914f", belt: "#9c2f33",
      sleeve: "#17191b", legs: "#101213", shoe: "#2a1f16",
      hat: "topi", hatColor: "#111315", khukuri: true, buttons: true,
    },
    climber: {
      id: "climber", label: "CLIMBER",
      top: "#c2452d", topShade: "#a63a25", trim: "#f2c94c", belt: "#3d3328",
      sleeve: "#c2452d", legs: "#2b3a55", shoe: "#2a2421",
      hat: "helmet", hatColor: "#f2c94c", backpack: "#5b4a3a",
    },
    sailor: {
      id: "sailor", label: "SAILOR",
      top: "#f3efe6", topShade: "#f3efe6", trim: "#1f3f66", belt: "#1f3f66",
      sleeve: "#f3efe6", legs: "#eeeae0", shoe: "#1d1d1d",
      hat: "cap", hatColor: "#1f3f66", vest: "#e06b2b",
    },
    pilot: {
      id: "pilot", label: "PILOT",
      top: "#d9732b", topShade: "#c2622a", trim: "#3b2a22", belt: "#3b2a22",
      sleeve: "#d9732b", legs: "#8a7d5c", shoe: "#3b2a22",
      hat: "aviator", hatColor: "#3b2a22", scarf: "#f2efe6",
    },
  },
  man: {
    newari: {
      id: "newari", label: "NEWARI",
      top: "#e9e2d0", topShade: "#d6ccb2", trim: "#9c2f33", belt: "#9c2f33",
      sleeve: "#e9e2d0", legs: "#1f2321", shoe: "#2a1f16",
      hat: "topi", hatColor: "#15171a", khukuri: true, buttons: true,
    },
    climber: {
      id: "climber", label: "CLIMBER",
      top: "#3d5a3a", topShade: "#334c31", trim: "#f2c94c", belt: "#3d3328",
      sleeve: "#3d5a3a", legs: "#3a3f47", shoe: "#2a2421",
      hat: "helmet", hatColor: "#e0571f", backpack: "#5b4a3a",
    },
    sailor: {
      id: "sailor", label: "SAILOR",
      top: "#1f3f66", topShade: "#183253", trim: "#f2c94c", belt: "#111413",
      sleeve: "#1f3f66", legs: "#eeeae0", shoe: "#1d1d1d",
      hat: "cap", hatColor: "#1f3f66", vest: "#e8e4da",
    },
    pilot: {
      id: "pilot", label: "PILOT",
      top: "#6b6d3f", topShade: "#585a33", trim: "#3b2a22", belt: "#3b2a22",
      sleeve: "#6b6d3f", legs: "#8a7d5c", shoe: "#3b2a22",
      hat: "aviator", hatColor: "#3b2a22", scarf: "#f2efe6",
    },
  },
  girl: {
    newari: {
      id: "newari", label: "NEWARI",
      top: "#b3262c", topShade: "#8f1e23", trim: "#f2c94c", belt: "#17191b",
      sleeve: "#b3262c", skirt: "#17191b", shoe: "#2a1f16",
      hat: "topi", hatColor: "#111315", pote: true, buttons: true,
    },
    climber: {
      id: "climber", label: "CLIMBER",
      top: "#7b4fa3", topShade: "#653f8a", trim: "#f2c94c", belt: "#3d3328",
      sleeve: "#7b4fa3", skirt: "#2b3a55", shoe: "#2a2421",
      hat: "helmet", hatColor: "#f2c94c", backpack: "#5b4a3a",
    },
    sailor: {
      id: "sailor", label: "SAILOR",
      top: "#f3efe6", topShade: "#f3efe6", trim: "#1f3f66", belt: "#1f3f66",
      sleeve: "#f3efe6", skirt: "#1f3f66", shoe: "#1d1d1d",
      hat: "cap", hatColor: "#1f3f66",
    },
    pilot: {
      id: "pilot", label: "PILOT",
      top: "#3b7fb0", topShade: "#2f6a94", trim: "#f2efe6", belt: "#3b2a22",
      sleeve: "#3b7fb0", skirt: "#5b4a3a", shoe: "#3b2a22",
      hat: "aviator", hatColor: "#3b2a22", scarf: "#f2efe6",
    },
  },
};

// Kept for existing imports: the boy's dresses.
export const OUTFITS = DRESSES.boy;

// Ways to travel along the path.
export const RIDES = {
  walk: { id: "walk", label: "WALK" },
  horse: { id: "horse", label: "HORSE" },
  bike: { id: "bike", label: "BIKE" },
  jeep: { id: "jeep", label: "VEHICLE" },
};
export const RIDE_LIST = Object.values(RIDES);

// Gestures the character can perform. "auto" picks one that suits the dress.
export const GESTURES = {
  auto: { id: "auto", label: "AUTO" },
  wave: { id: "wave", label: "WAVE" },
  namaste: { id: "namaste", label: "NAMASTE" },
  salute: { id: "salute", label: "SALUTE" },
  cheer: { id: "cheer", label: "CHEER" },
  clap: { id: "clap", label: "CLAP" },
  bow: { id: "bow", label: "BOW" },
};
export const GESTURE_LIST = Object.values(GESTURES);

// The gesture each dress uses when GESTURE is set to AUTO.
export const DRESS_GESTURE = {
  newari: "namaste",
  climber: "cheer",
  sailor: "salute",
  pilot: "salute",
};
