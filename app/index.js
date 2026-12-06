import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Animated,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";

import { useRouter, Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { useState, useEffect, useRef } from "react";

const COLORS = {
  primary: "#183D32",
  accent: "#DDF28C",
  white: "#FFFFFF",
  text: "#202522",
  muted: "#68756E",
  border: "#D9DFDA",
  background: "#F7F8F4",
};

function GoogleIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 48 48">
      <Path
        fill="#4285F4"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15z"
      />
      <Path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.2 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"
      />
      <Path
        fill="#FBBC05"
        d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"
      />
      <Path
        fill="#EA4335"
        d="M24 12c3 0 5.6 1 7.7 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"
      />
    </Svg>
  );
}

function BrandPanel() {
  const scale = useRef(new Animated.Value(1)).current;
  const useNativeDriver = Platform.OS !== "web";

  useEffect(() => {
    const heartbeat = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.22,
          duration: 150,
          useNativeDriver,
        }),

        Animated.timing(scale, {
          toValue: 1,
          duration: 150,
          useNativeDriver,
        }),

        Animated.timing(scale, {
          toValue: 1.12,
          duration: 150,
          useNativeDriver,
        }),

        Animated.timing(scale, {
          toValue: 1,
          duration: 200,
          useNativeDriver,
        }),

        Animated.delay(1050),
      ]),
    );

    heartbeat.start();

    return () => heartbeat.stop();
  }, [scale, useNativeDriver]);

  return (
    <View style={styles.brandPanel}>
      <View pointerEvents="none" style={[styles.circle, styles.outerCircle]} />

      <View pointerEvents="none" style={[styles.circle, styles.innerCircle]} />

      <View style={styles.brandContent}>
        <View style={styles.animatedLogo}>
          <Image
            source={require("../assets/images/logo-hb.png")}
            style={styles.hbImage}
            resizeMode="contain"
          />

          <Animated.Image
            source={require("../assets/images/logo-plus.png")}
            resizeMode="contain"
            style={[
              styles.plusImage,
              {
                transform: [{ translateX: 75 }, { scale }, { translateX: -75 }],
              },
            ]}
          />
        </View>

        <Text style={styles.brandTagline}>Body. Mind. Gut.</Text>
      </View>

      <Text style={styles.brandFooter}>A little better, every day.</Text>
    </View>
  );
}

