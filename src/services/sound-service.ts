import {
  createAudioPlayer,
  setAudioModeAsync,
  setIsAudioActiveAsync,
  type AudioPlayer,
} from 'expo-audio';
import { type AppStateStatus } from 'react-native';

import {
  LAUNCH_SOUND_EVENTS,
  SOUND_COOLDOWN_MS,
  getSoundCategory,
  type SoundEventName,
} from './sound-events';

const AUDIO_ASSET_SOURCES: Record<SoundEventName, number> = {
  appLaunch: require('../../assets/audio/launch/app_launch.wav'),
  logoActivation: require('../../assets/audio/launch/logo_activation.wav'),
  homeReady: require('../../assets/audio/launch/home_ready.wav'),
  moduleTap: require('../../assets/audio/navigation/module_tap.wav'),
  submoduleTap: require('../../assets/audio/navigation/submodule_tap.wav'),
  childTopicTap: require('../../assets/audio/navigation/child_topic_tap.wav'),
  navigationTap: require('../../assets/audio/navigation/navigation_tap.wav'),
  backTap: require('../../assets/audio/navigation/back_tap.wav'),
  modalOpen: require('../../assets/audio/navigation/modal_open.wav'),
  modalClose: require('../../assets/audio/navigation/modal_close.wav'),
  numberTap: require('../../assets/audio/calculator/number_tap.wav'),
  decimalTap: require('../../assets/audio/calculator/decimal_tap.wav'),
  operatorTap: require('../../assets/audio/calculator/operator_tap.wav'),
  parenTap: require('../../assets/audio/calculator/paren_tap.wav'),
  scientificFunctionTap: require('../../assets/audio/calculator/scientific_function_tap.wav'),
  equals: require('../../assets/audio/calculator/equals.wav'),
  clear: require('../../assets/audio/calculator/clear.wav'),
  backspace: require('../../assets/audio/calculator/backspace.wav'),
  degRadToggle: require('../../assets/audio/calculator/deg_rad_toggle.wav'),
  memoryTap: require('../../assets/audio/calculator/memory_tap.wav'),
  toggle: require('../../assets/audio/interactions/toggle.wav'),
  favourite: require('../../assets/audio/interactions/favourite.wav'),
  success: require('../../assets/audio/feedback/success.wav'),
  warning: require('../../assets/audio/feedback/warning.wav'),
};

const MAX_POOLED_PLAYERS = 4;
const playerPool = new Map<SoundEventName, AudioPlayer>();
const lastPlayedAtMs = new Map<SoundEventName, number>();

let audioInitialized = false;
let appIsForeground = true;
let audioModePromise: Promise<void> | null = null;

async function ensureAudioModeConfigured(): Promise<void> {
  if (audioModePromise) {
    return audioModePromise;
  }
  audioModePromise = setAudioModeAsync({
    playsInSilentMode: false,
    shouldPlayInBackground: false,
    interruptionMode: 'mixWithOthers',
  }).catch(() => {
    // Allow silent continuation on devices/environments restricting audio session changes
  });
  return audioModePromise;
}

function disposePlayer(player: AudioPlayer | undefined): void {
  if (!player) return;
  try {
    player.pause();
    player.remove();
  } catch {
    // Ignore native cleanup errors
  }
}

function getOrCreatePlayer(event: SoundEventName): AudioPlayer | null {
  const existing = playerPool.get(event);
  if (existing) {
    // Refresh LRU order
    playerPool.delete(event);
    playerPool.set(event, existing);
    return existing;
  }
  const source = AUDIO_ASSET_SOURCES[event];
  if (!source) {
    return null;
  }

  // Keep native ExoPlayer / MediaSession count strictly bounded for Expo Go & Android stability
  while (playerPool.size >= MAX_POOLED_PLAYERS) {
    const oldestKey = playerPool.keys().next().value;
    if (!oldestKey) break;
    const oldestPlayer = playerPool.get(oldestKey);
    playerPool.delete(oldestKey);
    disposePlayer(oldestPlayer);
  }

  try {
    const player = createAudioPlayer(source, { updateInterval: 5000 });
    playerPool.set(event, player);
    return player;
  } catch {
    return null;
  }
}

/**
 * Configures non-intrusive system audio mode (respects Silent / DND & mixes gently)
 * without eagerly creating ~20 native Android ExoPlayer instances at cold startup.
 */
export async function initializeSoundEngine(_preload = false): Promise<void> {
  if (audioInitialized) return;
  audioInitialized = true;
  await ensureAudioModeConfigured();
}

export interface PlaySoundOptions {
  soundEnabled: boolean;
  launchSoundEnabled?: boolean;
  keypadSoundEnabled?: boolean;
  navigationSoundEnabled?: boolean;
  feedbackSoundEnabled?: boolean;
  volume?: number;
}

/**
 * Fire-and-forget non-blocking playback that reuses cached players and debounces rapid taps.
 */
export function playSoundEffect(event: SoundEventName, options: PlaySoundOptions): void {
  const {
    soundEnabled,
    launchSoundEnabled = true,
    keypadSoundEnabled = true,
    navigationSoundEnabled = true,
    feedbackSoundEnabled = true,
    volume = 0.85,
  } = options;

  if (!soundEnabled || !appIsForeground || volume <= 0.01) {
    return;
  }
  const category = getSoundCategory(event);
  if (category === 'launch' && !launchSoundEnabled) return;
  if (category === 'keypad' && !keypadSoundEnabled) return;
  if (category === 'navigation' && !navigationSoundEnabled) return;
  if (category === 'feedback' && !feedbackSoundEnabled) return;

  const now = Date.now();
  const minCooldown = SOUND_COOLDOWN_MS[event] ?? 40;
  const prev = lastPlayedAtMs.get(event) ?? 0;
  if (now - prev < minCooldown) {
    return;
  }
  lastPlayedAtMs.set(event, now);

  void ensureAudioModeConfigured();

  const player = getOrCreatePlayer(event);
  if (!player) {
    return;
  }

  try {
    const clampedVol = Math.max(0, Math.min(1, volume));
    player.volume = clampedVol;
    void player
      .seekTo(0)
      .then(() => {
        if (appIsForeground) {
          player.play();
        }
      })
      .catch(() => {
        try {
          if (appIsForeground) {
            player.play();
          }
        } catch {
          // Non-blocking fallback ignore
        }
      });
  } catch {
    // Never disrupt UI or calculator execution if playback errors
  }
}

export function releaseLaunchSounds(): void {
  for (const event of LAUNCH_SOUND_EVENTS) {
    const player = playerPool.get(event);
    if (player) {
      playerPool.delete(event);
      disposePlayer(player);
    }
  }
}

export function handleAudioAppStateChange(nextState: AppStateStatus): void {
  const active = nextState === 'active';
  appIsForeground = active;
  if (!active) {
    for (const player of playerPool.values()) {
      try {
        if (player.playing) {
          player.pause();
        }
      } catch {
        // Ignore
      }
    }
  }
  void setIsAudioActiveAsync(active).catch(() => {
    // Ignore on unsupported platforms
  });
}

export function releaseAllSounds(): void {
  for (const player of playerPool.values()) {
    disposePlayer(player);
  }
  playerPool.clear();
  lastPlayedAtMs.clear();
  audioInitialized = false;
  audioModePromise = null;
}
