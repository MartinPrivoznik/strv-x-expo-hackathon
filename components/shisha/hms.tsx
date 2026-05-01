import { StyleSheet, View } from "react-native";
import Animated, { Easing, FadeIn, FadeOut } from "react-native-reanimated";

import { Coal } from "@/components/shisha/coal";

type Props = {
  scale?: number;
  /** 0..1 — controls how much the coals glow and visual heat */
  heat?: number;
  animateIn?: boolean;
};

// Real-world reference: HMS Kaloud Lotus / Provost — chrome cylinder with vented dome.
// Width matches the bowl cup's rim (80 viewBox units × 2.2 px/unit = 176 px at
// scale=1) so the HMS sits flush across the opening.
const W = 176;
const BAND_H = 24; // chrome cylinder side
const DOME_H = 8; // top edge ridge
const BASE_H = 4; // bottom flange that sits on crown
const VENT_DOTS = 9; // small vent holes on the top

const SILVER = "#C9C4B8";
const SILVER_DARK = "#928B7E";
const SILVER_HIGHLIGHT = "#E2DDD0";
const VENT_DARK = "#2A2825";
const COAL_HOT = "#FF6A2A";
const COAL_GLOW = "#FFD27A";

export function Hms({ scale = 1, heat = 0, animateIn = true }: Props) {
  const s = (n: number) => n * scale;
  const coalOpacity = Math.max(0.05, Math.min(1, heat));
  const coalGap = s(8);

  const Container = animateIn ? Animated.View : View;
  const containerProps = animateIn
    ? {
        entering: FadeIn.duration(420).easing(Easing.out(Easing.cubic)),
        exiting: FadeOut.duration(180),
      }
    : {};

  // Each coal is exactly half the HMS plate width, so two of them fill the
  // plate edge-to-edge. The bottom half of the cube tucks behind the chrome
  // dome (which paints over them since it's a later sibling); the top half
  // sticks out above. `overflow: hidden` keeps the lowest sliver clipped
  // when the cube extends past the HMS body.
  const coalSize = ((s(W) - coalGap) / 2) * 0.75;

  return (
    <Container
      {...containerProps}
      style={[styles.wrap, { paddingTop: coalSize / 2, overflow: "hidden" }]}
    >
      {/* Coals — absolute positioned at top so the lower portion tucks
          behind the dome that renders after them in the JSX tree. */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: coalSize,
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: coalGap,
        }}
        pointerEvents="none"
      >
        <Coal size={coalSize} heat={heat} />
        <Coal size={coalSize} heat={heat} />
      </View>

      {/* Top flange / cap edge */}
      <View
        style={[
          styles.dome,
          {
            width: s(W - 6),
            height: s(DOME_H),
            backgroundColor: SILVER_HIGHLIGHT,
            borderTopLeftRadius: s(2),
            borderTopRightRadius: s(2),
          },
        ]}
      >
        {/* Vent grid — small dark dots in a row */}
        <View style={[styles.ventRow, { gap: s(4) }]}>
          {Array.from({ length: VENT_DOTS }).map((_, i) => (
            <View
              key={i}
              style={{
                width: s(3),
                height: s(3),
                borderRadius: s(2),
                backgroundColor: VENT_DARK,
              }}
            />
          ))}
        </View>
        {/* Coal glow underneath the vents — tints the dome warm orange when heat > 0 */}
        <View
          style={[
            styles.coalGlow,
            {
              backgroundColor: COAL_HOT,
              opacity: coalOpacity * 0.55,
            },
          ]}
        />
        <View
          style={[
            styles.coalCore,
            {
              backgroundColor: COAL_GLOW,
              opacity: coalOpacity * 0.7,
              width: s(28),
              height: s(3),
            },
          ]}
        />
      </View>

      {/* Cylinder body with horizontal bands */}
      <View
        style={[
          styles.body,
          {
            width: s(W),
            height: s(BAND_H),
            backgroundColor: SILVER,
          },
        ]}
      >
        {/* highlight strip near top */}
        <View
          style={{
            position: "absolute",
            top: s(2),
            left: s(6),
            right: s(6),
            height: s(2),
            backgroundColor: SILVER_HIGHLIGHT,
            opacity: 0.8,
            borderRadius: 1,
          }}
        />
        {/* darker band lower */}
        <View
          style={{
            position: "absolute",
            top: s(BAND_H * 0.45),
            left: 0,
            right: 0,
            height: s(2),
            backgroundColor: SILVER_DARK,
            opacity: 0.55,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: s(BAND_H * 0.62),
            left: 0,
            right: 0,
            height: s(1.5),
            backgroundColor: SILVER_DARK,
            opacity: 0.4,
          }}
        />
        {/* shadow at bottom */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: s(2),
            backgroundColor: SILVER_DARK,
            opacity: 0.6,
          }}
        />
      </View>

      {/* Bottom flange that rests on the crown's rim */}
      <View
        style={[
          styles.base,
          {
            width: s(W + 4),
            height: s(BASE_H),
            backgroundColor: SILVER_DARK,
            borderBottomLeftRadius: s(2),
            borderBottomRightRadius: s(2),
          },
        ]}
      />
    </Container>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center" },
  dome: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  ventRow: {
    flexDirection: "row",
    alignItems: "center",
    zIndex: 2,
  },
  coalGlow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
    zIndex: 0,
  },
  coalCore: {
    position: "absolute",
    top: "40%",
    borderRadius: 1.5,
    zIndex: 1,
  },
  body: {
    position: "relative",
    overflow: "hidden",
  },
  base: {},
});
