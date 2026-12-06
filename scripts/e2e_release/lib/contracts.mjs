// Canonical Opaque-Box Contracts for BeanTelligence v8.1 E2E Release Suite
// Zero external dependencies. Derived strictly from ORIGINAL_REQUEST.md, PROJECT.md,
// TEST_INFRA.md, and locked public contracts (BTBleCodecs, BTBle, BTStorage, ROUTE_MAP, BTAudio).

export const VIEWPORTS = [
  { key: '390x844', label: 'Mobile Portrait', width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
  { key: '844x390', label: 'Mobile Landscape', width: 844, height: 390, deviceScaleFactor: 2, mobile: true },
  { key: '1280x800', label: 'Laptop Desktop', width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
  { key: '1440x900', label: 'Wide Desktop', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }
];

export const EXTRA_VIEWPORTS = [
  { key: '360x740', label: 'Compact Android Portrait', width: 360, height: 740, deviceScaleFactor: 2, mobile: true }
];

export const ALL_VIEWPORTS = [...VIEWPORTS, ...EXTRA_VIEWPORTS];

export const STATIONS_6 = [
  { key: 'start', dock: 'bar', dockAliases: ['bar', 'start'], label: 'Home', sectionId: 'mob-start' },
  { key: 'beans', dock: 'beans', dockAliases: ['beans'], label: 'Coffee', sectionId: 'mob-beans' },
  { key: 'gear', dock: 'gear', dockAliases: ['gear'], label: 'Brewer', sectionId: 'mob-gear' },
  { key: 'recipe', dock: 'recipe', dockAliases: ['recipe'], label: 'Recipe', sectionId: 'mob-recipe' },
  { key: 'timer', dock: 'timer', dockAliases: ['timer'], label: 'Timer', sectionId: 'mob-timer' },
  { key: 'taste', dock: 'taste', dockAliases: ['taste'], label: 'Taste', sectionId: 'mob-taste' }
];

export function findStation(dockOrKey) {
  return STATIONS_6.find((s) => s.key === dockOrKey || s.dock === dockOrKey || s.dockAliases.includes(dockOrKey));
}

export function dockSelectorFor(dockOrKey) {
  const st = findStation(dockOrKey);
  if (!st) return `[data-dock="${dockOrKey}"]`;
  return st.dockAliases.map((a) => `[data-dock="${a}"]`).join(', ');
}

export const GOUACHE_SPRITES_15 = [
  'stage.webp',
  'bagGold.webp',
  'bagCoral.webp',
  'bagTeal.webp',
  'spotHome.webp',
  'spotCafe.webp',
  'beanCut.webp',
  'brwXbloom.webp',
  'brwV60.webp',
  'brwAero.webp',
  'brwEspresso.webp',
  'drkCortado.webp',
  'drkIcedLatte.webp',
  'drkFlash.webp',
  'drkShaken.webp'
];

export const PROTECTED_LS_KEYS_13 = [
  'brew-and-cup-draft-v1',
  'brew-and-cup-history-v1',
  'brew-and-cup-last-backup-v1',
  'brew-and-cup-history-removed-v1',
  'brew-and-cup-history-edited-v1',
  'brew-and-cup-history-added-v1',
  'brew-and-cup-history-addedids-v1',
  'brew-and-cup-prices-v1',
  'brew-and-cup-prices-changes-v1',
  'brew-and-cup-shops-v1',
  'brew-and-cup-shops-changes-v1',
  'brew-and-cup-shopdraft-v1',
  'brew-and-cup-every-v1'
];

export const ADDITIVE_LS_KEYS_5 = [
  'brew-and-cup-prefs-mirror-v1',
  'brew-and-cup-academy-v1',
  'brew-and-cup-migration-meta-v1',
  'brew-and-cup-safety-snapshot-v1',
  'brew-and-cup-difluid-auth-v1'
];

export const LS_KEYS_18 = [...PROTECTED_LS_KEYS_13, ...ADDITIVE_LS_KEYS_5];
export const ALL_18_LS_KEYS = LS_KEYS_18;

export const EXTRA_VAULT_LS_KEYS_2 = [
  'brew-and-cup-coffees-v1',
  'brew-and-cup-aroma-kit-v1'
];

export const EXTRA_LS_KEYS = [
  ...EXTRA_VAULT_LS_KEYS_2,
  'brew-and-cup-gemini-local-v1',
  'brew-and-cup-beanjamin-voice-id-v1'
];

export const LS_KEYS_20 = [...LS_KEYS_18, ...EXTRA_VAULT_LS_KEYS_2];

export const NON_EXPORTABLE_LS_KEYS_3 = [
  'brew-and-cup-difluid-auth-v1',
  'brew-and-cup-safety-snapshot-v1',
  'brew-and-cup-migration-meta-v1'
];

export const EXPORTABLE_LS_KEYS_17 = LS_KEYS_20.filter((k) => !NON_EXPORTABLE_LS_KEYS_3.includes(k));

export const IDB_STORES = {
  files: { name: 'brew-and-cup-files', version: 1, store: 'handles', keys: ['history-file', 'everything-file'] },
  vault: { name: 'brew-and-cup-vault', version: 1, store: 'snapshots', keys: ['pre-v6-raw', 'pre-v5-raw', 'latest-manual', 'rolling-auto'], syncLimitBytes: 262144 },
  voiceCache: { name: 'bt-beanjamin-voice-cache-v1', version: 1, store: 'clips' }
};

export const HISTORY_COLUMNS_129 = [
  'schema_version', 'id', 'coffee_id', 'saved_at', 'cupping_date', 'mode',
  'roaster', 'coffee_name', 'origin', 'process', 'decaf', 'roast_level', 'elevation_class', 'elevation_m', 'roast_date', 'days_since_roast', 'varietal', 'bag_notes',
  'brew_method', 'brew_attempt', 'brew_dose_g', 'brew_water_g', 'brew_ratio', 'brew_ratio_recommended', 'brew_temp_f', 'brew_temp_c', 'brew_temp_recommended_f', 'brew_grind_target_um', 'brew_grind_setting', 'brew_time_s', 'brew_actual_time_s', 'brew_out_g', 'brew_tds_pct', 'brew_ey_pct', 'brew_agitation', 'brew_technique', 'brew_technique_detail', 'brew_water_type', 'brew_filter', 'brew_grinder_type', 'brew_grinder_name', 'brew_pour_notes', 'brew_adjustment',
  'fragrance_aroma', 'flavor', 'aftertaste', 'acidity', 'body', 'balance', 'overall',
  'acidity_intensity', 'body_intensity',
  'words_fragrance_aroma', 'words_flavor', 'words_aftertaste', 'words_acidity', 'words_body', 'aftertaste_length', 'aroma_kit',
  'cool_acidity', 'cool_sweetness', 'cool_bitterness',
  'uniformity', 'clean_cup', 'sweetness',
  'taint_cups', 'fault_cups', 'defect_deduction',
  'total_score', 'score_kind', 'aroma_vials',
  'note_fragrance_aroma', 'note_flavor', 'note_aftertaste', 'note_acidity', 'note_body', 'note_balance', 'note_overall',
  'defect_notes', 'general_notes', 'blend', 'details_guessed', 'water_alkalinity_mgl', 'water_hardness_mgl',
  'my_rating_stars',
  'dial_symptom', 'dial_change', 'dial_from_id', 'dial_locked',
  'make_again', 'q_smell', 'q_taste', 'q_aftertaste', 'q_acidity', 'q_sweetness', 'q_body', 'flavors_liked', 'flavors_not_liked',
  'fragrance', 'aroma', 'note_aroma', 'note_sweetness', 'first_flavor', 'first_aftertaste', 'first_acidity', 'first_sweetness', 'first_body', 'first_overall', 'cva_retasted', 'defect_type', 'fix_symptom', 'vs_acidity', 'vs_body', 'vs_sweetness', 'brew_ey_model',
  'species', 'decaf_process', 'is_frozen', 'frozen_date', 'freeze_days_offset', 'brew_style', 'brew_ey_total_pct', 'recipe_adaptation_json', 'sweetness_intensity', 'bitterness_intensity', 'astringency_intensity', 'clarity_intensity', 'cva_intensity_json',
  'setup_json'
];

export const PRICE_COLUMNS_17 = [
  'coffee', 'roaster', 'currency', 'bag price', 'bag size', 'size unit',
  'dose (g)', 'cost per cup', 'cups per day', 'cost per month',
  'date', 'kind', 'roast date', 'finished', 'city', 'state', 'roast level'
];

export const SHOP_COLUMNS_26 = [
  'row', 'date', 'shop', 'city', 'region', 'country', 'drink', 'menu name',
  'hot or iced', 'size', 'amount', 'unit', 'currency', 'price', 'overall', 'beans',
  'order again', 'worth the price', 'favorite', 'notes', 'milk', 'extra shots',
  'flavor', 'how ordered', 'strength', 'sweetness'
];

export const XBLOOM_UUIDS = {
  service: '0000e0ff-0000-1000-8000-00805f9b34fb',
  altService: '0000ffe0-0000-1000-8000-00805f9b34fb',
  writeChar: '0000ffe1-0000-1000-8000-00805f9b34fb',
  notifyChar: '0000ffe2-0000-1000-8000-00805f9b34fb',
  auxTrapChar: '0000ffe3-0000-1000-8000-00805f9b34fb',
  otaService: '12a24d2e-fe14-488e-93d2-173cffe00000',
  otaTrapChar: '12a24d2e-fe14-488e-93d2-173cffe10000'
};

export const EMOJI_REGEX = /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{231A}-\u{231B}\u{23E9}-\u{23FA}\u{2600}-\u{27BF}]|\uFE0F/u;

export const ROUTE_ALIASES = {
  beans: ['door', 'start', 'coffee', 'beans'],
  gear: ['method', 'brewer', 'gear'],
  recipe: ['brew', 'recipe', 'ready', 'change'],
  timer: ['timer'],
  taste: ['taste', 'tasting', 'cup', 'cupping', 'flavor', 'review', 'adjust', 'dial', 'fix', 'perfect'],
  shop: ['shop', 'shops', 'cafe'],
  coffees: ['coffees', 'cellar', 'menu'],
  journal: ['journal'],
  prices: ['prices'],
  hardware: ['hardware', 'devices', 'ble'],
  palate: ['palate', 'wheels', 'tend'],
  sca: ['sca', 'academy', 'learn']
};

export const HERO_STAGE_IMG_PATH = './icons/gouache/stage.webp';
export const HERO_VIDEO_PATH = './video/beantelligence_cafe_loop.mp4';
export const HERO_VIDEO_DEFERRED = true;
export const AUDIO_MANIFEST_PATH = './audio/beanjamin/manifest.json';

export const FEATURE_GROUPS = {
  'FG-01': 'Tactile Shell, Viewport & Proportional Scaling',
  'FG-02': 'Sunlit Bar / Evening Lamp & 3-Stop Depth Lens',
  'FG-03': '6-Station Bottom Dock, #studio-top-bar & ROUTE_MAP',
  'FG-04': 'Station 0 (Bar) — Hero Stage, Bag Tray, Coasters & Cup Rescue',
  'FG-05': 'Gouache Sprites, Non-Blush Mascot & Anti-Slop Primitives',
  'FG-06': 'Station 1 (Beans) — Shelf, Roast Arch & 3-Tab Kraft Hang-Tag',
  'FG-07': 'Station 2 (Gear) — Brewer Shelf, 60-Tick Brass Dial & Water',
  'FG-08': 'Station 3 (Pour) — Walnut Drums, Carafe & Pour Sculptor',
  'FG-09': 'Station 4 (Timer) — Pocket Chrono, 3-Wave Kinetics & BLE Sync',
  'FG-10': 'Station 5 (Taste) — Cup Doctor, Gauge, SCA Map, Wheel & CVA',
  'FG-11': 'Station 6 (Out at a Café & 0°F Cellar)',
  'FG-12': 'Lab/BLE Bench, Palate DNA & Academy/Vault Overhaul',
  'FG-13': 'Sunlit Hero Stage Polish, Reduced Motion & Real Gemini TTS / BTAudio',
  'FG-14': 'Persistence (BTStorage), xBloom 0xFFE1/0xFE & PWA/SW/Version'
};
