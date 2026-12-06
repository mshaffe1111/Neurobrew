// Canonical Opaque-Box Contracts for BeanTelligence v8.0 E2E Suite
// Zero external dependencies. Derived strictly from ORIGINAL_REQUEST.md, PROJECT.md,
// spec_matrix.md, 01-schema-codecs.js, 02-methods-grinders-water-pk.js, 01-storage-vault.js.

export const VIEWPORTS = [
  { key: '390x844', label: 'Mobile Portrait', width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
  { key: '360x740', label: 'Compact Android Portrait', width: 360, height: 740, deviceScaleFactor: 2, mobile: true },
  { key: '844x390', label: 'Mobile Landscape', width: 844, height: 390, deviceScaleFactor: 2, mobile: true },
  { key: '1280x800', label: 'Desktop', width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }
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

export const ALL_18_LS_KEYS = [...PROTECTED_LS_KEYS_13, ...ADDITIVE_LS_KEYS_5];

export const EXTRA_VAULT_LS_KEYS_2 = [
  'brew-and-cup-coffees-v1',
  'brew-and-cup-aroma-kit-v1'
];

export const LS_KEYS_20 = [...ALL_18_LS_KEYS, ...EXTRA_VAULT_LS_KEYS_2];

export const NON_EXPORTABLE_LS_KEYS_3 = [
  'brew-and-cup-difluid-auth-v1',
  'brew-and-cup-safety-snapshot-v1',
  'brew-and-cup-migration-meta-v1'
];

export const EXPORTABLE_LS_KEYS_17 = LS_KEYS_20.filter((k) => !NON_EXPORTABLE_LS_KEYS_3.includes(k));

export const LEGACY_FALLBACK_ALIASES = {
  'brew-and-cup-draft-v1': ['neurobrew-draft-v1', 'beantelligence-draft-v1'],
  'brew-and-cup-history-v1': ['neurobrew-history-v1', 'beantelligence-history-v1', 'neurobrew-cuppings-v1', 'cuppings-history-v1'],
  'brew-and-cup-prices-v1': ['neurobrew-prices-v1', 'neurobrew-costs-v1', 'beantelligence-prices-v1'],
  'brew-and-cup-shops-v1': ['neurobrew-shops-v1', 'beantelligence-shops-v1']
};

export const IDB_STORES = {
  files: { name: 'brew-and-cup-files', version: 1, store: 'handles', keys: ['history-file', 'everything-file'] },
  vault: { name: 'brew-and-cup-vault', version: 1, store: 'snapshots', keys: ['pre-v6-raw', 'pre-v5-raw', 'latest-manual', 'rolling-auto'], syncLimitBytes: 262144 }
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

export const HISTORY_REQUIRED_COLUMNS = ['schema_version', 'id', 'coffee_name', 'total_score'];

export const PRICE_COLUMNS_17 = [
  'coffee', 'roaster', 'currency', 'bag price', 'bag size', 'size unit',
  'dose (g)', 'cost per cup', 'cups per day', 'cost per month',
  'date', 'kind', 'roast date', 'finished', 'city', 'state', 'roast level'
];

export const PRICE_OPT_COLUMNS = [
  'rem_g', 'tubes_json', 'coffee_id', 'is_frozen', 'frozen_date',
  'notes', 'bag_notes', 'origin', 'region', 'process', 'varietal', 'elevation_m'
];

export const SHOP_COLUMNS_26 = [
  'row', 'date', 'shop', 'city', 'region', 'country', 'drink', 'menu name',
  'hot or iced', 'size', 'amount', 'unit', 'currency', 'price', 'overall', 'beans',
  'order again', 'worth the price', 'favorite', 'notes', 'milk', 'extra shots',
  'flavor', 'how ordered', 'strength', 'sweetness'
];

export const SHOP_MILKS_9 = ['none', 'whole', 'twopct', 'skim', 'oat', 'almond', 'soy', 'coconut', 'half'];
export const NO_SHOT_SHOP_KINDS = ['matcha', 'chai', 'tea', 'hotchoc'];
export const SHOP_KINDS_23 = [
  'pour', 'espresso', 'americano', 'latte', 'cappuccino', 'cold', 'icedlatte', 'special', 'other',
  'macchiato', 'cortado', 'flatwhite', 'caramelmac', 'mocha', 'brewed', 'icedcoffee', 'nitro',
  'frappe', 'affogato', 'chai', 'matcha', 'hotchoc', 'tea'
];

export const BREWERS_25 = [
  { key: 'v60', label: 'Hario V60', type: 'flow' },
  { key: 'origami', label: 'Origami Dripper', type: 'flow' },
  { key: 'kalita', label: 'Kalita Wave', type: 'flow' },
  { key: 'orea', label: 'Orea Brewer', type: 'flow' },
  { key: 'pulsar', label: 'NextLevel Pulsar', type: 'hybrid' },
  { key: 'chemex', label: 'Chemex', type: 'flow' },
  { key: 'nel', label: 'Nel Woodneck Cloth', type: 'flow' },
  { key: 'drip', label: 'Auto Drip Brewer', type: 'flow' },
  { key: 'aiden', label: 'Fellow Aiden', type: 'flow' },
  { key: 'xbloom', label: 'xBloom Studio', type: 'flow' },
  { key: 'switch', label: 'Hario Switch', type: 'hybrid' },
  { key: 'clever', label: 'Clever Dripper', type: 'hybrid' },
  { key: 'aeropress', label: 'AeroPress', type: 'steep' },
  { key: 'siphon', label: 'Vacuum Siphon', type: 'steep' },
  { key: 'press', label: 'French Press', type: 'steep' },
  { key: 'turkish', label: 'Turkish Cezve', type: 'boil' },
  { key: 'phin', label: 'Vietnamese Phin', type: 'flow' },
  { key: 'cold', label: 'Cold Brew', type: 'cold' },
  { key: 'cold_drip', label: 'Kyoto Cold Drip', type: 'cold' },
  { key: 'espresso', label: 'Espresso', type: 'espresso' },
  { key: 'lever_espresso', label: 'Lever Espresso', type: 'espresso' },
  { key: 'moka', label: 'Moka Pot', type: 'moka' },
  { key: 'philips5500', label: 'Philips 5500 LatteGo', type: 'machine' },
  { key: 'pod', label: 'Pod / Keurig', type: 'pod' },
  { key: 'instant', label: 'Specialty Instant', type: 'instant' }
];

export const GRINDERS_48 = [
  'timemore-s3', 'timemore-c3s', 'timemore-c3esp', 'comandante-c40', 'baratza-encore',
  'hario-mss1dtb', 'kalita-kh3', 'timemore-c2', '1zpresso-jx-pro', '1zpresso-j-max',
  '1zpresso-k-ultra', '1zpresso-q2', 'kinu-m47', 'kingrinder-k4', 'hario-skerton-pro',
  'baratza-virtuoso-plus', 'baratza-sette-270', 'fellow-ode-gen2', 'fellow-opus', 'niche-zero',
  'eureka-specialita', 'df64-gen2', 'breville-smart-grinder-pro', 'oxo-brew-conical',
  'comandante-red-clix', '1zpresso-jx', '1zpresso-zp6', '1zpresso-x-ultra', '1zpresso-j-ultra',
  'kingrinder-k6', 'timemore-chestnut-x', 'baratza-encore-esp', 'fellow-ode-gen1',
  'fellow-ode-gen2-ssp', 'wilfa-svart', 'wilfa-uniform', 'timemore-sculptor-064',
  'timemore-sculptor-064s', 'timemore-sculptor-078', 'timemore-sculptor-078s', 'df54',
  'lagom-mini', 'lagom-p64', 'xbloom-studio', 'xbloom-original',
  'preground-grocery-drip', 'preground-grocery-espresso', 'preground-cafe'
];

export const FLAGSHIP_GRINDERS_7 = [
  'weber-eg1', 'lagom-01', 'mazzer-philos', 'zerno-z1', 'df83v', 'kafatek-monolith', 'mahlkonig-ek43'
];

export const GRINDERS_55 = [...GRINDERS_48, ...FLAGSHIP_GRINDERS_7];
export const PREGROUND_3 = ['preground-grocery-drip', 'preground-grocery-espresso', 'preground-cafe'];

export const STATIONS_6 = [
  { key: 'bar', labels: ['Home', 'Bar'] },
  { key: 'beans', labels: ['Coffee', 'Beans'] },
  { key: 'gear', labels: ['Brewer', 'Gear'] },
  { key: 'recipe', labels: ['Recipe', 'Pour'] },
  { key: 'timer', labels: ['Timer'] },
  { key: 'review', labels: ['Taste', 'Review'] }
];

export const V8_TABS_5 = [
  { key: 'brew', labels: ['Coffee', 'Beans', 'Brew'] },
  { key: 'coffees', labels: ['My Coffees', 'Coffees'] },
  { key: 'shop', labels: ['Shop'] },
  { key: 'tools', labels: ['Tools'] },
  { key: 'menu', labels: ['Menu'] }
];

export const TRAIL_STEPS_6 = [
  { num: 1, key: 'beans', label: 'Coffee|Beans' },
  { num: 2, key: 'gear', label: 'Brewer|Gear' },
  { num: 3, key: 'recipe', label: 'Recipe|Pour' },
  { num: 4, key: 'timer', label: 'Timer' },
  { num: 5, key: 'review', label: 'Taste|Review' },
  { num: 6, key: 'adjust', label: 'Adjust|Diagnostic' }
];

export const LEGACY_ROUTES = ['journal', 'cellar', 'lab', 'palate', 'academy', 'sca', 'vault', 'shop'];

export const CVA_SECTIONS_8 = [
  { key: 'fragrance', col: 'fragrance', retaste: false, skippable: true },
  { key: 'aroma', col: 'aroma', retaste: false, skippable: true },
  { key: 'flavor', col: 'flavor', firstCol: 'first_flavor', retaste: true, skippable: false },
  { key: 'aftertaste', col: 'aftertaste', firstCol: 'first_aftertaste', retaste: true, skippable: false },
  { key: 'acidity', col: 'acidity', firstCol: 'first_acidity', retaste: true, skippable: false },
  { key: 'sweetness', col: 'sweetness', firstCol: 'first_sweetness', retaste: true, skippable: false },
  { key: 'mouthfeel', col: 'body', firstCol: 'first_body', retaste: true, skippable: false },
  { key: 'overall', col: 'overall', firstCol: 'first_overall', retaste: true, skippable: false }
];

export const CVA_DEFECT_TYPES = ['potato', 'moldy', 'phenolic'];

export const BANNED_LEGACY_WIDGETS = [
  'BTRoastArc', 'BTGrinderDial', 'BTThermalBar', 'BTBeanSweep', 'BTTastePad2D',
  'vernierPill', 'bt-roast-arc', 'bt-grinder-dial', 'bt-thermal-bar', 'bt-bean-sweep',
  'bt-taste-pad-2d', 'bt-scratch-foil', 'top-lens-seg', 'studio-aside', 'cta-shelf', 'detail-pane'
];

export const THEME_TOKENS = {
  light: { bgHex: '#FAF6F0', accentHex: '#B8561F' },
  dark: { bgHex: '#16110E', accentHex: '#E2813B' }
};

export const EMOJI_REGEX = /[\u2600-\u27BF]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|\uFE0F/;
