import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, LayoutChangeEvent, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GroupTabs } from '@/components/shisha/group-tabs';
import { HOOKAH_CROWN_OPENING_RATIO, HookahCrown } from '@/components/shisha/hookah-crown';
import { IngredientTile } from '@/components/shisha/ingredient-tile';
import { FLAVOR_GROUPS, type FlavorGroupId } from '@/components/shisha/ingredients';
import { PremixTile } from '@/components/shisha/premix-tile';
import { PREMIXES, type Premix } from '@/components/shisha/premixes';
import { ThrowParticle, type ThrowParticleSpec } from '@/components/shisha/throw-particle';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Radius, Spacing } from '@/constants/theme';
import { SHISHA_PRICE_CZK, formatCzk } from '@/lib/pricing';
import { useOrder, type IngredientId } from '@/store/order-store';

const COLUMNS = 4;
const SCREEN = Dimensions.get('window');

type Props = {
  onContinue: () => void;
  /** True while this step is the visible page. Heavy interactions are gated to it. */
  isActive: boolean;
};

export function BuildStep({ onContinue, isActive }: Props) {
  const palette = useThemePalette();
  const insets = useSafeAreaInsets();
  const { shisha, addIngredient, undoIngredient, resetShisha, applyPremix } = useOrder();

  const fillCount = shisha.ingredients.length;
  const fillPercent = fillCount * 10;
  const isFull = fillCount >= 10;

  const [activeGroup, setActiveGroup] = useState<FlavorGroupId>('fruity');
  const group = useMemo(
    () => FLAVOR_GROUPS.find((g) => g.id === activeGroup) ?? FLAVOR_GROUPS[0],
    [activeGroup],
  );

  // Particle layer
  const [particles, setParticles] = useState<ThrowParticleSpec[]>([]);
  const removeParticle = useCallback((id: string) => {
    setParticles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Crown anchor — measure where the bowl opening sits in screen coords
  const crownRef = useRef<View>(null);
  const [crownAnchor, setCrownAnchor] = useState<{ x: number; y: number } | null>(null);

  const measureCrown = useCallback(() => {
    crownRef.current?.measureInWindow((x, y, w, h) => {
      setCrownAnchor({ x: x + w / 2, y: y + h * HOOKAH_CROWN_OPENING_RATIO });
    });
  }, []);

  // Re-measure on activation — paging changes the crown's screen position.
  useEffect(() => {
    if (isActive) requestAnimationFrame(measureCrown);
  }, [isActive, measureCrown]);

  // Pulse the % when bowl tops up
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (isFull) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      pulse.value = withSequence(
        withSpring(1.12, { damping: 8, stiffness: 220 }),
        withSpring(1, { damping: 10, stiffness: 200 }),
      );
    }
  }, [isFull, pulse]);

  const percentStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const spawnBurst = useCallback(
    (id: IngredientId, opts: { count: number; missChance: number; staggerMs: number }) => {
      const target = crownAnchor ?? { x: SCREEN.width / 2, y: SCREEN.height * 0.28 };
      const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const handCenterX = SCREEN.width / 2 + (Math.random() - 0.5) * 80;
      const handY = SCREEN.height - insets.bottom - 110;

      const burst: ThrowParticleSpec[] = [];
      for (let i = 0; i < opts.count; i++) {
        const willMiss = Math.random() < opts.missChance;
        const startX = handCenterX + (Math.random() - 0.5) * 70;
        const startY = handY + (Math.random() - 0.5) * 24;
        const endX = willMiss
          ? Math.random() < 0.5
            ? -50 - Math.random() * 80
            : SCREEN.width + 50 + Math.random() * 80
          : target.x + (Math.random() - 0.5) * 56;
        const endY = willMiss
          ? target.y - 80 - Math.random() * 90
          : target.y + 6 + (Math.random() - 0.5) * 6;
        const arcHeight = 220 + Math.random() * 110;
        const rotateDeg = (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720);
        const duration = willMiss ? 880 + Math.random() * 220 : 700 + Math.random() * 180;
        const startDelay = i * opts.staggerMs + Math.random() * 25;
        const size = 30 + Math.random() * 14;

        burst.push({
          id: `${baseId}-${i}`,
          ingredientId: id,
          startX,
          startY,
          endX,
          endY,
          arcHeight,
          rotateDeg,
          duration,
          startDelay,
          size,
          miss: willMiss,
        });
      }
      setParticles((prev) => [...prev, ...burst]);
    },
    [crownAnchor, insets.bottom],
  );

  const handleThrow = useCallback(
    (id: IngredientId) => {
      if (!isActive) return;
      if (isFull) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft), 110);

      spawnBurst(id, {
        count: 5 + Math.floor(Math.random() * 4),
        missChance: 0.42,
        staggerMs: 35,
      });
      addIngredient(id);
    },
    [isActive, isFull, spawnBurst, addIngredient],
  );

  const handlePremix = useCallback(
    (premix: Premix) => {
      if (!isActive) return;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Throw a satisfying burst per ingredient slot, all hitting the bowl.
      premix.ingredients.forEach((id, idx) => {
        setTimeout(() => spawnBurst(id, { count: 1, missChance: 0, staggerMs: 0 }), idx * 60);
      });

      applyPremix(premix.ingredients);
    },
    [isActive, spawnBurst, applyPremix],
  );

  const handleUndo = () => {
    if (fillCount === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    undoIngredient();
  };

  const handleReset = () => {
    if (fillCount === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
    resetShisha();
  };

  const onCrownLayout = (_e: LayoutChangeEvent) => {
    requestAnimationFrame(measureCrown);
  };

  const rows = useMemo(() => {
    const items = group.ingredients;
    const out: typeof items[] = [];
    for (let i = 0; i < items.length; i += COLUMNS) {
      out.push(items.slice(i, i + COLUMNS));
    }
    return out;
  }, [group]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const id of shisha.ingredients) c[id] = (c[id] ?? 0) + 1;
    return c;
  }, [shisha.ingredients]);

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <View style={styles.titleRow}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700', flex: 1 }}>
            Build the bowl
          </ThemedText>
          <View style={[styles.pricePill, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <ThemedText variant="small" rounded color={palette.accent} style={{ fontWeight: '700' }}>
              {formatCzk(SHISHA_PRICE_CZK)}
            </ThemedText>
          </View>
        </View>
        <ThemedText variant="small" muted style={{ marginTop: 4 }}>
          Tap a flavor to throw it at the crown.
        </ThemedText>
      </View>

      <View style={styles.stage}>
        <View ref={crownRef} onLayout={onCrownLayout} collapsable={false}>
          <HookahCrown ingredients={shisha.ingredients} scale={0.85} />
        </View>
      </View>

      <View style={styles.statusRow}>
        <Animated.View
          style={[
            styles.percentChip,
            { backgroundColor: palette.surface, borderColor: palette.border },
            percentStyle,
          ]}
        >
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
            {fillPercent}%
          </ThemedText>
          <ThemedText variant="micro" muted>
            {isFull ? 'crown packed' : `${10 - fillCount} left`}
          </ThemedText>
        </Animated.View>

        <View style={styles.actionsRight}>
          <Pressable
            onPress={handleUndo}
            disabled={fillCount === 0}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: fillCount === 0 ? 0.4 : 1,
              },
            ]}
          >
            <Ionicons name="arrow-undo" size={16} color={palette.text} />
          </Pressable>
          <Pressable
            onPress={handleReset}
            disabled={fillCount === 0}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                opacity: fillCount === 0 ? 0.4 : 1,
              },
            ]}
          >
            <Ionicons name="refresh" size={16} color={palette.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.flavorPanel}>
        <GroupTabs groups={FLAVOR_GROUPS} active={activeGroup} onChange={setActiveGroup} />

        {activeGroup === 'mixes' ? (
          <ScrollView
            contentContainerStyle={styles.premixList}
            showsVerticalScrollIndicator={false}
          >
            {PREMIXES.map((p) => (
              <PremixTile
                key={p.id}
                premix={p}
                onPress={() => handlePremix(p)}
              />
            ))}
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          >
            {rows.map((row, ri) => (
              <View key={ri} style={styles.gridRow}>
                {row.map((ing) => (
                  <IngredientTile
                    key={ing.id}
                    ingredient={ing}
                    count={counts[ing.id] ?? 0}
                    disabled={isFull}
                    onPress={() => handleThrow(ing.id)}
                  />
                ))}
                {Array.from({ length: COLUMNS - row.length }).map((_, i) => (
                  <View key={`gap-${i}`} style={styles.gapCell} />
                ))}
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={[styles.footer, { borderTopColor: palette.border }]}>
        <Button
          label={isFull ? 'Set the strength' : `Continue · ${fillPercent}%`}
          onPress={onContinue}
          disabled={!isFull}
          iconRight={<Ionicons name="arrow-forward" size={18} color={palette.background} />}
        />
      </View>

      {/* Particle overlay — full-page absolute fill, screen-absolute coords */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        {particles.map((p) => (
          <ThrowParticle key={p.id} particle={p} onComplete={removeParticle} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  intro: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.md },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pricePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  stage: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  percentChip: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  actionsRight: { flexDirection: 'row', gap: Spacing.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flavorPanel: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  grid: { gap: Spacing.sm, paddingBottom: Spacing.md },
  gridRow: { flexDirection: 'row', gap: Spacing.sm },
  gapCell: { flex: 1, aspectRatio: 1 },
  premixList: { gap: Spacing.sm, paddingBottom: Spacing.md },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
