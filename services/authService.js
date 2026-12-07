import { Platform } from "react-native";
import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../lib/supabase";

function redirectUrl() {
  return Platform.OS === "web"
    ? `${window.location.origin}/auth-callback`
    : "hbplus://auth-callback";
}

export async function registerUser(name, email, password) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: { full_name: name.trim() },
      emailRedirectTo: redirectUrl(),
    },
  });
  if (error) throw error;
  return data;
}

export async function loginUser(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

// A phone's browser result and callback page can receive the same one-use code.
// Both callers share this promise, so that code is exchanged only once.
let lastCode = null;
let callbackPromise = null;

export function finishAuthCallback(url) {
  const parsed = new URL(url);
  const fragment = new URLSearchParams(parsed.hash.slice(1));
  const error = parsed.searchParams.get("error_description") ||
    parsed.searchParams.get("error") || fragment.get("error_description") || fragment.get("error");
  if (error) throw new Error(error);
  const code = parsed.searchParams.get("code");
  if (!code) throw new Error("This sign-in link has no code. Please start sign-in again.");

  if (code !== lastCode) {
    lastCode = code;
    callbackPromise = supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
      if (error) throw error;
      if (!data.session) throw new Error("Sign-in did not return a session. Please try again.");
      return data.session;
    });
  }
  return callbackPromise;
}

export async function loginWithGoogle() {
  if (Platform.OS !== "web" && Constants.appOwnership === "expo") {
    throw new Error("Use the web app or an HB+ development build for Google sign-in.");
  }
  const callback = redirectUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callback, skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new Error("Google sign-in could not be started.");

  if (Platform.OS === "web") {
    window.location.assign(data.url);
    return;
  }
  const result = await WebBrowser.openAuthSessionAsync(data.url, callback);
  if (result.type === "success") return finishAuthCallback(result.url);
  // Closing the Google window is a cancellation, not an application error.
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
  lastCode = null;
  callbackPromise = null;
}

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, avatar_url, created_at")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}
