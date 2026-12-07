import HeartbeatLoader from "../components/HeartbeatLoader";
import { createContext, useContext, useEffect, useState } from "react";
import { AppState, Platform, Pressable, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { supabase } from "../lib/supabase";
import { getUserProfile, logoutUser } from "../services/authService";

const AuthContext = createContext(null);
const emptyProfile = { id: null, data: null, error: "" };

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState("");
  const [profileResult, setProfileResult] = useState(emptyProfile);
  const userId = session?.user?.id;

  useEffect(() => {
    let active = true;
    let sessionChanged = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active || event === "INITIAL_SESSION") return;
      sessionChanged = true;
      setSession(nextSession);
      setAuthError("");
      setInitializing(false);
      if (event === "SIGNED_OUT") setProfileResult(emptyProfile);
    });

    // Restore once. A newer sign-in/sign-out event takes priority over this result.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || sessionChanged) return;
      if (error) setAuthError(error.message);
      else setSession(data.session);
      setInitializing(false);
    }).catch((error) => {
      if (active && !sessionChanged) {
        setAuthError(error.message);
        setInitializing(false);
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    getUserProfile(userId).then((data) => {
      if (active) setProfileResult({ id: userId, data, error: "" });
    }).catch((error) => {
      if (active) setProfileResult({ id: userId, data: null, error: error.message });
    });
    // Ignore a response that arrives after logout or a different account signs in.
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const refresh = (state) => {
      if (state === "active") supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    };
    refresh(AppState.currentState);
    const listener = AppState.addEventListener("change", refresh);
    return () => { listener.remove(); supabase.auth.stopAutoRefresh(); };
  }, []);

  const current = profileResult.id === userId ? profileResult : null;
  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      profile: current?.data ?? null,
      loading: initializing || Boolean(userId && !current),
      error: authError || current?.error || "",
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be inside AuthProvider.");
  return auth;
}

// The same small guard is used by login, registration and both dashboards.
export function AuthGate({ children, guest = false, role = undefined }) {
  const { user, profile, loading, error } = useAuth();
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try { await logoutUser(); }
    catch (failure) { setSignOutError(failure.message); }
    finally { setSigningOut(false); }
  }

  if (loading) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}><HeartbeatLoader size={56} message="Loading your account..." /></View>;
  }
  if (!user) {
    if (!guest) return <Redirect href="/" />;
    return <View style={{ flex: 1 }}>{error ? <Text style={{ padding: 16, color: "#DC2626" }}>{error}</Text> : null}{children}</View>;
  }
  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16 }}>
        <Text>Could not load your profile: {error}</Text>
        <Text>Check the database setup, then sign out and try again.</Text>
        <Pressable disabled={signingOut} onPress={signOut}><Text>{signingOut ? "Signing out…" : "Sign out"}</Text></Pressable>
        {signOutError ? <Text>{signOutError}</Text> : null}
      </View>
    );
  }
  const destination = profile?.role === "admin" ? "/admin" : "/user";
  if (guest || (role && role !== profile?.role)) return <Redirect href={destination} />;
  return children;
}
