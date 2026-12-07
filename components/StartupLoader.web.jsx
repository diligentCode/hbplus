import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import lottie from "lottie-web";

import animation from "../assets/animations/hbplus-intro.json";

export default function StartupLoader({ onFinish }) {
  const containerRef = useRef(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!containerRef.current) return;

    const player = lottie.loadAnimation({
      container: containerRef.current,
      renderer: "svg",
      loop: false,
      autoplay: true,
      animationData: JSON.parse(JSON.stringify(animation)),
    });

    const handleComplete = () => {
      onFinishRef.current?.();
    };

    player.addEventListener("complete", handleComplete);

    return () => {
      player.removeEventListener("complete", handleComplete);
      player.destroy();
    };
  }, []);

  return (
    <View style={styles.container}>
      <div
        ref={containerRef}
        style={{
          width: "90%",
          maxWidth: 400,
          aspectRatio: "1 / 1",
        }}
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
});
