import { NativeModules, Platform } from 'react-native';

import {
  type ApkShareReason,
  buildMissingApkMessage,
  formatApkSizeLabel,
} from './apk-share-helpers';

export { type ApkShareReason, buildMissingApkMessage, formatApkSizeLabel };

export interface InstalledApkInfo {
  readonly available: boolean;
  readonly isExpoGo: boolean;
  readonly exists: boolean;
  readonly packageName: string;
  readonly versionName: string;
  readonly versionCode: number;
  readonly sourcePath: string;
  readonly sizeBytes: number;
  readonly fileName: string;
}

export interface ApkShareOutcome {
  readonly ok: boolean;
  readonly reason: ApkShareReason;
  readonly message: string;
  readonly fileName?: string;
  readonly sourcePath?: string;
  readonly sizeBytes?: number;
}

interface NativeApkShareBridge {
  getApkInfo(): Promise<InstalledApkInfo>;
  shareApk(): Promise<ApkShareOutcome>;
}

function getApkShareBridge(): NativeApkShareBridge | null {
  if (Platform.OS !== 'android') {
    return null;
  }
  const bridge = NativeModules.ApkShare as NativeApkShareBridge | undefined;
  if (!bridge || typeof bridge.getApkInfo !== 'function' || typeof bridge.shareApk !== 'function') {
    return null;
  }
  return bridge;
}

export async function getShareableApkInfo(): Promise<InstalledApkInfo | null> {
  const bridge = getApkShareBridge();
  if (!bridge) {
    return null;
  }
  try {
    return await bridge.getApkInfo();
  } catch {
    return null;
  }
}

export async function shareInstalledOmnicalcApk(): Promise<ApkShareOutcome> {
  if (Platform.OS !== 'android') {
    return {
      ok: false,
      reason: 'unsupported_platform',
      message: buildMissingApkMessage('unsupported_platform', Platform.OS),
    };
  }

  const bridge = getApkShareBridge();
  if (!bridge) {
    return {
      ok: false,
      reason: 'native_unavailable',
      message: buildMissingApkMessage('native_unavailable', Platform.OS),
    };
  }

  try {
    const result = await bridge.shareApk();
    return {
      ok: Boolean(result.ok),
      reason: result.reason,
      message: result.message || buildMissingApkMessage(result.reason, Platform.OS),
      fileName: result.fileName,
      sourcePath: result.sourcePath,
      sizeBytes: result.sizeBytes,
    };
  } catch (error) {
    return {
      ok: false,
      reason: 'share_failed',
      message:
        error instanceof Error && error.message
          ? error.message
          : buildMissingApkMessage('share_failed', Platform.OS),
    };
  }
}
