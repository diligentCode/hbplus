import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Linking,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { AuthGate, useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/authService";
import { deleteOwnAccount, getServices } from "../services/userService";

const COLORS = {
  primary: "#183D32",
  accent: "#DDF28C",
  background: "#F7F8F4",
  white: "#FFFFFF",
  text: "#202522",
  muted: "#68756E",
  border: "#D9DFDA",
  lightGreen: "#E9EFE9",
  error: "#DC2626",
};

// Pathways are informational content. Services below are loaded from the database.
const PATHWAYS = [
  {
    id: 1,
    title: "Pain Management",
    category: "Body",
    icon: "pulse-outline",
  },
  {
    id: 2,
    title: "Weight Management",
    category: "Body · Gut",
    icon: "scale-outline",
  },
  {
    id: 3,
    title: "Pre and Post Natal",
    category: "Body · Mind · Gut",
    icon: "heart-circle-outline",
  },
  {
    id: 4,
    title: "Lifestyle Management",
    category: "Body · Mind · Gut",
    icon: "leaf-outline",
  },
  {
    id: 5,
    title: "Deep Healing",
    category: "Mind",
    icon: "flower-outline",
  },
  {
    id: 6,
    title: "Injury Management",
    category: "Body",
    icon: "medkit-outline",
  },
  {
    id: 7,
    title: "Sports Ready",
    category: "Body",
    icon: "football-outline",
  },
];

function ServiceCard({ service, cardWidth }) {
  return (
    <View style={[styles.serviceCard, { width: cardWidth }]}>
      <View
        style={[
          styles.serviceIcon,
          { backgroundColor: service.color || COLORS.lightGreen },
        ]}
      >
        <Ionicons
          name={service.icon || "fitness-outline"}
          size={28}
          color={COLORS.primary}
        />
      </View>

      <Text style={styles.categoryLabel}>
        {(service.category || "Wellness").toUpperCase()}
      </Text>

      <Text style={styles.serviceTitle}>{service.title}</Text>

      <Text style={styles.serviceDescription}>{service.description}</Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => Linking.openURL("https://hbplus.fit/services")}
        style={({ pressed }) => [
          styles.exploreButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.exploreText}>Learn more</Text>

        <Ionicons
          name="arrow-forward-outline"
          size={18}
          color={COLORS.primary}
        />
      </Pressable>
    </View>
  );
}

function PathwayCard({ pathway, cardWidth }) {
  return (
    <View style={[styles.pathwayCard, { width: cardWidth }]}>
      <View style={styles.pathwayIcon}>
        <Ionicons name={pathway.icon} size={23} color={COLORS.primary} />
      </View>

      <View style={styles.pathwayContent}>
        <Text style={styles.pathwayTitle}>{pathway.title}</Text>

        <Text style={styles.pathwayCategory}>{pathway.category}</Text>
      </View>
    </View>
  );
}

export default function UserDashboard() {
  return (
    <AuthGate role="user">
      <UserDashboardContent />
    </AuthGate>
  );
}

function UserDashboardContent() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { width } = useWindowDimensions();

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountAction, setAccountAction] = useState("");
  const [accountError, setAccountError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [accountDeleted, setAccountDeleted] = useState(false);

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Member";
  const email = user?.email || profile?.email || "";
  const accountBusy = accountAction !== "";

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const result = await getServices();
        if (active) setServices(result);
      } catch (error) {
        if (active) {
          setServicesError(error.message || "Could not load services.");
        }
      } finally {
        if (active) setServicesLoading(false);
      }
    }

    loadServices();

    return () => {
      active = false;
    };
  }, [reloadCount]);

  function retryServices() {
    setServicesLoading(true);
    setServicesError("");
    setReloadCount((count) => count + 1);
  }

  const isDesktop = width >= 900;
  const isTablet = width >= 600;

  const serviceWidth = isDesktop ? "32%" : isTablet ? "49%" : "100%";

  const pathwayWidth = isTablet ? "49%" : "100%";

  const profileRight = Math.max(20, (width - 1140) / 2 + 20);

  async function handleLogout() {
    if (accountBusy) return;

    setAccountAction("logout");
    setAccountError("");

    try {
      await logoutUser();
      router.replace("/");
    } catch (error) {
      setAccountError(
        accountDeleted
          ? "Your account was deleted, but signing out did not finish. Please retry signing out."
          : error.message || "Could not sign out. Please try again.",
      );
    } finally {
      setAccountAction("");
    }
  }

  async function handleDeleteAccount() {
    if (accountBusy || accountDeleted || !confirmDelete) return;

    setAccountAction("delete");
    setAccountError("");

    // The database uses your signed-in identity; no user ID is sent by this page.
    try {
      await deleteOwnAccount();
    } catch (error) {
      setAccountError(
        error.message || "Could not delete your account. Please try again.",
      );
      setAccountAction("");
      return;
    }

    setAccountDeleted(true);
    setConfirmDelete(false);
    setAccountAction("logout");

    // Deletion succeeded. If sign-out fails, retry only sign-out, never deletion.
    try {
      await logoutUser();
      router.replace("/");
    } catch {
      setAccountError(
        "Your account was deleted, but signing out did not finish. Please retry signing out.",
      );
    } finally {
      setAccountAction("");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />

            <Pressable
              style={[
                styles.profileButton,
                profileOpen && styles.activeProfileButton,
              ]}
              onPress={() => setProfileOpen((prev) => !prev)}
              disabled={accountBusy || accountDeleted}
              accessibilityRole="button"
              accessibilityLabel="Toggle profile"
              accessibilityState={{
                expanded: profileOpen,
                disabled: accountBusy || accountDeleted,
              }}
            >
              <Ionicons
                name="person-outline"
                size={23}
                color={COLORS.primary}
              />
            </Pressable>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dashboard}>
            <View style={styles.welcomeSection}>
              <Text style={styles.eyebrow}>YOUR WELLNESS SPACE</Text>

              <Text style={styles.heading}>Welcome, {displayName}.</Text>

              <Text style={styles.subtitle}>
                Discover a healthier and more balanced you.
              </Text>
            </View>

            <View style={styles.hero}>
              <View pointerEvents="none" style={styles.heroCircleOne} />

              <View pointerEvents="none" style={styles.heroCircleTwo} />

              <View style={styles.heroContent}>
                <Text style={styles.heroLabel}>BODY · MIND · GUT</Text>

                <Text
                  style={[
                    styles.heroHeading,
                    { fontSize: isDesktop ? 42 : 32 },
                  ]}
                >
                  {"Wellness,\nmade personal."}
                </Text>

                <Text style={styles.heroDescription}>
                  Expert guidance for your fitness, nutrition and mental
                  wellbeing, all in one place.
                </Text>

                <Pressable
                  onPress={() =>
                    Linking.openURL("https://onboarding.hbplus.fit/")
                  }
                  style={({ pressed }) => [
                    styles.heroButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.heroButtonText}>
                    Take the free lifestyle test
                  </Text>

                  <Ionicons
                    name="arrow-forward-outline"
                    size={18}
                    color={COLORS.primary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionHeading}>Our services</Text>

              <Text style={styles.sectionDescription}>
                Personalised support for every part of your wellness journey.
              </Text>

              {servicesLoading ? (
                <Text style={styles.statusText} accessibilityLiveRegion="polite">
                  Loading services…
                </Text>
              ) : servicesError ? (
                <View style={styles.statusBox}>
                  <Text style={styles.errorText} accessibilityRole="alert">
                    {servicesError}
                  </Text>
                  <Pressable onPress={retryServices} accessibilityRole="button">
                    <Text style={styles.contactLink}>Try again</Text>
                  </Pressable>
                </View>
              ) : services.length === 0 ? (
                <Text style={styles.statusText}>No services available yet.</Text>
              ) : (
                <View style={styles.cardGrid}>
                  {services.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      cardWidth={serviceWidth}
                    />
                  ))}
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionHeading}>Explore our pathways</Text>

              <Text style={styles.sectionDescription}>
                Find the right approach for your wellness goals.
              </Text>

              <View style={styles.cardGrid}>
                {PATHWAYS.map((pathway) => (
                  <PathwayCard
                    key={pathway.id}
                    pathway={pathway}
                    cardWidth={pathwayWidth}
                  />
                ))}
              </View>
            </View>

            <View style={styles.supportCard}>
              <View style={styles.supportIcon}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={25}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.supportContent}>
                <Text style={styles.supportTitle}>
                  Not sure where to start?
                </Text>

                <Text style={styles.supportDescription}>
                  Connect with the HB+ team for guidance.
                </Text>

                <Pressable
                  onPress={() => Linking.openURL("https://hbplus.fit/")}
                >
                  <Text style={styles.contactLink}>Visit HB+ →</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerBrand}>HB+</Text>

              <Text style={styles.footerText}>Body. Mind. Gut.</Text>

              <Text style={styles.footerText}>A little better, every day.</Text>
            </View>
          </View>
        </ScrollView>

        {profileOpen && (
          <>
            <Pressable
              style={styles.profileBackdrop}
              onPress={() => setProfileOpen(false)}
              disabled={accountBusy || accountDeleted}
              accessibilityLabel="Close profile"
            />

            <View style={[styles.profileMenu, { right: profileRight }]}>
              <View style={styles.profileDetails}>
                <View style={styles.profileAvatar}>
                  <Ionicons
                    name="person-outline"
                    size={25}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>{displayName}</Text>

                  <Text style={styles.profileEmail}>{email}</Text>
                </View>

                <Pressable
                  onPress={() => setProfileOpen(false)}
                  disabled={accountBusy || accountDeleted}
                  style={styles.closeButton}
                  accessibilityLabel="Close profile menu"
                >
                  <Ionicons
                    name="close-outline"
                    size={22}
                    color={COLORS.muted}
                  />
                </Pressable>
              </View>

              <View style={styles.menuDivider} />

              {accountDeleted && (
                <Text style={styles.statusText} accessibilityLiveRegion="polite">
                  Your account has been deleted.
                </Text>
              )}

              {accountError !== "" && (
                <Text style={styles.errorText} accessibilityRole="alert">
                  {accountError}
                </Text>
              )}

              <Pressable
                style={[styles.logoutButton, accountBusy && styles.pressed]}
                onPress={handleLogout}
                disabled={accountBusy}
                accessibilityRole="button"
                accessibilityState={{ disabled: accountBusy }}
              >
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={COLORS.error}
                />

                <Text style={styles.logoutText}>
                  {accountAction === "logout"
                    ? "Signing out…"
                    : accountDeleted
                      ? "Retry sign out"
                      : "Log out"}
                </Text>
              </Pressable>

              {!accountDeleted && (
                <>
                  <View style={styles.menuDivider} />

                  {confirmDelete ? (
                    <View style={styles.confirmation}>
                      <Text style={styles.confirmationTitle}>Delete your account?</Text>
                      <Text style={styles.statusText}>
                        Your account and profile will be permanently deleted. This cannot be undone.
                      </Text>
                      <View style={styles.confirmationActions}>
                        <Pressable
                          style={styles.cancelButton}
                          onPress={() => {
                            setConfirmDelete(false);
                            setAccountError("");
                          }}
                          disabled={accountBusy}
                          accessibilityRole="button"
                        >
                          <Text style={styles.cancelText}>Cancel</Text>
                        </Pressable>
                        <Pressable
                          style={[styles.deleteButton, accountBusy && styles.pressed]}
                          onPress={handleDeleteAccount}
                          disabled={accountBusy}
                          accessibilityRole="button"
                          accessibilityState={{ disabled: accountBusy }}
                        >
                          <Text style={styles.deleteText}>
                            {accountAction === "delete" ? "Deleting…" : "Delete account"}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <Pressable
                      style={styles.logoutButton}
                      onPress={() => {
                        setAccountError("");
                        setConfirmDelete(true);
                      }}
                      disabled={accountBusy}
                      accessibilityRole="button"
                    >
                      <Ionicons name="trash-outline" size={22} color={COLORS.error} />
                      <Text style={styles.logoutText}>Delete my account</Text>
                    </Pressable>
                  )}
                </>
              )}
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  screen: {
    flex: 1,
    position: "relative",
  },

  header: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: "center",
  },

  headerContent: {
    width: "100%",
    maxWidth: 1140,
    height: 72,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    width: 90,
    height: 60,
  },

  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.lightGreen,
    justifyContent: "center",
    alignItems: "center",
  },

  activeProfileButton: {
    backgroundColor: "#D0DED5",
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 32,
  },

  dashboard: {
    width: "100%",
    maxWidth: 1100,
  },

  welcomeSection: {
    marginBottom: 28,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 2,
    color: COLORS.muted,
    marginBottom: 12,
  },

  heading: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -1,
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 8,
  },

  hero: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 28,
    overflow: "hidden",
    position: "relative",
    marginBottom: 36,
  },

  heroContent: {
    maxWidth: 500,
    zIndex: 1,
  },

  heroCircleOne: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: "rgba(221, 242, 140, 0.15)",
    right: -70,
    top: -100,
  },

  heroCircleTwo: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
    borderColor: "rgba(221, 242, 140, 0.15)",
    right: -25,
    top: -55,
  },

  heroLabel: {
    color: COLORS.accent,
    fontSize: 11,
    letterSpacing: 3,
    fontWeight: "600",
    marginBottom: 18,
  },

  heroHeading: {
    color: COLORS.white,
    fontWeight: "700",
    letterSpacing: -1,
    marginBottom: 14,
  },

  heroDescription: {
    color: "#D0DED5",
    fontSize: 14,
    lineHeight: 23,
    maxWidth: 380,
    marginBottom: 24,
  },

  heroButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    flexWrap: "wrap",
    gap: 10,
  },

  heroButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.7,
  },

  section: {
    marginBottom: 36,
  },

  sectionHeading: {
    fontSize: 23,
    fontWeight: "600",
    color: COLORS.text,
    letterSpacing: -0.5,
  },

  sectionDescription: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 20,
  },

  cardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  serviceCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 22,
  },

  serviceIcon: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  categoryLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 2,
    marginBottom: 8,
  },

  serviceTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  serviceDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 24,
    flexGrow: 1,
  },

  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  exploreText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },

  pathwayCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
  },

  pathwayIcon: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: COLORS.lightGreen,
    justifyContent: "center",
    alignItems: "center",
  },

  pathwayContent: {
    flex: 1,
  },

  pathwayTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  pathwayCategory: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
  },

  supportCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
  },

  supportIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  supportContent: {
    flex: 1,
  },

  supportTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.primary,
  },

  supportDescription: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: 6,
  },

  contactLink: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 13,
    marginTop: 12,
  },

  profileBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    zIndex: 10,
  },

  profileMenu: {
    position: "absolute",
    top: 80,
    right: 20,
    width: "85%",
    maxWidth: 300,
    padding: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    zIndex: 20,
    elevation: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },

  profileDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
    minWidth: 0,
  },

  profileName: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
  },

  profileEmail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 5,
  },

  closeButton: {
    padding: 4,
  },

  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },

  logoutText: {
    color: COLORS.error,
    fontSize: 14,
    fontWeight: "600",
  },

  statusBox: {
    padding: 18,
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statusText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
  },

  errorText: {
    color: COLORS.error,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
  },

  confirmation: {
    gap: 10,
  },

  confirmationTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
  },

  confirmationActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cancelText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "600",
  },

  deleteButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 7,
    backgroundColor: COLORS.error,
  },

  deleteText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "600",
  },

  footer: {
    alignItems: "center",
    paddingVertical: 35,
    gap: 8,
  },

  footerBrand: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.primary,
  },

  footerText: {
    fontSize: 12,
    color: COLORS.muted,
  },
});
