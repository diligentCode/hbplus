import {
  Text,
  View,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
  Animated,
  useWindowDimensions,
  KeyboardAvoidingView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useRef } from "react";

const COLORS = {
  primary: "#183D32",
  accent: "#DDF28C",
  white: "#FFFFFF",
  text: "#202522",
  muted: "#68756E",
  border: "#D9DFDA",
  error: "#DC2626",
  success: "#15803D",
};

function isValidEmail(email) {
  return /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@hbplus\.fit$/i.test(
    email.trim(),
  );
}

function BrandPanel() {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== "web";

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
  }, [scale]);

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

export default function CreateAccount() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const isDesktop = width >= 900;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [focusedInput, setFocusedInput] = useState("");

  const [submitted, setSubmitted] = useState(false);

  const emailError = (submitted || email.length > 0) && !isValidEmail(email);

  const passwordError =
    (submitted || password.length > 0) && password.length < 8;

  const confirmPasswordError =
    (submitted || confirmPassword.length > 0) &&
    (confirmPassword.length === 0 || password !== confirmPassword);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  function handleRegister() {
    setSubmitted(true);

    if (!isValidEmail(email)) {
      return;
    }

    if (password.length < 8) {
      return;
    }

    if (password !== confirmPassword) {
      return;
    }

    router.replace("/");
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.layout}>
          {isDesktop && <BrandPanel />}

          <ScrollView
            style={styles.scroll}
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

              <Text style={styles.createAccount}>Create an account</Text>

              <Text style={styles.subtitle}>
                Enter your details to get started.
              </Text>

              <View style={styles.field}>
                <Text style={styles.label}>Email address</Text>

                <TextInput
                  style={[
                    styles.input,
                    focusedInput === "email" && styles.inputFocused,
                    emailError && styles.inputError,
                  ]}
                  placeholder="you@hbplus.fit"
                  placeholderTextColor="#929A95"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  accessibilityLabel="Email address"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput("")}
                />

                {emailError && (
                  <Text style={styles.errorText}>
                    Please enter a valid @hbplus.fit email.
                  </Text>
                )}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>

                <View
                  style={[
                    styles.passwordWrapper,
                    focusedInput === "password" && styles.inputFocused,
                    passwordError && styles.inputError,
                  ]}
                >
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Create a password"
                    placeholderTextColor="#929A95"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    accessibilityLabel="Password"
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedInput("password")}
                    onBlur={() => setFocusedInput("")}
                  />

                  <Pressable
                    style={styles.eyeButton}
                    onPress={() => setShowPassword((previous) => !previous)}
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

                <Text
                  style={[styles.helperText, passwordError && styles.errorText]}
                >
                  Password must contain at least 8 characters.
                </Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Confirm password</Text>

                <View
                  style={[
                    styles.passwordWrapper,
                    focusedInput === "confirmPassword" && styles.inputFocused,
                    confirmPasswordError && styles.inputError,
                  ]}
                >
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Re-enter your password"
                    placeholderTextColor="#929A95"
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    accessibilityLabel="Confirm password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => setFocusedInput("confirmPassword")}
                    onBlur={() => setFocusedInput("")}
                    returnKeyType="go"
                    onSubmitEditing={handleRegister}
                  />

                  <Pressable
                    style={styles.eyeButton}
                    onPress={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={21}
                      color={COLORS.muted}
                    />
                  </Pressable>
                </View>

                {confirmPasswordError && (
                  <Text style={styles.errorText}>
                    {confirmPassword.length === 0
                      ? "Please confirm your password."
                      : "Passwords do not match."}
                  </Text>
                )}

                {passwordsMatch && (
                  <View style={styles.successRow}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={15}
                      color={COLORS.success}
                    />

                    <Text style={styles.successText}>Passwords match</Text>
                  </View>
                )}
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={handleRegister}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Create account</Text>
              </Pressable>

              <View style={styles.loginRow}>
                <Text style={styles.loginText}>Already have an account?</Text>

                <Link href="/" replace style={styles.loginLink}>
                  Sign in
                </Link>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  layout: {
    flex: 1,
    flexDirection: "row",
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

  scroll: {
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

  createAccount: {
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

  field: {
    marginBottom: 20,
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

    ...Platform.select({
      web: {
        outlineStyle: "none",
      },
    }),
  },

  inputFocused: {
    borderColor: COLORS.primary,
  },

  inputError: {
    borderColor: COLORS.error,
  },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    height: 52,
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

  helperText: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 7,
    lineHeight: 18,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.error,
    marginTop: 7,
    lineHeight: 18,
  },

  successRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 7,
  },

  successText: {
    fontSize: 12,
    color: COLORS.success,
  },

  primaryButton: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },

  primaryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.white,
  },

  pressed: {
    opacity: 0.75,
  },

  loginRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 5,
    marginTop: 25,
  },

  loginText: {
    fontSize: 13,
    color: COLORS.muted,
  },

  loginLink: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },
});
