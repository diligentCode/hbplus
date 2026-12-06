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
import { useState } from "react";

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

const MOCK_DB = {
  user: {
    id: "u1",
    name: "Alex",
    email: "alex@hbplus.fit",
    role: "user",
  },

  services: [
    {
      id: "s1",
      title: "1:1 Physical Fitness",
      description: "Personalised online workouts guided by expert coaches.",
      icon: "barbell-outline",
      category: "Body",
      color: "#E9EFE9",
    },
    {
      id: "s2",
      title: "Nutrition Consultation",
      description: "Expert nutritional guidance tailored to your lifestyle.",
      icon: "nutrition-outline",
      category: "Gut",
      color: "#F1F3DF",
    },
    {
      id: "s3",
      title: "1:1 Therapy & Coaching",
      description:
        "Professional support for emotional wellbeing and personal growth.",
      icon: "heart-outline",
      category: "Mind",
      color: "#F1EAF3",
    },
  ],

  pathways: [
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
  ],
};

function ServiceCard({ service, cardWidth }) {
  return (
    <View style={[styles.serviceCard, { width: cardWidth }]}>
      <View style={[styles.serviceIcon, { backgroundColor: service.color }]}>
        <Ionicons name={service.icon} size={28} color={COLORS.primary} />
      </View>

      <Text style={styles.categoryLabel}>{service.category.toUpperCase()}</Text>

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
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [data] = useState(MOCK_DB);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, services, pathways } = data;

  const isDesktop = width >= 900;
  const isTablet = width >= 600;

  const serviceWidth = isDesktop ? "32%" : isTablet ? "49%" : "100%";

  const pathwayWidth = isTablet ? "49%" : "100%";

  const profileRight = Math.max(20, (width - 1140) / 2 + 20);

  function handleLogout() {
    setProfileOpen(false);
    router.replace("/");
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
              accessibilityRole="button"
              accessibilityLabel="Toggle profile"
              accessibilityState={{ expanded: profileOpen }}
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

              <Text style={styles.heading}>Welcome, {user.name}.</Text>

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

              <View style={styles.cardGrid}>
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    cardWidth={serviceWidth}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionHeading}>Explore our pathways</Text>

              <Text style={styles.sectionDescription}>
                Find the right approach for your wellness goals.
              </Text>

              <View style={styles.cardGrid}>
                {pathways.map((pathway) => (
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
                  <Text style={styles.profileName}>{user.name}</Text>

                  <Text style={styles.profileEmail}>{user.email}</Text>
                </View>

                <Pressable
                  onPress={() => setProfileOpen(false)}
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

              <Pressable
                style={styles.logoutButton}
                onPress={handleLogout}
                accessibilityRole="button"
              >
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={COLORS.error}
                />

                <Text style={styles.logoutText}>Log out</Text>
              </Pressable>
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
    ...StyleSheet.absoluteFillObject,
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
