import React from 'react';

import { AdvancedMathView } from '@/components/calculators/advanced-math-view';
import { ChemistryView } from '@/components/calculators/chemistry-view';
import { DateTimeView } from '@/components/calculators/date-time-view';
import { DiplomaView } from '@/components/calculators/diploma-view';
import { EngineeringView } from '@/components/calculators/engineering-view';
import { ExpressionCalculatorView } from '@/components/calculators/expression-calculator-view';
import { FinancialView } from '@/components/calculators/financial-view';
import { GeometryView } from '@/components/calculators/geometry-view';
import { HealthView } from '@/components/calculators/health-view';
import { NumberSystemView } from '@/components/calculators/number-system-view';
import { PhysicsView } from '@/components/calculators/physics-view';
import { SpecialCalculatorsView } from '@/components/calculators/special-calculators-view';
import { SpeedMotionView } from '@/components/calculators/speed-motion-view';
import { StatisticsView } from '@/components/calculators/statistics-view';
import { UnitConverterView } from '@/components/calculators/unit-converter-view';

interface CategoryCalculatorRendererProps {
  categoryId: string;
  categoryName: string;
  initialTopic?: string;
  lockTopic?: boolean;
}

export function CategoryCalculatorRenderer({
  categoryId,
  categoryName,
  initialTopic,
  lockTopic = false,
}: CategoryCalculatorRendererProps) {
  switch (categoryId) {
    case 'cat-1-basic-calculator':
      return (
        <ExpressionCalculatorView
          mode="basic"
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
        />
      );
    case 'cat-2-scientific-calculator':
      return (
        <ExpressionCalculatorView
          mode="scientific"
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
        />
      );
    case 'cat-3-advanced-mathematics':
      return (
        <AdvancedMathView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-4-geometry':
      return (
        <GeometryView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-5-physics':
      return (
        <PhysicsView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-6-engineering':
      return (
        <EngineeringView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-7-diploma-calculator':
      return (
        <DiplomaView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-8-health-calculator':
      return (
        <HealthView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-9-speed-and-motion':
      return (
        <SpeedMotionView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-10-unit-converter':
      return (
        <UnitConverterView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-11-financial-calculator':
      return (
        <FinancialView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-12-statistics':
      return (
        <StatisticsView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-13-number-system':
      return (
        <NumberSystemView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-14-date-and-time':
      return (
        <DateTimeView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-15-special-calculators':
      return (
        <SpecialCalculatorsView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    case 'cat-16-chemistry':
      return (
        <ChemistryView
          categoryId={categoryId}
          categoryName={categoryName}
          initialTopic={initialTopic}
          lockTopic={lockTopic}
        />
      );
    default:
      return null;
  }
}