export default function LoginScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isDesktop = width >= 900;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedInput, setFocusedInput] = useState("");
  const [message, setMessage] = useState("");

  function isValidEmail(email) {
    const regex = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@hbplus\.fit$/i;
    return regex.test(email.trim());
  }

  function handleLogin() {
    if (!email.trim() || !password) {
      setMessage("Please enter your email and password.");
      return;
    }
    if (email && !isValidEmail(email)) {
      setMessage("Please enter a valid @hbplus.fit email.");
      return;
    } else {
      setMessage("");
    }

    if (password.length <= 5) {
      setMessage("Password length cannot be less than 5");
    }

    setMessage("Authentication will be connected later.");
  }

  function handleGoogleLogin() {
    setMessage("Google sign-in will be connected later.");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.layout}>
          {isDesktop && <BrandPanel />}

          <ScrollView
            style={styles.formPanel}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.form}>
              <Image
                source={require("../assets/images/logo.png")}
                style={[styles.logo, !isDesktop && styles.mobileLogo]}
                resizeMode="contain"
                accessibilityLabel="HB Plus logo"
              />

              <Text style={styles.heading}>Welcome back</Text>

              <Text style={styles.subtitle}>
                Enter your details to sign in.
              </Text>

              <Text style={styles.label}>Email address</Text>

              <TextInput
                style={[
                  styles.input,
                  focusedInput === "email" && styles.inputFocused,
                ]}
                placeholder="Enter your email"
                placeholderTextColor="#929A95"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                accessibilityLabel="Email address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                }}
                onFocus={() => setFocusedInput("email")}
                onBlur={() => setFocusedInput("")}
              />

              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.passwordWrapper,
                  focusedInput === "password" && styles.inputFocused,
                ]}
              >
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor="#929A95"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="current-password"
                  accessibilityLabel="Password"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setMessage("");
                  }}
                  onFocus={() => setFocusedInput("password")}
                  onBlur={() => setFocusedInput("")}
                  returnKeyType="go"
                  onSubmitEditing={handleLogin}
                />

                <Pressable
                  onPress={() => setShowPassword((previous) => !previous)}
                  style={styles.eyeButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color={COLORS.muted}
                  />
                </Pressable>
              </View>

              {message !== "" && (
                <Text style={styles.errorText}>{message}</Text>
              )}

              <Pressable
                accessibilityRole="button"
                onPress={handleLogin}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Sign in</Text>
              </Pressable>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />

                <Text style={styles.dividerText}>or</Text>

                <View style={styles.dividerLine} />
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={handleGoogleLogin}
                style={({ pressed }) => [
                  styles.googleButton,
                  pressed && styles.pressed,
                ]}
              >
                <GoogleIcon />

                <Text style={styles.googleButtonText}>
                  Continue with Google
                </Text>
              </Pressable>

              <View style={styles.registerRow}>
                <Text style={styles.registerText}>Don't have an account?</Text>

                <Link href="/register" style={styles.registerLink}>
                  Sign up
                </Link>
              </View>

              <View style={styles.devSection}>
                <Text style={styles.devLabel}>Temporary navigation</Text>

                <View style={styles.devButtonRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push("/user")}
                    style={({ pressed }) => [
                      styles.devButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.devButtonText}>User dashboard</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push("/admin")}
                    style={({ pressed }) => [
                      styles.devButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.devButtonText}>Admin dashboard</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  layout: {
    flex: 1,
    flexDirection: "row",
  },

  errorText: {
    color: "#DC2626",
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },

  brandPanel: {
    width: "46%",
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },

  brandContent: {
    alignItems: "center",
  },

  circle: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.10)",
  },

  outerCircle: {
    width: 520,
    height: 520,
    borderRadius: 260,
  },

  innerCircle: {
    width: 400,
    height: 400,
    borderRadius: 200,
  },

  animatedLogo: {
    width: 300,
    height: 300,
    position: "relative",
  },

  hbImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    tintColor: COLORS.white,
  },

  plusImage: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    tintColor: COLORS.accent,
  },

  brandTagline: {
    fontSize: 14,
    color: "#D0DED5",
    letterSpacing: 4,
    marginTop: -30,
  },

  brandFooter: {
    position: "absolute",
    bottom: 35,
    fontSize: 12,
    letterSpacing: 1,
    color: "#B3C7BC",
  },

  formPanel: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingVertical: 40,
  },

  form: {
    width: "100%",
    maxWidth: 380,
  },

  logo: {
    width: 110,
    height: 80,
    marginBottom: 20,
  },

  mobileLogo: {
    alignSelf: "center",
    width: 140,
    height: 100,
    marginBottom: 25,
  },

  heading: {
    fontSize: 30,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: -1,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 30,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 20,

    ...Platform.select({
      web: {
        outlineStyle: "none",
      },
    }),
  },

  inputFocused: {
    borderColor: COLORS.primary,
  },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    height: 52,
    marginBottom: 20,
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.text,

    ...Platform.select({
      web: {
        outlineStyle: "none",
      },
    }),
  },

  eyeButton: {
    padding: 14,
  },

  message: {
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 15,
    lineHeight: 18,
  },

  primaryButton: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.white,
  },

  pressed: {
    opacity: 0.75,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginVertical: 22,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  googleButton: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },

  googleButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },

  registerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    marginTop: 25,
  },

  registerText: {
    fontSize: 13,
    color: COLORS.muted,
  },

  registerLink: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },

  devSection: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    marginTop: 30,
    paddingTop: 18,
  },

  devLabel: {
    textAlign: "center",
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 12,
  },

  devButtonRow: {
    flexDirection: "row",
    gap: 10,
  },

  devButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    paddingVertical: 12,
    paddingHorizontal: 5,
  },

  devButtonText: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.primary,
    textAlign: "center",
  },
});
