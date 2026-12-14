import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import type { OmniIconKind } from '@/constants/icon-registry';

interface OmniIconProps {
  kind: OmniIconKind;
  size?: number;
  accentColor?: string;
  secondaryColor?: string;
  framed?: boolean;
}

/**
 * Even-odd filled elliptical ring path centered at (16, 16) with outer radii (rx, ry)
 * and inner cutout radii (rx - t, ry - t) using solid even-odd geometry.
 */
function filledEllipseRingPath(rx: number, ry: number, thickness: number): string {
  const irx = Math.max(1, rx - thickness);
  const iry = Math.max(1, ry - thickness);
  return [
    `M ${16 - rx} 16`,
    `A ${rx} ${ry} 0 1 0 ${16 + rx} 16`,
    `A ${rx} ${ry} 0 1 0 ${16 - rx} 16 Z`,
    `M ${16 - irx} 16`,
    `A ${irx} ${iry} 0 1 1 ${16 + irx} 16`,
    `A ${irx} ${iry} 0 1 1 ${16 - irx} 16 Z`,
  ].join(' ');
}

/** Concise 4-point geometric sparkle star centered at (cx, cy). */
function fourPointSpark(cx: number, cy: number, r: number, innerRatio = 0.28): string {
  const ir = r * innerRatio;
  return [
    `M ${cx} ${cy - r}`,
    `L ${cx + ir} ${cy - ir}`,
    `L ${cx + r} ${cy}`,
    `L ${cx + ir} ${cy + ir}`,
    `L ${cx} ${cy + r}`,
    `L ${cx - ir} ${cy + ir}`,
    `L ${cx - r} ${cy}`,
    `L ${cx - ir} ${cy - ir} Z`,
  ].join(' ');
}

/** Even-odd circular ring centered at (cx, cy). */
function filledCircleRing(cx: number, cy: number, outerR: number, thickness: number): string {
  const innerR = Math.max(0.8, outerR - thickness);
  return [
    `M ${cx - outerR} ${cy}`,
    `A ${outerR} ${outerR} 0 1 0 ${cx + outerR} ${cy}`,
    `A ${outerR} ${outerR} 0 1 0 ${cx - outerR} ${cy} Z`,
    `M ${cx - innerR} ${cy}`,
    `A ${innerR} ${innerR} 0 1 1 ${cx + innerR} ${cy}`,
    `A ${innerR} ${innerR} 0 1 1 ${cx - innerR} ${cy} Z`,
  ].join(' ');
}

/**
 * Gemini-inspired dark geometric icon system for OMNICALC:
 * Deep obsidian geometric frames, refined cyan/electric-blue/violet/silver facets,
 * abstract scientific silhouettes, and restrained four-point sparkle accents.
 */
export const OmniIcon = React.memo(function OmniIcon({
  kind,
  size = 34,
  accentColor = '#38BDF8',
  secondaryColor = '#087BFF',
  framed = true,
}: OmniIconProps) {
  const safeId = kind.replace(/[^a-zA-Z0-9_-]/g, '_');
  const gradMain = `geoMain-${safeId}`;
  const gradPlate = `geoPlate-${safeId}`;
  const gradSheen = `geoSheen-${safeId}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <LinearGradient id={gradPlate} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#091534" stopOpacity="1" />
          <Stop offset="60%" stopColor="#060D24" stopOpacity="1" />
          <Stop offset="100%" stopColor="#0E1538" stopOpacity="1" />
        </LinearGradient>
        <RadialGradient id={gradSheen} cx="24%" cy="20%" r="72%">
          <Stop offset="0%" stopColor={accentColor} stopOpacity="0.24" />
          <Stop offset="60%" stopColor={secondaryColor} stopOpacity="0.08" />
          <Stop offset="100%" stopColor="#050B20" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id={gradMain} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#F1F5F9" stopOpacity="1" />
          <Stop offset="42%" stopColor={accentColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={secondaryColor} stopOpacity="1" />
        </LinearGradient>
      </Defs>

      {framed ? (
        <G>
          <Rect
            x="1.2"
            y="1.2"
            width="29.6"
            height="29.6"
            rx="8.5"
            fill={`url(#${gradPlate})`}
            stroke={accentColor}
            strokeOpacity="0.34"
            strokeWidth="0.9"
          />
          <Rect x="1.8" y="1.8" width="28.4" height="28.4" rx="8" fill={`url(#${gradSheen})`} />
        </G>
      ) : null}

      {renderSolidIllustration(kind, gradMain, accentColor, secondaryColor)}
    </Svg>
  );
});

