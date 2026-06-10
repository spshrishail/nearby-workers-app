import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOCK_POSTS } from "@/constants/mockData";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"posts" | "saved">("posts");

  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);
  const myPosts = user?.type === "worker" ? MOCK_POSTS.slice(0, 4) : [];
  const savedPosts = MOCK_POSTS.filter((p) => p.isSaved);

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
      contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
    >
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        <Text style={s.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={handleLogout} style={s.logoutBtn}>
          <Feather name="log-out" size={20} color={colors.destructive} />
        </TouchableOpacity>
      </View>

      <View style={s.profileSection}>
        <View style={s.avatarContainer}>
          <Image
            source={{
              uri:
                user?.avatar ||
                `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 50 + 1)}`,
            }}
            style={s.avatar}
            contentFit="cover"
          />
          {user?.type === "worker" && (
            <View style={s.workerBadge}>
              <Feather name="briefcase" size={12} color="#fff" />
            </View>
          )}
        </View>

        <View style={s.userInfo}>
          <Text style={s.name}>{user?.name || "User"}</Text>
          {user?.type === "worker" && (
            <View style={s.categoryBadge}>
              <Text style={s.categoryText}>{user.category}</Text>
            </View>
          )}
          {user?.type === "seeker" && (
            <Text style={s.seekerLabel}>Work Seeker</Text>
          )}
          {user?.location && (
            <View style={s.locationRow}>
              <Feather name="map-pin" size={13} color={colors.mutedForeground} />
              <Text style={s.locationText} numberOfLines={1}>
                {user.location.address}
              </Text>
            </View>
          )}
          <Text style={s.phone}>+91 {user?.phone}</Text>
        </View>

        {user?.type === "worker" && (
          <View style={s.statsRow}>
            <View style={s.stat}>
              <Text style={s.statNum}>{myPosts.length}</Text>
              <Text style={s.statLabel}>Posts</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Text style={s.statNum}>142</Text>
              <Text style={s.statLabel}>Followers</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <Text style={s.statNum}>4.8</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </View>
        )}

        <View style={s.actionRow}>
          <TouchableOpacity style={s.editBtn} activeOpacity={0.8}>
            <Feather name="edit-2" size={14} color={colors.foreground} />
            <Text style={s.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.shareBtn} activeOpacity={0.8}>
            <Feather name="share-2" size={16} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.tabRow}>
        <TouchableOpacity
          style={[s.tab, activeTab === "posts" && s.tabActive]}
          onPress={() => setActiveTab("posts")}
        >
          <Feather
            name="grid"
            size={20}
            color={activeTab === "posts" ? colors.primary : colors.mutedForeground}
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === "saved" && s.tabActive]}
          onPress={() => setActiveTab("saved")}
        >
          <Feather
            name="bookmark"
            size={20}
            color={activeTab === "saved" ? colors.primary : colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>

      {activeTab === "posts" ? (
        myPosts.length > 0 ? (
          <PostGrid posts={myPosts} colors={colors} />
        ) : (
          <View style={s.emptyGrid}>
            <Feather name="image" size={36} color={colors.mutedForeground} />
            <Text style={s.emptyText}>
              {user?.type === "worker"
                ? "No posts yet. Share your work!"
                : "Only workers can post work photos."}
            </Text>
          </View>
        )
      ) : (
        savedPosts.length > 0 ? (
          <PostGrid posts={savedPosts} colors={colors} />
        ) : (
          <View style={s.emptyGrid}>
            <Feather name="bookmark" size={36} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No saved posts</Text>
          </View>
        )
      )}
    </ScrollView>
  );
}

function PostGrid({
  posts,
  colors,
}: {
  posts: { id: string; imageUrl: string }[];
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={gridStyles.grid}>
      {posts.map((post) => (
        <Image
          key={post.id}
          source={{ uri: post.imageUrl }}
          style={gridStyles.thumb}
          contentFit="cover"
        />
      ))}
    </View>
  );
}

const gridStyles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  thumb: {
    width: "33.33%",
    aspectRatio: 1,
    backgroundColor: "#e0e0e0",
    borderWidth: 1,
    borderColor: "#fff",
  },
});

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingBottom: 10,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.foreground,
    },
    logoutBtn: { padding: 4 },
    profileSection: {
      paddingHorizontal: 16,
      paddingVertical: 20,
      gap: 16,
    },
    avatarContainer: { position: "relative", alignSelf: "center" },
    avatar: {
      width: 90,
      height: 90,
      borderRadius: 45,
      backgroundColor: colors.border,
      borderWidth: 3,
      borderColor: colors.primary,
    },
    workerBadge: {
      position: "absolute",
      bottom: 2,
      right: 2,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.background,
    },
    userInfo: { alignItems: "center", gap: 4 },
    name: { fontSize: 20, fontWeight: "800", color: colors.foreground },
    categoryBadge: {
      backgroundColor: colors.accent,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 20,
    },
    categoryText: { fontSize: 13, color: colors.primary, fontWeight: "600" },
    seekerLabel: { fontSize: 13, color: colors.mutedForeground, fontWeight: "500" },
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    locationText: {
      fontSize: 13,
      color: colors.mutedForeground,
      maxWidth: 220,
    },
    phone: { fontSize: 13, color: colors.mutedForeground },
    statsRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 0,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingVertical: 14,
    },
    stat: { flex: 1, alignItems: "center", gap: 2 },
    statNum: { fontSize: 18, fontWeight: "800", color: colors.foreground },
    statLabel: { fontSize: 12, color: colors.mutedForeground },
    statDivider: {
      width: 1,
      height: 30,
      backgroundColor: colors.border,
    },
    actionRow: {
      flexDirection: "row",
      gap: 10,
    },
    editBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    editBtnText: { fontSize: 14, fontWeight: "600", color: colors.foreground },
    shareBtn: {
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    tabRow: {
      flexDirection: "row",
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    tab: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 12,
    },
    tabActive: {
      borderBottomWidth: 2,
      borderBottomColor: colors.primary,
    },
    emptyGrid: {
      alignItems: "center",
      paddingTop: 60,
      gap: 12,
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      paddingHorizontal: 40,
    },
  });
}
