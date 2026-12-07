import { useEffect, useRef } from "react";

import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  AccessibilityInfo,
} from "react-native";

export default function HeartbeatLoader({ size = 42, message = "" }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: false,
        isInteraction: false,
      }),
    );

    let active = true;

    function updateMotion(reducedMotion) {
      animation.stop();
      progress.setValue(0);

      if (!reducedMotion) {
        animation.start();
      }
    }

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reducedMotion) => {
        if (active) updateMotion(reducedMotion);
      })
      .catch(() => {
        if (active) animation.start();
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      updateMotion,
    );

    return () => {
      active = false;
      animation.stop();
      subscription.remove();
    };
  }, [progress]);

  const scale = progress.interpolate({
    inputRange: [0, 0.15, 0.3, 0.45, 0.65, 1],
    outputRange: [1, 1.24, 1, 1.16, 1, 1],
  });

  const color = progress.interpolate({
    inputRange: [0, 0.15, 0.3, 0.45, 0.65, 1],
    outputRange: [
      "#111111",
      "#7938ef",
      "#111111",
      "#7938ef",
      "#111111",
      "#111111",
    ],
  });

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={message || "Loading"}
    >
      <View style={styles.logo}>
        <Text style={[styles.letter, { fontSize: size }]}>HB</Text>

        <Animated.Text
          style={[
            styles.letter,
            {
              fontSize: size,
              color,
              transform: [{ scale }],
            },
          ]}
        >
          +
        </Animated.Text>
      </View>

      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  letter: {
    fontWeight: "900",
    color: "#111111",
    letterSpacing: -2,
  },

  message: {
    fontSize: 12,
    color: "#666666",
    marginTop: 10,
  },
});
