import React from 'react';

import { OmniIcon } from '@/components/ui/omni-icon';
import type { CategoryIconName, MainModule } from '@/constants/catalog';
import { getCategoryIconSpec, getModuleIconSpec } from '@/constants/icon-registry';

export function ModuleIcon({
  name,
  size = 32,
  color,
}: {
  name: MainModule['iconName'];
  size?: number;
  color: string;
}) {
  const spec = getModuleIconSpec(name);
  return <OmniIcon kind={spec.kind} size={size} accentColor={spec.energyColor} secondaryColor={color} />;
}

export function CategoryIcon({
  name,
  size = 30,
  color,
}: {
  name: CategoryIconName;
  size?: number;
  color: string;
}) {
  const spec = getCategoryIconSpec(name);
  return <OmniIcon kind={spec.kind} size={size} accentColor={spec.energyColor} secondaryColor={color} />;
}
