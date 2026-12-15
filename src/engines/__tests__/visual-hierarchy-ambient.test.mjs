import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  AMBIENT_LIGHTING_TIMING,
  CINEMATIC_DUST_PARTICLES,
} from '../../constants/ambient-lighting.ts';
import { CALCULATOR_CATEGORIES, MAIN_MODULES } from '../../constants/catalog.ts';
import {
  getAllChildSubmodules,
  getChildSubmodule,
  getChildSubmodulesForCategory,
} from '../../constants/hierarchy.ts';
import {
  CATEGORY_ICON_REGISTRY,
  MODULE_ICON_REGISTRY,
  getCategoryIconSpec,
  getModuleIconSpec,
} from '../../constants/icon-registry.ts';
import { getFormulaById } from '../../services/formula-service.ts';
import { searchGlobalCatalog } from '../../services/global-search.ts';

describe('Settings Submodules, Creator Details & UI Refinements', () => {
  it('links Creator Information, GitHub, and LinkedIn in Settings About section and About screen', () => {
    const settingsSrc = fs.readFileSync(path.resolve('src/app/(tabs)/settings.tsx'), 'utf8');
    const aboutSrc = fs.readFileSync(path.resolve('src/app/about.tsx'), 'utf8');
    const brandHeaderSrc = fs.readFileSync(path.resolve('src/components/ui/brand-header.tsx'), 'utf8');
    const exprCalcSrc = fs.readFileSync(
      path.resolve('src/components/calculators/expression-calculator-view.tsx'),
      'utf8'
    );

    const hasExactHttpsLiteral = (source, expectedHost, expectedPath) => {
      for (const match of source.matchAll(/['"](https:\/\/[^'"]+)['"]/g)) {
        try {
          const parsed = new URL(match[1]);
          if (
            parsed.protocol === 'https:' &&
            parsed.hostname === expectedHost &&
            parsed.pathname === expectedPath
          ) {
            return true;
          }
        } catch {
          // Ignore malformed literal
        }
      }
      return false;
    };

    assert.ok(settingsSrc.includes('Reddy Shaikh Mohammad Khalid'));
    assert.ok(hasExactHttpsLiteral(settingsSrc, 'github.com', '/khalid786-star'));
    assert.ok(
      hasExactHttpsLiteral(settingsSrc, 'www.linkedin.com', '/in/shaik-mohammad-khalid-43a6ab39a')
    );
    assert.ok(settingsSrc.includes("router.push('/about')"));

    assert.equal(brandHeaderSrc.includes('>Offline<'), false);
    assert.equal(brandHeaderSrc.includes('offlinePill'), false);
    assert.ok(exprCalcSrc.includes("action: 'backspace'"));
    assert.ok(exprCalcSrc.includes('span: 2'));
    assert.ok(exprCalcSrc.includes('flex: keySpan'));

    assert.ok(aboutSrc.includes('Reddy Shaikh Mohammad Khalid'));
    assert.ok(hasExactHttpsLiteral(aboutSrc, 'github.com', '/khalid786-star'));
    assert.ok(
      hasExactHttpsLiteral(aboutSrc, 'www.linkedin.com', '/in/shaik-mohammad-khalid-43a6ab39a')
    );
    assert.equal(aboutSrc.includes('TypeScript'), false);
    assert.equal(aboutSrc.includes('Expo SDK'), false);
  });

  it('removes Recently Used & Recently Searched from Home, retains History, and puts APK Share in BrandHeader', () => {
    const homeSrc = fs.readFileSync(path.resolve('src/app/(tabs)/index.tsx'), 'utf8');
    const brandHeaderSrc = fs.readFileSync(path.resolve('src/components/ui/brand-header.tsx'), 'utf8');
    const historySrc = fs.readFileSync(path.resolve('src/app/(tabs)/history.tsx'), 'utf8');
    assert.equal(homeSrc.includes('Recent Calculators'), false);
    assert.equal(homeSrc.includes('RecentSearchesBar'), false);
    assert.equal(homeSrc.includes('onSelectRecentSearch'), false);
    assert.equal(homeSrc.includes('API key'), false);
    assert.equal(homeSrc.includes('No account'), false);
    assert.ok(homeSrc.includes('Ask with ChatGPT'));
    assert.ok(brandHeaderSrc.includes('Share OMNICALC APK'));
    assert.ok(brandHeaderSrc.includes('shareInstalledOmnicalcApk'));
    assert.ok(historySrc.includes('Recent Calculators'));
    assert.ok(historySrc.includes('Recently Visited Categories'));
    assert.ok(homeSrc.includes('Favourites'));
    assert.ok(homeSrc.includes('/scientific-calculator'));
    assert.ok(fs.existsSync(path.resolve('src/app/scientific-calculator.tsx')));
  });
});

