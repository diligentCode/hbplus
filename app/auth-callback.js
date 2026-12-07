import { useEffect, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { finishAuthCallback } from "../services/authService";

export default function AuthCallback() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const code = String(params.code || "");
  const providerError = String(params.error_description || params.error || "");

  useEffect(() => {
    let active = true;
    async function complete() {
      try {
        const query = new URLSearchParams();
        if (code) query.set("code", code);
        if (providerError) query.set("error_description", providerError);
        const url = Platform.OS === "web"
          ? window.location.href
          : `hbplus://auth-callback?${query}`;
        await finishAuthCallback(url);
        if (active) router.replace("/");
      } catch (failure) {
        if (active) setError(failure.message);
      }
    }
    complete();
    return () => { active = false; };
  }, [code, providerError, router]);

  return (
    <View style={{ flex: 1, padding: 24, justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Text>{error || "Completing sign-in…"}</Text>
      {error ? <Pressable onPress={() => router.replace("/")}><Text>Back to sign in</Text></Pressable> : null}
    </View>
  );
}
