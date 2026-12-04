// characters/characterCustomization.js
// Starter items (unlocked: true) + 15 unlockable items mapped to achievements.

export const HAIR_STYLES = [
  { id: 'spiky', label: 'Spiky', unlocked: true },
  { id: 'short', label: 'Short', unlocked: true },
  { id: 'bob', label: 'Soft Bob', unlocked: true },
  { id: 'curly', label: 'Curly', unlocked: true },
  { id: 'parted', label: 'Side Part', unlocked: true },
  { id: 'ponytail', label: 'Ponytail', unlocked: true },
  { id: 'hair_wavy', label: 'Wavy', unlocked: false, unlockHint: 'A week of notes' },
  { id: 'hair_bun', label: 'Top Bun', unlocked: false, unlockHint: 'Colorful week' },
];

export const HAIR_COLORS = [
  { id: 'charcoal', label: 'Charcoal', hex: '#262B28', unlocked: true },
  { id: 'espresso', label: 'Espresso', hex: '#3B2B23', unlocked: true },
  { id: 'forest', label: 'Deep Pine', hex: '#2C4235', unlocked: true },
  { id: 'amber', label: 'Warm Amber', hex: '#8A5228', unlocked: true },
  { id: 'auburn', label: 'Auburn', hex: '#7A3B2E', unlocked: true },
  { id: 'silver', label: 'Silver', hex: '#8F9C94', unlocked: true },
];

export const SKIN_TONES = [
  { id: 'porcelain', label: 'Porcelain', hex: '#FCE4D8', unlocked: true },
  { id: 'fair', label: 'Fair', hex: '#F6D6C4', unlocked: true },
  { id: 'warm', label: 'Warm', hex: '#EEC7AE', unlocked: true },
  { id: 'olive', label: 'Olive', hex: '#DFB591', unlocked: true },
  { id: 'golden', label: 'Golden', hex: '#D3A178', unlocked: true },
  { id: 'tan', label: 'Tan', hex: '#B9825A', unlocked: true },
  { id: 'chestnut', label: 'Chestnut', hex: '#945E3E', unlocked: true },
  { id: 'deep', label: 'Deep', hex: '#6B422C', unlocked: true },
];

export const OUTFITS = [
  { id: 'tee', label: 'Plain Tee', main: '#4E8C5B', trim: '#356640', unlocked: true },
  { id: 'suit', label: 'Sharp Suit', main: '#2F4338', trim: '#DCE8DF', unlocked: true },
  { id: 'hoodie', label: 'Cozy Hoodie', main: '#5B7F67', trim: '#395743', unlocked: true },
  { id: 'coat', label: 'Long Coat', main: '#466151', trim: '#2A3D31', unlocked: true },
  { id: 'sport', label: 'Active Top', main: '#2E8B47', trim: '#A3D9B1', unlocked: true },
  { id: 'apron', label: 'Studio Apron', main: '#6B8574', trim: '#E6EFE9', unlocked: true },
  { id: 'outfit_sweater', label: 'Knit Sweater', main: '#5F846E', trim: '#DCE8DF', unlocked: false, unlockHint: 'Rested' },
  { id: 'outfit_track', label: 'Track Jacket', main: '#3B7D56', trim: '#BFE2CA', unlocked: false, unlockHint: 'Tried something new' },
  { id: 'outfit_vest', label: 'Quilted Vest', main: '#456854', trim: '#D6E5DB', unlocked: false, unlockHint: 'Strong week' },
  { id: 'outfit_cardigan', label: 'Soft Cardigan', main: '#6A8375', trim: '#EAF2ED', unlocked: false, unlockHint: 'A lighter week' },
];

export const ACCESSORIES = [
  { id: 'none', label: 'None', unlocked: true },
  { id: 'glasses', label: 'Glasses', unlocked: true },
  { id: 'sunglasses', label: 'Sunglasses', unlocked: true },
  { id: 'cap', label: 'Cap', unlocked: true },
  { id: 'scarf', label: 'Scarf', unlocked: true },
  { id: 'headband', label: 'Headband', unlocked: true },
  { id: 'acc_beanie', label: 'Beanie', unlocked: false, unlockHint: 'First note' },
  { id: 'acc_round_glasses', label: 'Round Glasses', unlocked: false, unlockHint: 'Curious' },
  { id: 'acc_flower', label: 'Sprout Pin', unlocked: false, unlockHint: 'Pause and breathe' },
];

export const SCENES = [
  { id: 'scene_default', label: 'Calm Sky', top: null, bottom: null, unlocked: true },
  { id: 'scene_meadow', label: 'Meadow Sky', top: '#CBEBD4', bottom: '#EEF8F1', unlocked: false, unlockHint: 'Made it yours' },
  { id: 'scene_sunrise', label: 'Soft Sunrise', top: '#FCE8D5', bottom: '#FFF7EE', unlocked: false, unlockHint: 'Step by step' },
  { id: 'scene_twilight', label: 'Calm Twilight', top: '#D4E1EE', bottom: '#EFF4F9', unlocked: false, unlockHint: 'A month of notes' },
  { id: 'scene_starlight', label: 'Starlight', top: '#24343B', bottom: '#3A5058', unlocked: false, unlockHint: 'Choosing less' },
];

export const EFFECTS = [
  { id: 'effect_none', label: 'None', unlocked: true },
  { id: 'effect_sparkle', label: 'Soft Sparkle', unlocked: false, unlockHint: 'Came back' },
];

export const PALETTES = [
  { id: 'calm_green', label: 'Calm Green', pants: '#354F3E', shoes: '#1E2D22', accent: '#6AB57C', unlocked: true },
  { id: 'sage_slate', label: 'Sage Slate', pants: '#3E4B45', shoes: '#222825', accent: '#7FA891', unlocked: true },
  { id: 'warm_earth', label: 'Warm Earth', pants: '#4A3F35', shoes: '#29221C', accent: '#B88B58', unlocked: true },
  { id: 'evening_indigo', label: 'Evening Slate', pants: '#2F3A4A', shoes: '#1B222C', accent: '#5D8AA8', unlocked: true },
];

export function isItemUnlocked(item, unlockedIds = []) {
  return Boolean(item.unlocked || item.starter || unlockedIds.includes(item.id));
}
