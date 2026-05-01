import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';

type Props = {
  children?: ReactNode;
  width?: number;
  height?: number;
};

// Real-world reference: a Chinese cha hǎi — solid dark hardwood tray with
// parallel drainage slats and small corner feet. Colors stay constant in
// both schemes (wood is wood).
const WOOD_FRAME = '#3D2817';
const WOOD_SURFACE = '#54371F';
const WOOD_GROOVE = '#2E1D10';
const WOOD_HIGHLIGHT = '#7A4F2C';
const WOOD_GRAIN = 'rgba(255, 240, 220, 0.06)';
const TRAY_SHADOW = 'rgba(0, 0, 0, 0.35)';

const SLAT_GAP = 11;
const SLAT_THICKNESS = 1.5;
const FOOT_INSET = 14;
const FOOT_W = 22;
const FOOT_H = 8;
const FRAME_PAD = 10;

export function TeaTray({ children, width = 320, height = 180 }: Props) {
  // Slat positions inside the inner surface
  const innerHeight = height - FRAME_PAD * 2;
  const slatCount = Math.max(0, Math.floor(innerHeight / SLAT_GAP) - 1);

  return (
    <View style={[styles.outer, { width: width + 8 }]}>
      {/* Tray body — wooden frame with inset slatted surface */}
      <View
        style={[
          styles.tray,
          { width, height, backgroundColor: WOOD_FRAME },
        ]}
      >
        {/* Inset surface */}
        <View
          style={[
            styles.surface,
            {
              top: FRAME_PAD,
              left: FRAME_PAD,
              right: FRAME_PAD,
              bottom: FRAME_PAD,
              backgroundColor: WOOD_SURFACE,
            },
          ]}
        >
          {/* Slat grooves — thin dark horizontal lines */}
          {Array.from({ length: slatCount }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.groove,
                {
                  top: SLAT_GAP * (i + 1),
                  backgroundColor: WOOD_GROOVE,
                  height: SLAT_THICKNESS,
                },
              ]}
            />
          ))}
          {/* Subtle grain streaks */}
          <View style={[styles.grain, { left: '12%', backgroundColor: WOOD_GRAIN }]} />
          <View style={[styles.grain, { left: '38%', backgroundColor: WOOD_GRAIN }]} />
          <View style={[styles.grain, { left: '67%', backgroundColor: WOOD_GRAIN }]} />
          <View style={[styles.grain, { left: '88%', backgroundColor: WOOD_GRAIN }]} />

          {/* Inner shadow at the rim — gives a recessed feel */}
          <View pointerEvents="none" style={[styles.innerTopShadow, { backgroundColor: 'rgba(0,0,0,0.22)' }]} />
          <View pointerEvents="none" style={[styles.innerSideShadowL, { backgroundColor: 'rgba(0,0,0,0.18)' }]} />
          <View pointerEvents="none" style={[styles.innerSideShadowR, { backgroundColor: 'rgba(0,0,0,0.18)' }]} />
        </View>

        {/* Frame highlight on the top edge — light catches the rail */}
        <View pointerEvents="none" style={[styles.frameHighlight, { backgroundColor: WOOD_HIGHLIGHT }]} />

        {/* Children stage — placed ON the surface */}
        <View pointerEvents="box-none" style={styles.stage}>
          {children}
        </View>
      </View>

      {/* Feet — small dark blocks peeking below the tray */}
      <View pointerEvents="none" style={[styles.foot, { left: FOOT_INSET, backgroundColor: WOOD_GROOVE }]} />
      <View pointerEvents="none" style={[styles.foot, { right: FOOT_INSET, backgroundColor: WOOD_GROOVE }]} />

      {/* Drop shadow under the tray */}
      <View pointerEvents="none" style={[styles.shadow, { backgroundColor: TRAY_SHADOW }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
  },
  tray: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  surface: {
    position: 'absolute',
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  groove: {
    position: 'absolute',
    left: 6,
    right: 6,
    opacity: 0.85,
  },
  grain: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    opacity: 0.5,
  },
  innerTopShadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  innerSideShadowL: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 3,
  },
  innerSideShadowR: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 3,
  },
  frameHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    opacity: 0.5,
  },
  stage: {
    position: 'absolute',
    top: FRAME_PAD,
    left: FRAME_PAD,
    right: FRAME_PAD,
    bottom: FRAME_PAD,
  },
  foot: {
    position: 'absolute',
    bottom: -FOOT_H + 1,
    width: FOOT_W,
    height: FOOT_H,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  shadow: {
    position: 'absolute',
    bottom: -FOOT_H - 6,
    height: 8,
    left: '8%',
    right: '8%',
    borderRadius: 999,
    opacity: 0.4,
    transform: [{ scaleY: 0.5 }],
  },
});