describe('Gemini-Inspired Dark Geometric Icon Registry & APK Share', () => {
  it('maps every Main Module and all 16 Calculator Categories to geometric icon specs', () => {
    for (const mod of MAIN_MODULES) {
      const spec = getModuleIconSpec(mod.iconName);
      assert.ok(MODULE_ICON_REGISTRY[mod.iconName]);
      assert.ok(spec.kind.startsWith('module-'));
    }

    for (const cat of CALCULATOR_CATEGORIES) {
      const spec = getCategoryIconSpec(cat.iconName);
      assert.ok(CATEGORY_ICON_REGISTRY[cat.iconName]);
      assert.ok(spec.energyColor.startsWith('#'));
    }

    assert.equal(MODULE_ICON_REGISTRY.Cog.energyColor, '#C084FC');
    assert.equal(MODULE_ICON_REGISTRY.BookOpen.energyColor, '#FCD34D');
    assert.equal(CATEGORY_ICON_REGISTRY.Wrench.kind, 'engineering-helmet');
    assert.equal(CATEGORY_ICON_REGISTRY.Wrench.energyColor, '#FBBF24');
    assert.equal(CATEGORY_ICON_REGISTRY.FlaskConical.energyColor, '#C084FC');

    const omniIconSrc = fs.readFileSync(path.resolve('src/components/ui/omni-icon.tsx'), 'utf8');
    const physicsViewSrc = fs.readFileSync(
      path.resolve('src/components/calculators/physics-view.tsx'),
      'utf8'
    );
    assert.ok(omniIconSrc.includes("case 'engineering-helmet':"));
    assert.ok(omniIconSrc.includes("case 'chemistry-flask':"));
    assert.ok(omniIconSrc.includes("case 'nav-home':"));
    assert.ok(omniIconSrc.includes("case 'nav-share-apk':"));
    assert.ok(omniIconSrc.includes("case 'assistant-spark':"));
    assert.ok(omniIconSrc.includes('fourPointSpark'));
    assert.ok(omniIconSrc.includes('renderSolidIllustration'));
    assert.equal(omniIconSrc.includes('Faceted Glass Crystal Shell'), false);
    assert.ok(physicsViewSrc.includes('NumFieldWithUnit'));
  });

  it('excludes ChatGPT logo from Home and provides real APK sharing service', () => {
    const homeSrc = fs.readFileSync(path.resolve('src/app/(tabs)/index.tsx'), 'utf8');
    const settingsSrc = fs.readFileSync(path.resolve('src/app/(tabs)/settings.tsx'), 'utf8');
    const apkServiceSrc = fs.readFileSync(path.resolve('src/services/apk-share-service.ts'), 'utf8');
    assert.equal(homeSrc.includes('ChatGptLogo'), false);
    assert.ok(homeSrc.includes('assistant-spark'));
    assert.ok(settingsSrc.includes('shareInstalledOmnicalcApk'));
    assert.ok(apkServiceSrc.includes('NativeModules.ApkShare'));
  });
});

