import {
  View,
  Text,
  Image,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  useWindowDimensions,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { AuthGate, useAuth } from "../context/AuthContext";
import { logoutUser } from "../services/authService";
import { getServices, getUsers } from "../services/userService";

const COLORS = {
  primary: "#183D32",
  background: "#F7F8F4",
  white: "#FFFFFF",
  text: "#202522",
  muted: "#68756E",
  border: "#D9DFDA",
  lightGreen: "#E9EFE9",
  error: "#DC2626",
};

const SKIPPED_FEATURE_MESSAGE =
  "These features became too complex to implement in this short so i Fing skipped them , u have problem? Implement urself!!!";

function showSkippedFeature() {
  if (Platform.OS === "web") {
    window.alert(SKIPPED_FEATURE_MESSAGE);
  } else {
    Alert.alert("Not implemented", SKIPPED_FEATURE_MESSAGE);
  }
}

const MODULES = /** @type {const} */ ([
  { name: "Overview", icon: "grid-outline" },
  { name: "Users", icon: "people-outline" },
  { name: "Services", icon: "fitness-outline" },
]);

function StatCard({ title, value, icon }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={24} color={COLORS.primary} />

      <Text style={styles.statValue}>{value}</Text>

      <Text style={styles.muted}>{title}</Text>
    </View>
  );
}

function ActionButton({ icon, color = COLORS.primary, onPress, label }) {
  return (
    <Pressable
      style={styles.iconButton}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={20} color={color} />
    </Pressable>
  );
}

function DataList({ items, onEdit = undefined, onDelete = undefined }) {
  return (
    <View style={styles.listCard}>
      {items.length === 0 && (
        <Text style={styles.emptyText}>No results found.</Text>
      )}

      {items.map((item, index) => (
        <View
          key={item.id}
          style={[
            styles.listRow,
            index !== items.length - 1 && styles.listBorder,
          ]}
        >
          <View style={styles.listDetails}>
            <Text style={styles.listTitle}>
              {item.full_name || item.title || item.email || "Member"}
            </Text>

            <Text style={styles.muted} numberOfLines={1}>
              {item.email || item.category}
            </Text>
          </View>

          {onEdit && (
            <ActionButton
              icon="create-outline"
              label={`Edit ${item.full_name || item.title || item.email}`}
              onPress={() => onEdit(item.id)}
            />
          )}

          {onDelete && (
            <ActionButton
              icon="trash-outline"
              color={COLORS.error}
              label={`Delete ${item.full_name || item.title || item.email}`}
              onPress={() => onDelete(item.id)}
            />
          )}
        </View>
      ))}
    </View>
  );
}

export default function AdminDashboard() {
  return (
    <AuthGate role="admin">
      <AdminDashboardContent />
    </AuthGate>
  );
}

