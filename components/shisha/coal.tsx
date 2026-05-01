import { StyleSheet, View } from 'react-native';

type Props = {
  size: number;
  heat: number;
};

function lerpColor(cold: [number, number, number], hot: [number, number, number], heat: number) {
  const r = Math.round(cold[0] + (hot[0] - cold[0]) * heat);
  const g = Math.round(cold[1] + (hot[1] - cold[1]) * heat);
  const b = Math.round(cold[2] + (hot[2] - cold[2]) * heat);
  return `rgb(${r}, ${g}, ${b})`;
}

export function Coal({ size, heat }: Props) {
  const normalizedHeat = Math.max(0, Math.min(1, heat));
  const body = lerpColor([34, 34, 34], [255, 126, 36], normalizedHeat);
  const core = lerpColor([56, 56, 56], [255, 208, 96], normalizedHeat);

  return (
    <View style={[styles.coal, { width: size, height: size, backgroundColor: body }]}>
      <View style={[styles.core, { backgroundColor: core, opacity: 0.2 + normalizedHeat * 0.55 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  coal: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
  },
  core: {
    width: '54%',
    height: '54%',
    borderRadius: 2,
  },
});
