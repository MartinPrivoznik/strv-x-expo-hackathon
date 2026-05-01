import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  runOnJS,
  scrollTo,
  useAnimatedRef,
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
  const { resetShisha, resetTea } = useOrder();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const progress = useSharedValue(0); // 0..NUM_STEPS-1
  const [page, setPage] = useState(0);
  const [submitted, setSubmitted] = useState(false);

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
      // scrollTo from Reanimated runs on the UI thread for a smooth glide.
      scrollTo(scrollRef, target * width, 0, true);
      setPage(target);
    },
    [scrollRef, width],
  );

  const handleBack = useCallback(() => {
    if (page > 0) {
      goToPage(page - 1);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(access)/home');
    }
  }, [goToPage, page, router]);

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
          <BuildStep onContinue={() => goToPage(1)} isActive={page === 0} />
        </View>
        <View style={[styles.page, { width }]}>
          <StrengthStep onContinue={() => goToPage(2)} />
        </View>
        <View style={[styles.page, { width }]}>
          <ConfirmStep onSubmitted={handleSubmitted} />
        </View>
      </Animated.ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerWrap: { paddingHorizontal: Spacing.xl },
  scroll: { flex: 1 },
  page: { flex: 1 },
});
