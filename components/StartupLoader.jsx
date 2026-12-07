import { StyleSheet, View } from "react-native";
import LottieView from "lottie-react-native";

import animation from "../assets/animations/hbplus-intro.json";

export default function StartupLoader({ onFinish }) {
  return (
    <View style={styles.container}>
      <LottieView
        source={animation}
        autoPlay
        loop={false}
        onAnimationFinish={(cancelled) => {
          if (!cancelled) onFinish();
        }}
        style={styles.animation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  animation: {
    width: "90%",
    maxWidth: 400,
    aspectRatio: 1,
  },
});
