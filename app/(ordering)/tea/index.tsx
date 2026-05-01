import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import { ConfirmStep } from '@/components/tea/confirm-step';
import { MethodStep } from '@/components/tea/method-step';
import { SelectStep } from '@/components/tea/select-step';
import { SetupStep } from '@/components/tea/setup-step';
import { TeaSuccessView } from '@/components/tea/success-view';
import { Screen } from '@/components/ui/screen';
import { StepHeader } from '@/components/ui/step-header';
import { Spacing } from '@/constants/theme';
import { useOrder } from '@/store/order-store';

const NUM_STEPS = 4;
const EYEBROWS = [
  'Tea · Step 1 of 4',
  'Tea · Step 2 of 4',
  'Tea · Step 3 of 4',
  'Tea · Step 4 of 4',
];

export default function TeaPager() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { tea, resetTea, resetShisha } = useOrder();

  // Animated ref so we can call scrollTo from BOTH worklet (snap-back) and JS (button).
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(0); // 0..NUM_STEPS-1 — drives the dots
  const [page, setPage] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Strict per-step gating. Forward access requires the previous step's data.
  // We only render up to (maxUnlocked + 1) pages, so the ScrollView's content
  // physically extends only as far as the user is allowed — no overshoot.
  const maxUnlocked = useMemo(() => {
    if (!tea.method) return 0;
    if (!tea.teaId) return 1;
    if (!tea.teaware) return 2;
    return 3;
  }, [tea.method, tea.teaId, tea.teaware]);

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
    [scrollRef, width],
  );

  const handleBack = useCallback(() => {
    // Always exits the wizard back to the shisha/tea selection screen.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(access)/home');
    }
  }, [router]);

  const handleSubmitted = useCallback(() => {
    setSubmitted(true);
  }, []);

  if (submitted) {
    return (
      <TeaSuccessView
        onDone={() => {
          resetTea();
          resetShisha();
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
          <MethodStep onContinue={() => goToPage(1)} />
        </View>
        {visiblePages >= 2 ? (
          <View style={[styles.page, { width }]}>
            <SelectStep onContinue={() => goToPage(2)} />
          </View>
        ) : null}
        {visiblePages >= 3 ? (
          <View style={[styles.page, { width }]}>
            <SetupStep onContinue={() => goToPage(3)} />
          </View>
        ) : null}
        {visiblePages >= 4 ? (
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