describe('Cinematic Ambient Lighting Background', () => {
  it('defines subtle dust particles and slow sweeps and integrates via ScreenContainer', () => {
    assert.ok(CINEMATIC_DUST_PARTICLES.length >= 10);
    assert.ok(AMBIENT_LIGHTING_TIMING.diagonalSweepTravelMs >= 4000);
    assert.ok(AMBIENT_LIGHTING_TIMING.diagonalSweepRestMs >= 5000);

    const bgSrc = fs.readFileSync(
      path.resolve('src/components/ui/cinematic-ambient-background.tsx'),
      'utf8'
    );
    const containerSrc = fs.readFileSync(
      path.resolve('src/components/ui/screen-container.tsx'),
      'utf8'
    );

    assert.ok(bgSrc.includes('useMotionEnabled'));
    assert.ok(bgSrc.includes('diagSweepGrad'));
    assert.ok(bgSrc.includes('horizSweepGrad'));
    assert.ok(bgSrc.includes('topEdgeVolumetric'));
    assert.ok(containerSrc.includes('CinematicAmbientBackground'));
  });
});

describe('Multi-Level Calculator Hierarchy & Child Workspace', () => {
  it('covers all 16 categories with child submodules and valid UNIFIED_FORMULAS links', () => {
    const allChildren = getAllChildSubmodules();
    assert.ok(allChildren.length >= 70, `Expected >= 70 child submodules, got ${allChildren.length}`);

    for (const cat of CALCULATOR_CATEGORIES) {
      const children = getChildSubmodulesForCategory(cat.id);
      assert.ok(children.length >= 2, `Expected >= 2 child topics for ${cat.id}`);
      for (const child of children) {
        assert.equal(child.categoryId, cat.id);
        assert.ok(child.title.length > 0);
        assert.ok(child.formulaBanner.length > 0);
        assert.ok(getChildSubmodule(cat.id, child.id)?.id === child.id);
        for (const fId of child.formulaIds) {
          assert.ok(getFormulaById(fId), `Dangling formulaId ${fId} in ${cat.id}/${child.id}`);
        }
      }
    }

    const layoutSrc = fs.readFileSync(path.resolve('src/app/_layout.tsx'), 'utf8');
    const workspaceSrc = fs.readFileSync(
      path.resolve('src/app/calculator/[categoryId]/[topicId].tsx'),
      'utf8'
    );
    assert.ok(layoutSrc.includes('name="calculator/[categoryId]/[topicId]"'));
    assert.ok(layoutSrc.includes('name="scientific-calculator"'));
    assert.ok(workspaceSrc.includes('FormulaSheetModal'));
    assert.ok(workspaceSrc.includes("label: 'Calculator'"));
    assert.ok(workspaceSrc.includes("label: 'Formula'"));
    assert.ok(workspaceSrc.includes("label: 'Examples'"));
    assert.ok(workspaceSrc.includes('CategoryCalculatorRenderer'));

    // Verify all 8 Physics topics and 5 Engineering topics exist
    const physicsTopics = getChildSubmodulesForCategory('cat-5-physics').map((c) => c.id);
    assert.deepEqual(physicsTopics, [
      'motion',
      'force',
      'work-energy',
      'gravitation',
      'thermodynamics',
      'waves-sound',
      'electricity',
      'optics',
    ]);

    const engTopics = getChildSubmodulesForCategory('cat-6-engineering').map((c) => c.id);
    assert.deepEqual(engTopics, ['electrical', 'mechanical', 'civil', 'electronics', 'computer']);
  });

  it('integrates Global Search across Home and Explore with hierarchy breadcrumbs', () => {
    const homeSrc = fs.readFileSync(path.resolve('src/app/(tabs)/index.tsx'), 'utf8');
    const exploreSrc = fs.readFileSync(path.resolve('src/app/(tabs)/explore.tsx'), 'utf8');
    assert.ok(homeSrc.includes('searchGlobalCatalog'));
    assert.ok(homeSrc.includes('GlobalSearchResults'));
    assert.ok(exploreSrc.includes('searchGlobalCatalog'));
    assert.ok(exploreSrc.includes('GlobalSearchResults'));

    const forceResults = searchGlobalCatalog('Force');
    const forceTopic = forceResults.find((r) => r.key === 'child:cat-5-physics:force');
    assert.ok(forceTopic, 'Expected Force & Laws of Motion in Global Search');
    assert.equal(forceTopic.breadcrumb, 'Engineering → Physics → Force & Laws of Motion');
    assert.ok(forceResults.some((r) => r.kind === 'formula'));
    assert.ok(forceResults.some((r) => r.kind === 'category'));

    const forceCalcResults = searchGlobalCatalog('Force Calculator');
    assert.ok(forceCalcResults.some((r) => r.key === 'child:cat-5-physics:force'));

    const gravResults = searchGlobalCatalog('gravitation');
    assert.ok(gravResults.some((r) => r.key === 'child:cat-5-physics:gravitation'));

    const cpuResults = searchGlobalCatalog('cpu');
    assert.ok(cpuResults.some((r) => r.key === 'child:cat-6-engineering:computer'));
  });

  it('wires app-wide animations, deferred background/visit scheduling, virtualized lists, and SQLite recovery guards', () => {
    const bgSrc = fs.readFileSync(
      path.resolve('src/components/ui/cinematic-ambient-background.tsx'),
      'utf8'
    );
    const guardBackSrc = fs.readFileSync(path.resolve('src/hooks/use-guarded-back.ts'), 'utf8');
    const contextSrc = fs.readFileSync(path.resolve('src/context/app-context.tsx'), 'utf8');
    const layoutSrc = fs.readFileSync(path.resolve('src/app/_layout.tsx'), 'utf8');
    assert.ok(bgSrc.includes('useFocusEffect'));
    assert.ok(bgSrc.includes('AppState'));
    assert.ok(bgSrc.includes('CINEMATIC_DUST_PARTICLES.slice(0, 4)'));
    assert.ok(bgSrc.includes('setTimeout'));
    assert.ok(guardBackSrc.includes('Keyboard.dismiss()'));
    assert.ok(contextSrc.includes('setTimeout'));
    assert.ok(layoutSrc.includes('export function ErrorBoundary'));

    const calcViewsWithButton = [
      'physics-view.tsx',
      'engineering-view.tsx',
      'advanced-math-view.tsx',
      'chemistry-view.tsx',
      'date-time-view.tsx',
      'diploma-view.tsx',
      'financial-view.tsx',
      'geometry-view.tsx',
      'health-view.tsx',
      'number-system-view.tsx',
      'special-calculators-view.tsx',
      'speed-motion-view.tsx',
      'statistics-view.tsx',
    ];
    for (const file of calcViewsWithButton) {
      const content = fs.readFileSync(path.resolve('src/components/calculators', file), 'utf8');
      assert.ok(content.includes('CalculateButton'), `Missing CalculateButton in ${file}`);
    }

    for (const virtualFile of [
      'src/app/(tabs)/history.tsx',
      'src/app/favourites.tsx',
      'src/components/formulas/formula-library-view.tsx',
    ]) {
      const content = fs.readFileSync(path.resolve(virtualFile), 'utf8');
      assert.ok(content.includes('FlatList'), `Expected FlatList virtualization in ${virtualFile}`);
    }

    const dbSrc = fs.readFileSync(path.resolve('src/services/database.ts'), 'utf8');
    assert.ok(dbSrc.includes('isDatabaseReady'));
    assert.ok(dbSrc.includes('getDatabaseStatus'));
    assert.ok(dbSrc.includes('resetDatabaseConnection'));
    assert.ok(dbSrc.includes('dbPromise = null'));
  });
});
