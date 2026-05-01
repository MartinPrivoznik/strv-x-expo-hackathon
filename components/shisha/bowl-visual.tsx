import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';

import { useThemePalette } from '@/components/ui/screen';
import { Radius } from '@/constants/theme';
import { INGREDIENT_BY_ID } from '@/components/shisha/ingredients';
import type { IngredientId } from '@/store/order-store';

type Props = {
  ingredients: IngredientId[]; // ordered, max 10 (10% each)
  size?: number;
};

export function BowlVisual({ ingredients, size = 240 }: Props) {
  const palette = useThemePalette();
  const layerHeight = size / 10;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View
        style={[
          styles.bowl,
          {
            width: size,
            height: size,
            backgroundColor: palette.surface,
            borderColor: palette.border,
          },
        ]}
      >
        <View style={[styles.fillContainer, { height: size - 8 }]}>
          {ingredients.map((id, idx) => {
            const ing = INGREDIENT_BY_ID[id];
            return (
              <Animated.View
                key={`${idx}-${id}`}
                entering={FadeIn.duration(380).easing(Easing.out(Easing.cubic))}
                exiting={FadeOut.duration(180)}
                layout={LinearTransition.springify().damping(18).stiffness(180)}
                style={[
                  styles.layer,
                  {
                    height: layerHeight,
                    backgroundColor: ing.color,
                  },
                ]}
              />
            );
          })}
        </View>
        <View style={[styles.gloss, { backgroundColor: 'rgba(255,255,255,0.18)' }]} />
        <View
          style={[
            styles.rim,
            { borderColor: palette.border, backgroundColor: palette.surfaceAlt },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  bowl: {
    borderRadius: Radius.pill,
    borderWidth: 2,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  fillContainer: {
    flexDirection: 'column-reverse',
    width: '100%',
    overflow: 'hidden',
  },
  layer: {
    width: '100%',
  },
  gloss: {
    position: 'absolute',
    top: '15%',
    left: '20%',
    width: '24%',
    height: '14%',
    borderRadius: 100,
    transform: [{ rotate: '-30deg' }],
  },
  rim: {
    position: 'absolute',
    top: -6,
    left: '15%',
    right: '15%',
    height: 16,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
  },
});
