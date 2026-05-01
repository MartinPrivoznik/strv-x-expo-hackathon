import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { BuildStep } from '@/components/shisha/build-step';
import { ConfirmStep } from '@/components/shisha/confirm-step';
import { StrengthStep } from '@/components/shisha/strength-step';
import { ShishaSuccessView } from '@/components/shisha/success-view';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

const NUM_STEPS = 3;
const EYEBROWS = [
  'Shisha · Step 1 of 3',
  'Shisha · Step 2 of 3',
  'Shisha · Step 3 of 3',
];

export default function ShishaPager() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { shisha, resetShisha, resetTea } = useOrder();

  // Standard ScrollView ref so we can call .scrollTo({ x, animated }) from JS.
  // (Reanimated's `scrollTo` is a worklet — calling it from a button onPress no-ops.)
  // The wrapped Animated.ScrollView still forwards the underlying ScrollView API.
  const scrollRef = useRef<Animated.ScrollView>(null);
  const progress = useSharedValue(0); // 0..NUM_STEPS-1 — drives the dots
  const [page, setPage] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Gating: forward swipe is impossible until the current step is complete.
  // We only render up to (maxUnlocked + 1) pages, so the ScrollView's content
  // physically extends only as far as the user is allowed — no overshoot.
  const isBowlFull = shisha.ingredients.length === 10;
  const maxUnlocked = isBowlFull ? NUM_STEPS - 1 : 0;
  const visiblePages = Math.min(NUM_STEPS, maxUnlocked + 1);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      progress.value = width > 0 ? e.contentOffset.x / width : 0;
    },
    onMomentumEnd: (e) => {
      const idx = Math.round(e.contentOffset.x / Math.max(width, 1));
      runOnJS(setPage)(idx);
    },
  });

  const goToPage = useCallback(
    (idx: number) => {
      const target = Math.max(0, Math.min(NUM_STEPS - 1, idx));
      // Native ScrollView.scrollTo runs from any thread.
      scrollRef.current?.scrollTo({ x: target * width, animated: true });
      setPage(target);
    },
    [width],
  );

  const handleBack = useCallback(() => {
    // Always exits the wizard back to the shisha/tea selection screen.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(access)/home');
    }
  }, [router]);

  const handleContinueFromBuild = useCallback(() => {
    if (!isBowlFull) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }
    goToPage(1);
  }, [isBowlFull, goToPage]);

  const handleContinueFromStrength = useCallback(() => {
    goToPage(2);
  }, [goToPage]);

  const handleSubmitted = useCallback(() => {
    setSubmitted(true);
  }, []);

  if (submitted) {
    return (
      <ShishaSuccessView
        onDone={() => {
          resetShisha();
          resetTea();
          router.replace('/(access)/home');
        }}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.headerWrap}>
        <StepHeader
          totalSteps={NUM_STEPS}
          eyebrow={EYEBROWS[page]}
          progress={progress}
          onBack={handleBack}
        />
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        decelerationRate="fast"
        style={styles.scroll}
      >
        <View style={[styles.page, { width }]}>
          <BuildStep onContinue={handleContinueFromBuild} isActive={page === 0} />
        </View>
        {visiblePages >= 2 ? (
          <View style={[styles.page, { width }]}>
            <StrengthStep onContinue={handleContinueFromStrength} />
          </View>
        ) : null}
        {visiblePages >= 3 ? (
          <View style={[styles.page, { width }]}>
            <ConfirmStep onSubmitted={handleSubmitted} />
          </View>
        ) : null}
      </Animated.ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { flex: 1 },
  page: { flex: 1 },
});