function renderSolidIllustration(
  kind: OmniIconKind,
  gradId: string,
  accent: string,
  secondary: string
) {
  const fillGrad = `url(#${gradId})`;

  switch (kind) {
    // Module 01: Scientific Calculator — Intersecting precision curves + geometric lattice + glint
    case 'module-scientific':
      return (
        <G>
          <Rect x="6.5" y="7" width="19" height="18" rx="4" fill="#0E224A" />
          <Path d="M8.5 21.5C11.5 11.5 15 11.5 18 16C20.2 19.3 22 14.2 23.5 10.5L23.5 14C21.6 19.2 19.2 22.8 16.5 18.6C14 14.8 11.8 15.6 9.8 22Z" fill={fillGrad} />
          <Circle cx="11.2" cy="11.2" r="1.9" fill="#E2E8F0" />
          <Circle cx="21.4" cy="21" r="1.8" fill={accent} />
          <Path d={fourPointSpark(22.5, 9.5, 2.7)} fill="#F8FAFC" />
        </G>
      );

    // #01 Basic Arithmetic — Clean geometric 4-quadrant operation grid
    case 'basic-arithmetic':
      return (
        <G>
          <Rect x="6.5" y="6.5" width="8.2" height="8.2" rx="2.2" fill="#1E3A8A" />
          <Rect x="17.3" y="6.5" width="8.2" height="8.2" rx="2.2" fill="#1E3A8A" />
          <Rect x="6.5" y="17.3" width="8.2" height="8.2" rx="2.2" fill="#1E3A8A" />
          <Rect x="17.3" y="17.3" width="8.2" height="8.2" rx="2.2" fill={fillGrad} />
          <Rect x="9.8" y="8.2" width="1.6" height="4.8" rx="0.8" fill="#E2E8F0" />
          <Rect x="8.2" y="9.8" width="4.8" height="1.6" rx="0.8" fill="#E2E8F0" />
          <Rect x="19" y="9.8" width="4.8" height="1.6" rx="0.8" fill="#38BDF8" />
          <Polygon points="8.6,19.4 9.7,18.4 12.6,21.3 11.5,22.4" fill="#38BDF8" />
          <Polygon points="11.5,18.4 12.6,19.4 9.7,22.4 8.6,21.3" fill="#38BDF8" />
          <Rect x="19" y="19.6" width="4.8" height="1.4" rx="0.7" fill="#050B20" />
          <Rect x="19" y="21.8" width="4.8" height="1.4" rx="0.7" fill="#050B20" />
        </G>
      );

    // Module 02 & Engineering Gear — Technical octagonal precision rotor with central aperture
    case 'module-engineering':
    case 'engineering-gear':
      return (
        <G>
          <Polygon
            points="16,5.2 21,7.4 25.8,9.8 25.6,15.5 26.8,19.6 22.8,24.4 16,26.8 9.2,24.4 5.2,19.6 6.4,15.5 6.2,9.8 11,7.4"
            fill={fillGrad}
          />
          <Circle cx="16" cy="16" r="5.6" fill="#091534" />
          <Path d={filledCircleRing(16, 16, 4.1, 1.4)} fill="#E2E8F0" fillRule="evenodd" />
          <Path d={fourPointSpark(24, 8, 2.5)} fill="#F8FAFC" />
        </G>
      );

    // Engineering Category — Technical geometric structural arch & beam bridge
    case 'engineering-helmet':
      return (
        <G>
          <Path d="M6.2 20.5C6.2 13.6 10.2 8.2 16 8.2C21.8 8.2 25.8 13.6 25.8 20.5Z" fill={fillGrad} />
          <Rect x="14.4" y="6.2" width="3.2" height="11.2" rx="1.6" fill="#F8FAFC" />
          <Rect x="5.2" y="20.2" width="21.6" height="3.2" rx="1.6" fill="#F59E0B" />
          <Path d={fourPointSpark(23.5, 9.2, 2.2)} fill="#FEF08A" />
        </G>
      );

    // Module 03 & Trig — Sculpted angular Sigma prism with luminous star vertex
    case 'module-math':
    case 'scientific-trig':
      return (
        <G>
          <Polygon
            points="23.8,6.5 8.2,6.5 8.2,10.2 16,16 8.2,21.8 8.2,25.5 23.8,25.5 23.8,21.6 14.2,21.6 20.8,16 14.2,10.4 23.8,10.4"
            fill={fillGrad}
          />
          <Path d={fourPointSpark(23.2, 16, 2.6)} fill="#F8FAFC" />
        </G>
      );

    // Module 04: Formula Reference — Abstract codex planes + central 4-point mathematical star
    case 'module-formulas':
      return (
        <G>
          <Path d="M6.2 8.4L15.2 10.6V24.6L6.2 22.4Z" fill="#B45309" />
          <Path d="M25.8 8.4L16.8 10.6V24.6L25.8 22.4Z" fill={fillGrad} />
          <Path d={fourPointSpark(16, 15.8, 5.2, 0.25)} fill="#FEF9C3" />
          <Circle cx="16" cy="15.8" r="1.4" fill="#F59E0B" />
        </G>
      );

    // Physics & Force — Precision even-odd orbital geometry + nucleus star
    case 'physics-atom':
    case 'force-vector': {
      const orbitBand = filledEllipseRingPath(11.4, 4.4, 1.5);
      return (
        <G>
          <Path d={orbitBand} fill="#12D9FF" fillRule="evenodd" transform="rotate(30 16 16)" />
          <Path d={orbitBand} fill="#60A5FA" fillRule="evenodd" transform="rotate(-30 16 16)" />
          <Path d={orbitBand} fill="#A78BFA" fillRule="evenodd" transform="rotate(90 16 16)" />
          <Path d={fourPointSpark(16, 16, 3.6, 0.34)} fill="#F8FAFC" />
          <Circle cx="24.2" cy="10.8" r="1.6" fill="#12D9FF" />
        </G>
      );
    }

    // Motion & Kinematics — Swept orbital velocity sphere with twin vector trails
    case 'motion-orb':
      return (
        <G>
          <Circle cx="18.6" cy="15.4" r="6.8" fill={fillGrad} />
          <Circle cx="20.4" cy="13.4" r="2.1" fill="#F8FAFC" />
          <Polygon points="5.2,11.6 13.4,11.6 11.4,14.2 5.2,14.2" fill="#12D9FF" />
          <Polygon points="6.8,17.2 14.8,17.2 12.6,19.8 6.8,19.8" fill="#A78BFA" />
          <Path d={fourPointSpark(10.5, 8.6, 2)} fill="#E2E8F0" />
        </G>
      );

    // Electricity & Magnetism — Geometric high-voltage facet bolt + circuit node
    case 'electric-bolt':
      return (
        <G>
          <Polygon points="18.8,5.6 9.4,16.8 15.6,16.8 13,26.4 23,14.6 16.8,14.6" fill={fillGrad} />
          <Path d={fourPointSpark(22.6, 9.2, 2.2)} fill="#F8FAFC" />
        </G>
      );

    // Work, Energy & Power — Kinetic radial star burst + energy vector
    case 'energy-surge':
      return (
        <G>
          <Path d={fourPointSpark(16, 16, 10.6, 0.28)} fill="#38BDF8" />
          <Polygon points="17.4,8.6 12.4,16.6 15.8,16.6 14.4,23.6 19.8,15.2 16.4,15.2" fill="#FDE047" />
        </G>
      );

    // Speed & Motion — Precision vector dial arc + swept indicator needle
    case 'speed-gauge':
      return (
        <G>
          <Path d="M6.4 21.4A10.4 10.4 0 0 1 13.6 6.6L14.8 10.6A6.4 6.4 0 0 0 10.4 19.8Z" fill="#22D3EE" />
          <Path d="M14.6 6.4A10.4 10.4 0 0 1 25.6 21.4L21.6 19.8A6.4 6.4 0 0 0 15.8 10.6Z" fill={fillGrad} />
          <Polygon points="14.6,18.2 17.4,19.6 22.8,10.2" fill="#F8FAFC" />
          <Circle cx="16" cy="19" r="2.6" fill="#12D9FF" />
        </G>
      );

    // Unit Converter — Symmetrical geometric twin chevrons
    case 'unit-convert':
      return (
        <G>
          <Polygon points="6.5,10.4 18.6,10.4 18.6,7 26,12.2 18.6,17.4 18.6,14 6.5,14" fill="#12D9FF" />
          <Polygon points="25.5,21.6 13.4,21.6 13.4,25 6,19.8 13.4,14.6 13.4,18 25.5,18" fill="#A78BFA" />
          <Path d={fourPointSpark(9, 8, 1.8)} fill="#F8FAFC" />
        </G>
      );

    // Chemistry — Precision molecular hexagon + faceted crystalline flask
    case 'chemistry-flask':
    case 'molecule-hex':
      return (
        <G>
          <Rect x="12.2" y="5.5" width="7.6" height="2.4" rx="1.2" fill="#E9D5FF" />
          <Path d="M13 7.8H19V12.6L25 22.8C25.7 24.1 24.7 25.8 23.1 25.8H8.9C7.3 25.8 6.3 24.1 7 22.8L13 12.6Z" fill="#7C3AED" />
          <Path d="M10.2 17.4H21.8L24.2 22.4C24.6 23.4 23.9 24.5 22.7 24.5H9.3C8.1 24.5 7.4 23.4 7.8 22.4Z" fill={fillGrad} />
          <Circle cx="13.5" cy="21" r="1.5" fill="#F8FAFC" />
          <Path d={fourPointSpark(22.6, 9.6, 2.3)} fill="#F5D0FE" />
        </G>
      );

    case 'dilution-drop':
      return (
        <G>
          <Path d="M16 5.6C16 5.6 23.8 14.2 23.8 19.6A7.8 7.8 0 0 1 8.2 19.6C8.2 14.2 16 5.6 16 5.6Z" fill={fillGrad} />
          <Circle cx="13.4" cy="19.6" r="1.8" fill="#F8FAFC" />
        </G>
      );

    // Math Functions — Precision coordinate curve + inflection star
    case 'math-function':
    case 'algebra-matrix':
    case 'log-curve':
      return (
        <G>
          <Rect x="7" y="7" width="1.6" height="18" rx="0.8" fill="#334155" />
          <Rect x="7" y="23.4" width="18" height="1.6" rx="0.8" fill="#334155" />
          <Path d="M8.6 22.4C13 22 15.2 10.2 23.4 9.6V12.8C17.4 13.4 15.4 24.6 8.6 24.8Z" fill={fillGrad} />
          <Path d={fourPointSpark(22.5, 10.8, 2.8)} fill="#F8FAFC" />
        </G>
      );

    // Geometry — Dual-facet geometric pyramid prism + star vertex
    case 'geometry-prism':
    case 'triangle-angle':
      return (
        <G>
          <Polygon points="16,6 25.8,24.6 6.2,24.6" fill="#38BDF8" />
          <Polygon points="16,6 25.8,24.6 16,24.6" fill="#1D4ED8" />
          <Path d={fourPointSpark(16, 6.8, 2.4)} fill="#F8FAFC" />
        </G>
      );

    // Gravitation — Concentric orbital disc + satellite node
    case 'gravitation-orbit':
      return (
        <G>
          <Path d={filledCircleRing(16, 16, 10.2, 2)} fill="#10B981" fillRule="evenodd" />
          <Circle cx="16" cy="16" r="5" fill={fillGrad} />
          <Circle cx="23.2" cy="9.2" r="2" fill="#F8FAFC" />
        </G>
      );

    // Thermodynamics — Clean geometric dual-layer thermal flame
    case 'heat-flame':
      return (
        <G>
          <Path d="M16.4 5.6C16.4 5.6 24.2 11.6 24.2 18.4A8.2 8.2 0 0 1 7.8 18.4C7.8 14.8 10.4 11.8 12.6 10.2C12.8 12.4 14 14 15.6 14C15 10.8 15.6 7.8 16.4 5.6Z" fill="#F97316" />
          <Path d="M16 13.4C16 13.4 20.2 16.6 20.2 20A4.2 4.2 0 0 1 11.8 20C11.8 17.4 14 15.2 16 13.4Z" fill="#FDE047" />
        </G>
      );

    // Waves & Acoustic — Balanced geometric frequency bars
    case 'waves-audio':
    case 'pressure-wave':
      return (
        <G>
          <Rect x="7.4" y="13.5" width="2.4" height="5" rx="1.2" fill="#7DD3FC" />
          <Rect x="11.1" y="9.8" width="2.4" height="12.4" rx="1.2" fill="#A78BFA" />
          <Rect x="14.8" y="6.8" width="2.4" height="18.4" rx="1.2" fill="#F8FAFC" />
          <Rect x="18.5" y="10.4" width="2.4" height="11.2" rx="1.2" fill="#38BDF8" />
          <Rect x="22.2" y="13.8" width="2.4" height="4.4" rx="1.2" fill="#818CF8" />
        </G>
      );

    // Optics — Precision refracting lens prism & focal rings
    case 'optics-ray':
      return (
        <G>
          <Path d={filledCircleRing(16, 16, 10, 2.1)} fill="#10B981" fillRule="evenodd" />
          <Path d={filledCircleRing(16, 16, 6.2, 2)} fill="#12D9FF" fillRule="evenodd" />
          <Path d={fourPointSpark(16, 16, 3.1, 0.34)} fill="#F8FAFC" />
        </G>
      );

    // Matter Cube — Isometric crystalline geometric cube
    case 'matter-cube':
      return (
        <G>
          <Polygon points="16,5.8 25.4,11 16,16.2 6.6,11" fill="#BAE6FD" />
          <Polygon points="6.6,11 16,16.2 16,26.4 6.6,21.2" fill="#087BFF" />
          <Polygon points="25.4,11 16,16.2 16,26.4 25.4,21.2" fill="#312E81" />
        </G>
      );

    // Binary System — Clean 2x2 logic matrix cells
    case 'binary-system':
      return (
        <G>
          <Rect x="7.2" y="7.2" width="7.4" height="7.4" rx="2" fill="#12D9FF" />
          <Rect x="17.4" y="7.2" width="7.4" height="7.4" rx="2" fill="#1E3A8A" />
          <Rect x="7.2" y="17.4" width="7.4" height="7.4" rx="2" fill="#1E3A8A" />
          <Rect x="17.4" y="17.4" width="7.4" height="7.4" rx="2" fill="#E2E8F0" />
          <Circle cx="21.1" cy="10.9" r="1.5" fill="#12D9FF" />
          <Circle cx="10.9" cy="21.1" r="1.5" fill="#A78BFA" />
        </G>
      );

    // Special Prism & Percentage — Faceted 4-point star + secondary glint
    case 'special-prism':
    case 'percentage-ratio':
      return (
        <G>
          <Path d={fourPointSpark(15.2, 16.4, 9.6, 0.32)} fill={fillGrad} />
          <Path d={fourPointSpark(23.5, 8.8, 3.2, 0.3)} fill="#F8FAFC" />
        </G>
      );

    // Diploma — Geometric mortarboard diamond plane + honors tassel
    case 'diploma-cap':
      return (
        <G>
          <Polygon points="16,7.4 26.4,13 16,18.6 5.6,13" fill={fillGrad} />
          <Path d="M10.2 16.4V21.6C10.2 23.4 12.8 24.8 16 24.8C19.2 24.8 21.8 23.4 21.8 21.6V16.4L16 19.6Z" fill="#1D4ED8" />
          <Rect x="23.4" y="14" width="2" height="7.2" rx="1" fill="#FCD34D" />
        </G>
      );

    // Health — Geometric vitality pulse waveform on clean silhouette
    case 'health-pulse':
      return (
        <G>
          <Path d="M16 25.4C16 25.4 6.4 19.2 6.4 12.6A5.2 5.2 0 0 1 16 9.6A5.2 5.2 0 0 1 25.6 12.6C25.6 19.2 16 25.4 16 25.4Z" fill="#0284C7" />
          <Polygon points="9.2,15 12.4,15 14.6,10.6 17,18.6 18.6,15 22.8,15 22.8,16.8 19.8,16.8 17,22.2 14.4,13.8 13.4,16.8 9.2,16.8" fill="#F8FAFC" />
        </G>
      );

    // Finance — Geometric ascending value bars + crest diamond
    case 'finance-vault':
    case 'finance-coin':
      return (
        <G>
          <Rect x="7.5" y="17.5" width="4.4" height="7.2" rx="1.4" fill="#10B981" />
          <Rect x="13.8" y="13.2" width="4.4" height="11.5" rx="1.4" fill="#22D3EE" />
          <Rect x="20.1" y="8.4" width="4.4" height="16.3" rx="1.4" fill="#FCD34D" />
          <Path d={fourPointSpark(10.2, 10.2, 2.8, 0.3)} fill="#F8FAFC" />
        </G>
      );

    // Statistics — Precision analytical distribution bars + trend apex
    case 'stats-chart':
    case 'probability-dice':
      return (
        <G>
          <Rect x="7.2" y="15.2" width="4.6" height="9.8" rx="1.5" fill="#38BDF8" />
          <Rect x="13.7" y="7.5" width="4.6" height="17.5" rx="1.5" fill="#F8FAFC" />
          <Rect x="20.2" y="11.5" width="4.6" height="13.5" rx="1.5" fill="#A78BFA" />
        </G>
      );

    // Date & Time — Concentric precision chronometer ring + hands
    case 'datetime-chrono':
    case 'calendar-day':
      return (
        <G>
          <Path d={filledCircleRing(16, 16, 10, 2.2)} fill={fillGrad} fillRule="evenodd" />
          <Rect x="15" y="9.8" width="2" height="6.8" rx="1" fill="#12D9FF" />
          <Rect x="15" y="15" width="5.6" height="2" rx="1" fill="#F8FAFC" />
          <Circle cx="16" cy="16" r="1.5" fill="#F8FAFC" />
        </G>
      );

    // Navigation: Home — Geometric portal arch + star apex
    case 'nav-home':
      return (
        <G>
          <Polygon points="16,6.4 25.4,14.2 25.4,24.8 18.8,24.8 18.8,17.8 13.2,17.8 13.2,24.8 6.6,24.8 6.6,14.2" fill={fillGrad} />
          <Path d={fourPointSpark(16, 12.2, 2.2)} fill="#060D24" />
        </G>
      );

    // Navigation: Explore — Geometric diamond compass needle + north star
    case 'nav-explore':
      return (
        <G>
          <Path d={filledCircleRing(16, 16, 10, 1.8)} fill={fillGrad} fillRule="evenodd" />
          <Polygon points="19.8,12.2 17.4,17.4 12.2,19.8 14.6,14.6" fill="#F8FAFC" />
          <Circle cx="16" cy="16" r="1.3" fill="#060D24" />
        </G>
      );

    // Navigation: History — Layered timeline bars + return node
    case 'nav-history':
      return (
        <G>
          <Rect x="7.5" y="9" width="17" height="2.8" rx="1.4" fill="#F8FAFC" />
          <Rect x="7.5" y="14.6" width="13.2" height="2.8" rx="1.4" fill={fillGrad} />
          <Rect x="7.5" y="20.2" width="9.8" height="2.8" rx="1.4" fill="#A78BFA" />
          <Path d={fourPointSpark(22.6, 20.6, 2.5)} fill="#12D9FF" />
        </G>
      );

    // Navigation: Settings — Precision octagonal control ring + center hub
    case 'nav-settings':
      return (
        <G>
          <Polygon
            points="16,6.4 22.8,9.2 25.6,16 22.8,22.8 16,25.6 9.2,22.8 6.4,16 9.2,9.2"
            fill={fillGrad}
          />
          <Circle cx="16" cy="16" r="4.6" fill="#060D24" />
          <Circle cx="16" cy="16" r="2.2" fill="#F8FAFC" />
        </G>
      );

    // Navigation: Favourites — Sculpted faceted star emblem
    case 'nav-favourites':
      return (
        <G>
          <Path d={fourPointSpark(16, 16, 9.6, 0.34)} fill={fillGrad} />
          <Circle cx="16" cy="16" r="2" fill="#FEF9C3" />
        </G>
      );

    // APK Share — Geometric upward transfer chevron from solid base deck
    case 'nav-share-apk':
      return (
        <G>
          <Polygon points="16,6.8 22.4,13.6 18,13.6 18,20.2 14,20.2 14,13.6 9.6,13.6" fill={fillGrad} />
          <Rect x="7.5" y="22.4" width="17" height="2.8" rx="1.4" fill="#E2E8F0" />
        </G>
      );

    // Ask with ChatGPT — Geometric 6-petal conversational rosette emblem
    case 'assistant-spark':
      return (
        <G>
          <Circle cx="16" cy="9.4" r="3.4" fill="#34D399" />
          <Circle cx="21.7" cy="12.7" r="3.4" fill="#10B981" />
          <Circle cx="21.7" cy="19.3" r="3.4" fill="#12D9FF" />
          <Circle cx="16" cy="22.6" r="3.4" fill="#38BDF8" />
          <Circle cx="10.3" cy="19.3" r="3.4" fill="#818CF8" />
          <Circle cx="10.3" cy="12.7" r="3.4" fill="#22D3EE" />
          <Circle cx="16" cy="16" r="5" fill="#060D24" />
          <Path d={fourPointSpark(16, 16, 3.3, 0.34)} fill="#F8FAFC" />
        </G>
      );
  }
}