function AdminDashboardContent() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { width } = useWindowDimensions();

  const isDesktop = width >= 900;

  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [activeModule, setActiveModule] = useState("Overview");
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const displayName =
    profile?.full_name || user?.email?.split("@")[0] || "Administrator";
  const email = user?.email || profile?.email || "";

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [userRows, serviceRows] = await Promise.all([
          getUsers(),
          getServices(),
        ]);
        if (active) {
          setUsers(userRows);
          setServices(serviceRows);
        }
      } catch (error) {
        if (active) {
          setDataError(error.message || "Could not load the dashboard.");
        }
      } finally {
        if (active) setDataLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [reloadCount]);

  function retryDashboard() {
    setDataLoading(true);
    setDataError("");
    setReloadCount((count) => count + 1);
  }

  const filteredUsers = users.filter((member) =>
    `${member.full_name || ""} ${member.email || ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  function changeModule(module) {
    setActiveModule(module);
    setSearch("");
    setProfileOpen(false);
  }

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logoutUser();
      router.replace("/");
    } catch (error) {
      setLogoutError(error.message || "Could not sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  function renderContent() {
    switch (activeModule) {
      case "Overview":
        return (
          <>
            <View style={styles.statGrid}>
              <StatCard
                title="Total users"
                value={users.length}
                icon="people-outline"
              />

              <StatCard
                title="Total services"
                value={services.length}
                icon="fitness-outline"
              />
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent users</Text>

              <Pressable onPress={() => changeModule("Users")}>
                <Text style={styles.textLink}>View all →</Text>
              </Pressable>
            </View>

            <DataList items={users.slice(0, 3)} />
          </>
        );

      case "Users":
        return (
          <>
            <View style={styles.searchWrapper}>
              <Ionicons name="search-outline" size={20} color={COLORS.muted} />

              <TextInput
                style={styles.searchInput}
                placeholder="Search name or email"
                placeholderTextColor={COLORS.muted}
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
                accessibilityLabel="Search users"
              />
            </View>

            <Text style={styles.resultCount}>
              {filteredUsers.length} users found
            </Text>

            <DataList items={filteredUsers} onDelete={showSkippedFeature} />
          </>
        );

      case "Services":
        return (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>All services</Text>

              <Pressable
                style={styles.primaryButton}
                onPress={showSkippedFeature}
                accessibilityRole="button"
              >
                <Ionicons name="add-outline" size={20} color={COLORS.white} />

                <Text style={styles.buttonText}>Add service</Text>
              </Pressable>
            </View>

            <DataList
              items={services}
              onEdit={showSkippedFeature}
              onDelete={showSkippedFeature}
            />
          </>
        );

      default:
        return null;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerBrand}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />

            <View style={styles.headerDivider} />

            <Text style={styles.muted}>Admin</Text>
          </View>

          <Pressable
            style={[
              styles.profileButton,
              profileOpen && styles.activeProfileButton,
            ]}
            onPress={() => setProfileOpen((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel="Toggle admin profile"
            accessibilityState={{ expanded: profileOpen }}
          >
            <Ionicons name="person-outline" size={23} color={COLORS.primary} />
          </Pressable>
        </View>

        <View
          style={[
            styles.layout,
            {
              flexDirection: isDesktop ? "row" : "column",
            },
          ]}
        >
          <View style={isDesktop ? styles.sidebar : styles.mobileNavigation}>
            {isDesktop && <Text style={styles.navigationLabel}>WORKSPACE</Text>}

            {MODULES.map((module) => (
              <Pressable
                key={module.name}
                onPress={() => changeModule(module.name)}
                accessibilityRole="button"
                accessibilityState={{
                  selected: activeModule === module.name,
                }}
                style={[
                  styles.navigationItem,
                  activeModule === module.name && styles.activeNavigation,
                  !isDesktop && styles.mobileNavItem,
                ]}
              >
                <Ionicons name={module.icon} size={20} color={COLORS.primary} />

                <Text style={styles.navigationText}>{module.name}</Text>
              </Pressable>
            ))}
          </View>

          <ScrollView
            style={styles.main}
            contentContainerStyle={styles.mainPadding}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <Text style={styles.heading}>
                {activeModule === "Overview" ? `Welcome, ${displayName}.` : activeModule}
              </Text>

              <Text style={styles.subtitle}>
                {activeModule === "Overview"
                  ? "Manage your HB+ workspace."
                  : `Manage your HB+ ${activeModule.toLowerCase()}.`}
              </Text>

              {dataLoading ? (
                <Text style={styles.muted} accessibilityLiveRegion="polite">
                  Loading dashboard…
                </Text>
              ) : dataError ? (
                <View style={styles.statusBox}>
                  <Text style={styles.errorText} accessibilityRole="alert">
                    {dataError}
                  </Text>
                  <Pressable onPress={retryDashboard} accessibilityRole="button">
                    <Text style={styles.textLink}>Try again</Text>
                  </Pressable>
                </View>
              ) : (
                renderContent()
              )}
            </View>
          </ScrollView>
        </View>

        {profileOpen && (
          <>
            <Pressable
              style={styles.profileBackdrop}
              onPress={() => setProfileOpen(false)}
              accessibilityLabel="Close profile"
            />

            <View style={styles.profileMenu}>
              <View style={styles.profileDetails}>
                <View style={styles.profileAvatar}>
                  <Ionicons
                    name="person-outline"
                    size={25}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.profileInfo}>
                  <Text style={styles.listTitle}>{displayName}</Text>

                  <Text style={styles.profileEmail}>{email}</Text>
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

              {logoutError !== "" && (
                <Text style={styles.errorText} accessibilityRole="alert">
                  {logoutError}
                </Text>
              )}

              <Pressable
                style={styles.logoutButton}
                onPress={handleLogout}
                disabled={loggingOut}
                accessibilityRole="button"
                accessibilityState={{ disabled: loggingOut }}
              >
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={COLORS.error}
                />

                <Text style={styles.logoutText}>
                  {loggingOut ? "Signing out…" : "Log out"}
                </Text>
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

  layout: {
    flex: 1,
  },

  header: {
    height: 70,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  logo: {
    width: 80,
    height: 55,
  },

  headerDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },

  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },

  activeProfileButton: {
    backgroundColor: "#D0DED5",
  },

  sidebar: {
    width: 210,
    padding: 14,
    gap: 6,
    backgroundColor: COLORS.white,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
  },

  mobileNavigation: {
    flexDirection: "row",
    padding: 8,
    gap: 5,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  navigationLabel: {
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.muted,
    margin: 12,
  },

  navigationItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },

  mobileNavItem: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 4,
    gap: 5,
  },

  activeNavigation: {
    backgroundColor: COLORS.lightGreen,
  },

  navigationText: {
    fontSize: 13,
    fontWeight: "500",
    color: COLORS.primary,
  },

  main: {
    flex: 1,
  },

  mainPadding: {
    padding: 24,
    alignItems: "center",
  },

  content: {
    width: "100%",
    maxWidth: 1000,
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
    marginBottom: 28,
  },

  muted: {
    fontSize: 13,
    color: COLORS.muted,
  },

  statGrid: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 32,
  },

  statCard: {
    flex: 1,
    padding: 20,
    gap: 12,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statValue: {
    fontSize: 32,
    fontWeight: "700",
    color: COLORS.primary,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
  },

  textLink: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.primary,
  },

  listCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    overflow: "hidden",
  },

  listRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 6,
  },

  listBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  listDetails: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },

  listTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  iconButton: {
    padding: 8,
  },

  emptyText: {
    padding: 20,
    textAlign: "center",
    color: COLORS.muted,
  },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    fontSize: 14,
    color: COLORS.text,
  },

  resultCount: {
    fontSize: 12,
    color: COLORS.muted,
    marginVertical: 15,
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },

  buttonText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.white,
  },

  statusBox: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    gap: 12,
  },

  errorText: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.error,
    marginBottom: 10,
  },

  profileBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0, 0, 0, 0.04)",
    zIndex: 10,
  },

  profileMenu: {
    position: "absolute",
    top: 78,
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
    gap: 10,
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
    gap: 5,
  },

  profileEmail: {
    fontSize: 12,
    color: COLORS.muted,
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
    gap: 10,
    paddingVertical: 8,
  },

  logoutText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.error,
  },
});
