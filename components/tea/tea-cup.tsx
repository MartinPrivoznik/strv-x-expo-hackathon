import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import type { TeawareId } from '@/store/order-store';

type Props = {
  variant: TeawareId;
  /** Brewed tea color visible inside the cup. */
  teaColor?: string;
  size?: number;
  delay?: number;
};

type CupSkin = {
  body: string;
  rim: string;
  border: string;
  pattern?: string;
};

const SKINS: Record<TeawareId, CupSkin> = {
  glass: {
    body: 'rgba(238, 248, 252, 0.55)',
    rim: 'rgba(238, 248, 252, 0.9)',
    border: 'rgba(120, 150, 165, 0.7)',
  },
  clay: {
    body: '#A85E43',
    rim: '#7A3F2A',
    border: '#5A2D1E',
  },
  decorated: {
    body: '#F1ECDF',
    rim: '#D4A574',
    border: '#8C6C40',
    pattern: '#A85E43',
  },
};

export function TeaCup({ variant, teaColor, size = 36, delay = 0 }: Props) {
  const skin = SKINS[variant];

  return (
    <Animated.View
      entering={FadeIn.delay(delay).duration(360)}
      exiting={FadeOut.duration(160)}
      style={[
        styles.wrap,
        { width: size * 1.05, height: size },
      ]}
    >
      {/* Cup body — slightly rounded sides */}
      <View
        style={[
          styles.body,
          {
            width: size * 0.95,
            height: size * 0.85,
            backgroundColor: skin.body,
            borderColor: skin.border,
            borderRadius: size * 0.18,
            borderBottomLeftRadius: size * 0.4,
            borderBottomRightRadius: size * 0.4,
          },
        ]}
      >
        {/* Brewed tea inside (visible through glass and as fill in opaque cups) */}
        {teaColor ? (
          <View
            style={[
              styles.liquid,
              {
                backgroundColor: teaColor,
                opacity: variant === 'glass' ? 0.85 : 0.65,
              },
            ]}
          />
        ) : null}

        {/* Decorated cup — small ornament dot near rim */}
        {skin.pattern ? (
          <>
            <View style={[styles.ornament, { left: '20%', backgroundColor: skin.pattern }]} />
            <View style={[styles.ornament, { left: '50%', backgroundColor: skin.pattern }]} />
            <View style={[styles.ornament, { left: '80%', backgroundColor: skin.pattern }]} />
          </>
        ) : null}

        {/* Tiny gloss for round-cup feel */}
        <View style={styles.gloss} />
      </View>

      {/* Rim — slightly wider band on top */}
      <View
        style={[
          styles.rim,
          {
            width: size * 1.05,
            height: size * 0.12,
            backgroundColor: skin.rim,
            borderColor: skin.border,
            borderRadius: size * 0.08,
          },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  rim: {
    position: 'absolute',
    top: 0,
    borderWidth: 1,
    zIndex: 2,
  },
  body: {
    borderWidth: 1,
    overflow: 'hidden',
    marginTop: 4,
    zIndex: 1,
  },
  liquid: {
    position: 'absolute',
    bottom: 0,
    left: 1,
    right: 1,
    height: '60%',
  },
  ornament: {
    position: 'absolute',
    top: '20%',
    width: 3,
    height: 3,
    borderRadius: 2,
    transform: [{ translateX: -1.5 }],
  },
  gloss: {
    position: 'absolute',
    top: '12%',
    left: '8%',
    width: '20%',
    height: '30%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 100,
    transform: [{ rotate: '-15deg' }],
  },
});
