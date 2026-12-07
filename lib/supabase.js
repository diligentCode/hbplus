import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error("Add your Supabase URL and publishable key to .env, then restart Expo.");
}
if (key.startsWith("sb_secret_")) {
  throw new Error("The app must use a publishable key, not a Supabase secret key.");
}

export const supabase = createClient(url, key, {
  auth: {
    ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
    persistSession: true,
    autoRefreshToken: true,
    flowType: "pkce",
    // Our callback page finishes sign-in, so the client must not do it a second time.
    detectSessionInUrl: false,
  },
});
