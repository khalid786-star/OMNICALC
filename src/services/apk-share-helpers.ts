export type ApkShareReason =
  | 'shared'
  | 'unsupported_platform'
  | 'expo_go_runtime'
  | 'missing_apk'
  | 'native_unavailable'
  | 'share_failed';

export function formatApkSizeLabel(sizeBytes: number): string {
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return 'Unknown size';
  }
  const mb = sizeBytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function buildMissingApkMessage(reason: ApkShareReason, platformOs: string): string {
  switch (reason) {
    case 'unsupported_platform':
      return `APK file sharing is only supported on Android devices (current runtime: ${platformOs}).`;
    case 'expo_go_runtime':
      return 'APK sharing requires the installed standalone OMNICALC Android release APK. Expo Go runs JavaScript inside the Expo Go host package.';
    case 'missing_apk':
      return 'The installed OMNICALC APK file could not be found on this device. Reinstall the release APK and try again.';
    case 'native_unavailable':
      return 'Native APK sharing is unavailable in this runtime. Install the standalone OMNICALC Android release build.';
    case 'share_failed':
      return 'Android could not open the share sheet for the APK file.';
    case 'shared':
      return 'Opened Android share sheet with the OMNICALC release APK.';
  }
}
