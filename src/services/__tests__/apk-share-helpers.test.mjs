import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  buildMissingApkMessage,
  formatApkSizeLabel,
} from '../apk-share-helpers.ts';

describe('APK share helpers and native wiring', () => {
  it('formats APK sizes cleanly in MB and handles invalid inputs', () => {
    assert.equal(formatApkSizeLabel(0), 'Unknown size');
    assert.equal(formatApkSizeLabel(-100), 'Unknown size');
    assert.equal(formatApkSizeLabel(Number.NaN), 'Unknown size');
    assert.equal(formatApkSizeLabel(92_965_789), '88.7 MB');
  });

  it('produces clear user messages for all APK share fallback reasons', () => {
    assert.match(buildMissingApkMessage('unsupported_platform', 'ios'), /ios/i);
    assert.match(buildMissingApkMessage('expo_go_runtime', 'android'), /Expo Go/i);
    assert.match(buildMissingApkMessage('missing_apk', 'android'), /could not be found/i);
    assert.match(buildMissingApkMessage('native_unavailable', 'android'), /standalone OMNICALC/i);
    assert.match(buildMissingApkMessage('share_failed', 'android'), /share sheet/i);
    assert.match(buildMissingApkMessage('shared', 'android'), /Opened Android share sheet/i);
  });

  it('keeps native FileProvider, ApkShareModule, and Settings triggers wired', () => {
    const manifestSrc = fs.readFileSync(
      path.resolve('android/app/src/main/AndroidManifest.xml'),
      'utf8'
    );
    const providerPathsSrc = fs.readFileSync(
      path.resolve('android/app/src/main/res/xml/apk_share_paths.xml'),
      'utf8'
    );
    const moduleSrc = fs.readFileSync(
      path.resolve('android/app/src/main/java/com/omnicalc/app/ApkShareModule.kt'),
      'utf8'
    );
    const mainAppSrc = fs.readFileSync(
      path.resolve('android/app/src/main/java/com/omnicalc/app/MainApplication.kt'),
      'utf8'
    );
    const settingsSrc = fs.readFileSync(path.resolve('src/app/(tabs)/settings.tsx'), 'utf8');
    const versionSrc = fs.readFileSync(path.resolve('src/app/settings/version.tsx'), 'utf8');

    assert.ok(manifestSrc.includes('androidx.core.content.FileProvider'));
    assert.ok(manifestSrc.includes('.fileprovider'));
    assert.ok(providerPathsSrc.includes('shared-apk/'));
    assert.ok(moduleSrc.includes('FileProvider.getUriForFile'));
    assert.ok(moduleSrc.includes('application/vnd.android.package-archive'));
    assert.ok(mainAppSrc.includes('ApkSharePackage()'));
    assert.ok(settingsSrc.includes('shareInstalledOmnicalcApk'));
    assert.ok(versionSrc.includes('shareInstalledOmnicalcApk'));
  });
});
