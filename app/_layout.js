import { useState, useEffect } from "react";
import { Modal, View } from "react-native";
import { Stack } from "expo-router";

import { AuthProvider } from "../context/AuthContext";
import StartupLoader from "../components/StartupLoader";

function AppContent() {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 7000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />

      <Modal
        visible={showIntro}
        animationType="none"
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={() => setShowIntro(false)}
      >
        <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
          {showIntro && <StartupLoader onFinish={() => setShowIntro(false)} />}
        </View>
      </Modal>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
