import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useListPosts, useGetProfileStats } from "@workspace/api-client-react";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const MENU_ITEMS: { icon: FeatherName; label: string; sublabel: string }[] = [
  { icon: "star", label: "My Reviews", sublabel: "See what people say about you" },
  { icon: "bookmark", label: "Saved Workers", sublabel: "Workers you bookmarked" },
  { icon: "map-pin", label: "Saved Addresses", sublabel: "Manage your locations" },
  { icon: "bell", label: "Notifications", sublabel: "Manage alerts" },
  { icon: "shield", label: "Privacy & Security", sublabel: "Account settings" },
  { icon: "help-circle", label: "Help & Support", sublabel: "Get assistance" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"posts" | "saved">("posts");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const { data: myPosts = [], isLoading: postsLoading } = useListPosts(
    user?.id ? { workerId: user.id } : undefined,
  );

  const { data: stats, isLoading: statsLoading } = useGetProfileStats();

  function handleLogout() {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
        },
      },
    ]);
  }

  const s = styles(colors);

  return (
    <ScrollView
      style={s.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
    >
      <LinearGradient
        colors={[colors.navy, colors.navyMid]}
        style={[s.hero, { paddingTop: topPad + 14 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={s.heroHeader}>
          <Text style={s.heroTitle}>My Profile</Text>
          <TouchableOpacity style={s.settingsBtn} onPress={handleLogout}>
            <Feather name="log-out" size={18} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>

        <View style={s.profileBlock}>
          <View style={s.avatarWrap}>
            <Image
              source={{ uri: user?.avatarUrl || `https://i.pravatar.cc/150?img=${(user?.id ?? 1) % 70}` }}
              style={s.avatar}
              contentFit="cover"
            />
            <TouchableOpacity style={s.editAvatarBtn}>
              <Feather name="camera" size={12} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={s.profileMeta}>
            <Text style={s.name}>{user?.name ?? "User"}</Text>
            {user?.type === "worker" ? (
              <View style={s.workerBadge}>
                <Feather name="briefcase" size={11} color={colors.primary} />
                <Text style={s.workerBadgeText}>{user.category}</Text>
              </View>
            ) : (
              <View style={s.seekerBadge}>
                <Feather name="search" size={11} color="rgba(255,255,255,0.7)" />
                <Text style={s.seekerBadgeText}>Work Seeker</Text>
              </View>
            )}
            {user?.address && (
              <View style={s.locationRow}>
                <Feather name="map-pin" size={11} color="rgba(255,255,255,0.5)" />
                <Text style={s.locationText} numberOfLines={1}>
                  {user.address}
                </Text>
              </View>
            )}
          </View>
        </View>

        {user?.type === "worker" ? (
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>
                {statsLoading ? "…" : (stats?.postCount ?? myPosts.length)}
              </Text>
              <Text style={s.statLabel}>Projects</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <Text style={s.statNum}>
                {statsLoading ? "…" : (stats?.followersCount ?? 0)}
              </Text>
              <Text style={s.statLabel}>Followers</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <Text style={s.statNum}>
                {statsLoading ? "…" : (stats?.followingCount ?? 0)}
              </Text>
              <Text style={s.statLabel}>Following</Text>
            </View>
          </View>
        ) : (
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statNum}>
                {statsLoading ? "…" : (stats?.followingCount ?? 0)}
              </Text>
              <Text style={s.statLabel}>Following</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <Text style={s.statNum}>
                {statsLoading ? "…" : (stats?.followersCount ?? 0)}
              </Text>
              <Text style={s.statLabel}>Followers</Text>
            </View>
            <View style={s.statSep} />
            <View style={s.statItem}>
              <Text style={s.statNum}>{user?.address ? "📍" : "—"}</Text>
              <Text style={s.statLabel}>Location</Text>
            </View>
          </View>
        )}

        <View style={s.actionRow}>
          <TouchableOpacity style={s.editBtn} activeOpacity={0.85}>
            <Feather name="edit-2" size={15} color={colors.foreground} />
            <Text style={s.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.shareBtn} activeOpacity={0.85}>
            <Feather name="share-2" size={15} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {user?.type === "worker" && (
        <View style={s.gallery}>
          <View style={s.tabRow}>
            <TouchableOpacity
              style={[s.tab, activeTab === "posts" && s.tabActive]}
              onPress={() => setActiveTab("posts")}
            >
              <Feather
                name="grid"
                size={18}
                color={activeTab === "posts" ? colors.primary : colors.mutedForeground}
              />
              <Text style={[s.tabText, activeTab === "posts" && s.tabTextActive]}>
                My Work
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.tab, activeTab === "saved" && s.tabActive]}
              onPress={() => setActiveTab("saved")}
            >
              <Feather
                name="bookmark"
                size={18}
                color={activeTab === "saved" ? colors.primary : colors.mutedForeground}
              />
              <Text style={[s.tabText, activeTab === "saved" && s.tabTextActive]}>
                Saved
              </Text>
            </TouchableOpacity>
          </View>

          {postsLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 32 }} />
          ) : myPosts.length > 0 ? (
            <View style={s.grid}>
              {myPosts.map((p) => (
                <Image
                  key={p.id}
                  source={{ uri: p.imageUrl }}
                  style={s.gridThumb}
                  contentFit="cover"
                />
              ))}
            </View>
          ) : (
            <View style={s.emptyGrid}>
              <Feather name="image" size={28} color={colors.mutedForeground} />
              <Text style={s.emptyText}>No posts yet</Text>
              <Text style={s.emptySubText}>Share your work from the + tab</Text>
            </View>
          )}
        </View>
      )}

      <View style={s.menuSection}>
        <Text style={s.menuHeader}>Account</Text>
        {MENU_ITEMS.map((item) => (
          <TouchableOpacity key={item.label} style={s.menuItem} activeOpacity={0.75}>
            <View style={s.menuIconBox}>
              <Feather name={item.icon} size={16} color={colors.primary} />
            </View>
            <View style={s.menuText}>
              <Text style={s.menuLabel}>{item.label}</Text>
              <Text style={s.menuSub}>{item.sublabel}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={s.logoutCard} onPress={handleLogout} activeOpacity={0.85}>
        <Feather name="log-out" size={16} color={colors.destructive} />
        <Text style={s.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    hero: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      gap: 18,
    },
    heroHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    heroTitle: {
      fontSize: 22,
      fontWeight: "800",
      color: "#fff",
      letterSpacing: -0.4,
    },
    settingsBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.1)",
      alignItems: "center",
      justifyContent: "center",
    },
    profileBlock: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    avatarWrap: { position: "relative" },
    avatar: {
      width: 78,
      height: 78,
      borderRadius: 20,
      borderWidth: 2.5,
      borderColor: "rgba(255,255,255,0.3)",
    },
    editAvatarBtn: {
      position: "absolute",
      bottom: -3,
      right: -3,
      width: 24,
      height: 24,
      borderRadius: 8,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.navyMid,
    },
    profileMeta: { flex: 1, gap: 5 },
    name: { fontSize: 20, fontWeight: "800", color: "#fff" },
    workerBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "#FFF1EB",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: "flex-start",
    },
    workerBadgeText: { fontSize: 12, fontWeight: "700", color: colors.primary },
    seekerBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "rgba(255,255,255,0.12)",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      alignSelf: "flex-start",
    },
    seekerBadgeText: { fontSize: 12, fontWeight: "600", color: "rgba(255,255,255,0.7)" },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    locationText: { fontSize: 12, color: "rgba(255,255,255,0.55)", flex: 1 },
    statsRow: {
      flexDirection: "row",
      backgroundColor: "rgba(255,255,255,0.1)",
      borderRadius: 14,
      paddingVertical: 12,
    },
    statItem: { flex: 1, alignItems: "center", gap: 2 },
    statNum: { fontSize: 16, fontWeight: "800", color: "#fff" },
    statLabel: { fontSize: 10, color: "rgba(255,255,255,0.55)" },
    statSep: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.12)", alignSelf: "center" },
    actionRow: { flexDirection: "row", gap: 10 },
    editBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      backgroundColor: "#fff",
      borderRadius: 12,
      paddingVertical: 11,
    },
    editBtnText: { fontSize: 14, fontWeight: "700", color: colors.foreground },
    shareBtn: {
      width: 46,
      height: 46,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center",
      justifyContent: "center",
    },
    gallery: {
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tabRow: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 13,
    },
    tabActive: {
      borderBottomWidth: 2.5,
      borderBottomColor: colors.primary,
    },
    tabText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.mutedForeground,
    },
    tabTextActive: {
      color: colors.primary,
    },
    grid: { flexDirection: "row", flexWrap: "wrap" },
    gridThumb: {
      width: "33.33%",
      aspectRatio: 1,
      backgroundColor: colors.border,
      borderWidth: 1,
      borderColor: colors.background,
    },
    emptyGrid: {
      alignItems: "center",
      paddingVertical: 40,
      gap: 8,
    },
    emptyText: { fontSize: 14, color: colors.mutedForeground },
    emptySubText: { fontSize: 12, color: colors.mutedForeground },
    menuSection: {
      marginTop: 14,
      backgroundColor: colors.card,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
      paddingTop: 6,
      paddingBottom: 4,
    },
    menuHeader: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.mutedForeground,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 14,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    menuIconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    menuText: { flex: 1, gap: 1 },
    menuLabel: { fontSize: 14, fontWeight: "600", color: colors.foreground },
    menuSub: { fontSize: 11, color: colors.mutedForeground },
    logoutCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginHorizontal: 16,
      marginTop: 14,
      padding: 14,
      backgroundColor: "#FFF0F0",
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: "#FFCDD2",
    },
    logoutText: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.destructive,
    },
  });
}
