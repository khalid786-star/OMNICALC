import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  LOGO_ANIMATION_STAGES,
  LOGO_SEQUENCE_TIMING,
  LOGO_SPARK_PARTICLES,
  ORIGINAL_BOLT_INNER_HIGHLIGHT,
  ORIGINAL_BOLT_POLYGON,
} from '../../constants/logo-animation.ts';

describe('Logo Animation Sequence & Preservation', () => {
  it('defines all 6+ requested animation stages within totalSequenceMs in chronological flow', () => {
    const ids = LOGO_ANIMATION_STAGES.map((s) => s.id);
    assert.deepEqual(ids, [
      'intro',
      'lightSweep',
      'oCirculation',
      'lightningSparks',
      'lightningDynamicMove',
      'lightningReturn',
      'finalPulse',
    ]);

    for (const stage of LOGO_ANIMATION_STAGES) {
      assert.ok(stage.startMs >= 0);
      assert.ok(stage.endMs > stage.startMs);
      assert.ok(
        stage.endMs <= LOGO_SEQUENCE_TIMING.totalSequenceMs,
        `Stage ${stage.id} exceeds totalSequenceMs`
      );
    }

    const totalMs = LOGO_SEQUENCE_TIMING.totalSequenceMs + LOGO_SEQUENCE_TIMING.exitFadeMs;
    assert.ok(totalMs >= 1700 && totalMs <= 2250, `Expected 1.7-2.25s splash intro, got ${totalMs}ms`);
    assert.ok(
      LOGO_SEQUENCE_TIMING.finalPulseDurationMs >= 300 &&
        LOGO_SEQUENCE_TIMING.finalPulseDurationMs <= 500
    );

    const moveStage = LOGO_ANIMATION_STAGES.find((s) => s.id === 'lightningDynamicMove');
    const returnStage = LOGO_ANIMATION_STAGES.find((s) => s.id === 'lightningReturn');
    const pulseStage = LOGO_ANIMATION_STAGES.find((s) => s.id === 'finalPulse');
    assert.ok(moveStage && returnStage && pulseStage);
    assert.equal(returnStage.startMs, moveStage.endMs);
    assert.equal(pulseStage.startMs, returnStage.endMs);
  });

  it('defines spark particles and bolt polygon coordinates for non-destructive electric overlay', () => {
    assert.ok(ORIGINAL_BOLT_POLYGON.split(' ').length === 6);
    assert.ok(ORIGINAL_BOLT_INNER_HIGHLIGHT.split(' ').length === 6);
    assert.ok(LOGO_SPARK_PARTICLES.length >= 6);
  });

  it('preserves original omnicalc-icon.png, Reanimated layers, and reduced-motion guard', () => {
    const logoSource = fs.readFileSync(
      path.resolve('src/components/ui/animated-omni-logo.tsx'),
      'utf8'
    );
    const splashSource = fs.readFileSync(
      path.resolve('src/components/ui/launch-splash-overlay.tsx'),
      'utf8'
    );

    assert.ok(logoSource.includes('omnicalc-icon.png'));
    assert.ok(logoSource.includes('react-native-reanimated'));
    assert.ok(logoSource.includes('react-native-svg'));
    assert.ok(logoSource.includes('cinematicBeam'));
    assert.ok(logoSource.includes('ambientBlueGlow'));

    assert.ok(splashSource.includes('AnimatedOmniLogo'));
    assert.ok(splashSource.includes('useMotionEnabled'));
    assert.ok(splashSource.includes('onFinishRef.current?.()'));
  });
});
