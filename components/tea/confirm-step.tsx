import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { CATEGORY_COLORS, CATEGORY_LABELS, TEAWARE, TEA_BY_ID } from '@/components/tea/teas';
import { TeaCup } from '@/components/tea/tea-cup';
import { TeaTray } from '@/components/tea/tea-tray';
import { Teapot } from '@/components/tea/teapot';
import { Button } from '@/components/ui/button';
import { useThemePalette } from '@/components/ui/screen';
import { ThemedText } from '@/components/ui/text';
import { Toast } from '@/components/ui/toast';
import { Radius, Spacing } from '@/constants/theme';
import { type CreateOrderInput, createOrder } from '@/lib/firestore';
import { SHISHA_PRICE_CZK, formatCzk } from '@/lib/pricing';
import { ingredientArrayToPercents } from '@/lib/shisha';
import { useOrder } from '@/store/order-store';
import { useTable } from '@/store/table-store';

type Props = {
  /** Called once the order has been successfully written to Firestore. */
  onSubmitted: () => void;
};

export function ConfirmStep({ onSubmitted }: Props) {
  const palette = useThemePalette();
  const router = useRouter();
  const { table } = useTable();
  const { tea, shisha } = useOrder();
  const [error, setError] = useState<string | null>(null);

  const selectedTea = tea.teaId ? TEA_BY_ID[tea.teaId] : null;
  const selectedTeaware = TEAWARE.find((t) => t.id === tea.teaware);
  const method = tea.method ?? 'gongfu';
  const shishaInOrder = shisha.ingredients.length > 0;
  const teaPrice = selectedTea?.priceCzk ?? 0;
  const totalCzk = teaPrice + (shishaInOrder ? SHISHA_PRICE_CZK : 0);

  const submit = useMutation({
    mutationFn: async () => {
      if (!table) throw new Error('No table assigned');
      if (!selectedTea) throw new Error('Pick a tea first');
      if (!tea.teaware) throw new Error('Pick teaware first');
      const input: CreateOrderInput = {
        tableId: table.id,
        tea: {
          prep: method,
          teaId: selectedTea.id,
          teaName: selectedTea.name,
          teaGroup: selectedTea.category,
          teaware: tea.teaware,
          temperatureC: tea.temperature,
          priceCzk: selectedTea.priceCzk,
        },
      };
      if (shishaInOrder) {
        input.shisha = {
          ingredients: ingredientArrayToPercents(shisha.ingredients),
          strength: shisha.strength,
          priceCzk: SHISHA_PRICE_CZK,
        };
      }
      return createOrder(input);
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSubmitted();
    },
    onError: (err) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(err instanceof Error ? err.message : 'Failed to send order');
    },
  });

  const handleConfirm = () => {
    setError(null);
    submit.mutate();
  };

  const handleAddShisha = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(ordering)/shisha');
  };

  const canSubmit = !!(selectedTea && tea.teaware) && !submit.isPending;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <ThemedText variant="title" rounded style={{ fontWeight: '700' }}>
            Your ritual
          </ThemedText>
          <ThemedText variant="small" muted style={{ marginTop: Spacing.xs }}>
            Take a last look. We&apos;ll set the table just like this.
          </ThemedText>
        </View>

        <View style={styles.trayWrap}>
          <TeaTray width={320} height={210}>
            <View style={styles.teapotSlot}>
              <Teapot
                method={method}
                vesselColor={selectedTea ? CATEGORY_COLORS[selectedTea.category] : undefined}
                liquidColor={selectedTea?.leafColor}
                size={108}
              />
            </View>
            {tea.teaware ? (
              <View style={styles.cupRow}>
                {Array.from({ length: method === 'gongfu' ? 4 : 2 }).map((_, i) => (
                  <TeaCup
                    key={i}
                    variant={tea.teaware!}
                    teaColor={selectedTea?.leafColor}
                    size={method === 'gongfu' ? 30 : 38}
                    delay={i * 60}
                  />
                ))}
              </View>
            ) : null}
          </TeaTray>
        </View>

        <View style={[styles.summary, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Row label="Method" value={method === 'gongfu' ? 'Gong Fu' : 'Single Brew'} />
          {selectedTea ? (
            <>
              <Divider />
              <Row label="Tea" value={selectedTea.name} />
              <Row label="Family" value={CATEGORY_LABELS[selectedTea.category]} muted />
              <Row label="Origin" value={selectedTea.origin} muted />
            </>
          ) : null}
          {selectedTeaware ? (
            <>
              <Divider />
              <Row label="Teaware" value={selectedTeaware.name} />
            </>
          ) : null}
          <Divider />
          <Row label="Water" value={`${tea.temperature}°C`} />
          <Divider />
          <Row label="Table" value={table?.label ?? 'Table'} />
          {shishaInOrder ? (
            <>
              <Divider />
              <Row
                label="Shisha"
                value={`${shisha.ingredients.length * 10}% bowl · strength ${shisha.strength}`}
              />
            </>
          ) : null}

          <Divider />
          {selectedTea ? (
            <View style={styles.priceRow}>
              <ThemedText variant="body">{selectedTea.name}</ThemedText>
              <ThemedText variant="body" rounded muted>
                {formatCzk(selectedTea.priceCzk)}
              </ThemedText>
            </View>
          ) : null}
          {shishaInOrder ? (
            <View style={styles.priceRow}>
              <ThemedText variant="body">Bowl</ThemedText>
              <ThemedText variant="body" rounded muted>
                {formatCzk(SHISHA_PRICE_CZK)}
              </ThemedText>
            </View>
          ) : null}
          <View style={[styles.totalRow, { borderTopColor: palette.border }]}>
            <ThemedText variant="subtitle" rounded style={{ fontWeight: '700' }}>
              Total
            </ThemedText>
            <ThemedText variant="subtitle" rounded color={palette.accent} style={{ fontWeight: '700' }}>
              {formatCzk(totalCzk)}
            </ThemedText>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.border, backgroundColor: palette.background }]}>
        {!shishaInOrder ? (
          <Button
            label="Add shisha to order"
            variant="secondary"
            onPress={handleAddShisha}
            iconLeft={<Ionicons name="flame-outline" size={18} color={palette.text} />}
          />
        ) : null}
        <Button
          label={submit.isPending ? 'Sending…' : 'Send order'}
          onPress={handleConfirm}
          disabled={!canSubmit}
          iconRight={<Ionicons name="checkmark" size={20} color={palette.background} />}
          style={shishaInOrder ? undefined : { marginTop: Spacing.sm }}
        />
      </View>

      <Toast
        visible={!!error}
        message={error ?? ''}
        variant="error"
        onDismiss={() => setError(null)}
      />
    </View>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.row}>
      <ThemedText variant="eyebrow" muted>{label}</ThemedText>
      <ThemedText variant="body" rounded muted={muted} style={{ fontWeight: '600' }}>
        {value}
      </ThemedText>
    </View>
  );
}

function Divider() {
  const palette = useThemePalette();
  return <View style={[styles.divider, { backgroundColor: palette.border }]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: Spacing.xxxl, gap: Spacing.xl },
  intro: { paddingHorizontal: Spacing.xl },
  trayWrap: { alignItems: 'center' },
  teapotSlot: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
  },
  cupRow: {
    position: 'absolute',
    bottom: 6,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  summary: {
    marginHorizontal: Spacing.xl,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  divider: { height: 1 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    marginTop: Spacing.xs,
    borderTopWidth: 1,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    borderTopWidth: 1,
  },
});
