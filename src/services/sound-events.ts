export type SoundEventName =
  | 'appLaunch'
  | 'logoActivation'
  | 'homeReady'
  | 'moduleTap'
  | 'submoduleTap'
  | 'childTopicTap'
  | 'navigationTap'
  | 'backTap'
  | 'numberTap'
  | 'decimalTap'
  | 'operatorTap'
  | 'parenTap'
  | 'scientificFunctionTap'
  | 'equals'
  | 'clear'
  | 'backspace'
  | 'degRadToggle'
  | 'memoryTap'
  | 'toggle'
  | 'favourite'
  | 'success'
  | 'warning'
  | 'modalOpen'
  | 'modalClose';

export type SoundCategory = 'launch' | 'navigation' | 'keypad' | 'feedback';

export type HapticPattern = 'none' | 'light' | 'selection' | 'medium' | 'success' | 'warning';

export const LAUNCH_SOUND_EVENTS: ReadonlySet<SoundEventName> = new Set([
  'appLaunch',
  'logoActivation',
  'homeReady',
]);

export const KEYPAD_SOUND_EVENTS: ReadonlySet<SoundEventName> = new Set([
  'numberTap',
  'decimalTap',
  'operatorTap',
  'parenTap',
  'scientificFunctionTap',
  'clear',
  'backspace',
  'degRadToggle',
  'memoryTap',
]);

export const FEEDBACK_SOUND_EVENTS: ReadonlySet<SoundEventName> = new Set([
  'equals',
  'favourite',
  'success',
  'warning',
]);

export function getSoundCategory(event: SoundEventName): SoundCategory {
  if (LAUNCH_SOUND_EVENTS.has(event)) return 'launch';
  if (KEYPAD_SOUND_EVENTS.has(event)) return 'keypad';
  if (FEEDBACK_SOUND_EVENTS.has(event)) return 'feedback';
  return 'navigation';
}

export const ESSENTIAL_PRELOAD_EVENTS: readonly SoundEventName[] = [
  'moduleTap',
  'submoduleTap',
  'childTopicTap',
  'navigationTap',
  'backTap',
  'numberTap',
  'decimalTap',
  'operatorTap',
  'parenTap',
  'scientificFunctionTap',
  'equals',
  'clear',
  'backspace',
  'degRadToggle',
  'memoryTap',
  'toggle',
  'favourite',
  'success',
  'warning',
];

export const ALL_SOUND_EVENTS: readonly SoundEventName[] = [
  'appLaunch',
  'logoActivation',
  'homeReady',
  ...ESSENTIAL_PRELOAD_EVENTS,
  'modalOpen',
  'modalClose',
];

export const SOUND_COOLDOWN_MS: Partial<Record<SoundEventName, number>> = {
  numberTap: 24,
  decimalTap: 24,
  operatorTap: 30,
  parenTap: 26,
  backspace: 28,
  navigationTap: 40,
  moduleTap: 65,
  submoduleTap: 55,
  childTopicTap: 55,
  backTap: 55,
  equals: 80,
  clear: 70,
};

export function getDefaultHapticForSound(event: SoundEventName): HapticPattern {
  switch (event) {
    case 'appLaunch':
    case 'homeReady':
    case 'modalOpen':
    case 'modalClose':
      return 'none';
    case 'logoActivation':
      return 'light';
    case 'moduleTap':
    case 'equals':
      return 'medium';
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'toggle':
    case 'degRadToggle':
    case 'favourite':
      return 'selection';
    default:
      return 'light';
  }
}
