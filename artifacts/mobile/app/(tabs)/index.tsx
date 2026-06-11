import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Platform,
  RefreshControl,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";

import ProjectCard from "@/components/ProjectCard";
import ServiceCategoryGrid from "@/components/ServiceCategoryGrid";
import WorkerCard from "@/components/WorkerCard";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import {
  useListPosts,
  useListWorkers,
  useToggleLike,
  getListPostsQueryKey,
} from "@workspace/api-client-react";
import { Post } from "@/types";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: posts = [], isLoading: postsLoading } = useListPosts();
  const { data: workers = [], isLoading: workersLoading } = useListWorkers();
  const toggleLike = useToggleLike();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
    setRefreshing(false);
  }, [queryClient]);

  function handleLike(id: number) {
    toggleLike.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
        },
      },
    );
  }

  const avgRating = workers.length > 0
    ? (workers.reduce((sum, w) => sum + w.rating, 0) / workers.length).toFixed(1)
    : "—";

  const avgResponse = workers.length > 0
    ? Math.round(
        workers
          .filter((w) => w.responseTimeMinutes != null)
          .reduce((sum, w) => sum + (w.responseTimeMinutes ?? 30), 0) /
          Math.max(workers.filter((w) => w.responseTimeMinutes != null).length, 1),
      )
    : null;
  const avgResponseLabel = avgResponse ? `${avgResponse}min` : "Quick";

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  const header = (
    <View>
      <LinearGradient
        colors={[colors.navy, colors.navyMid]}
        style={[s.hero, { paddingTop: topPad + 14 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={s.heroTop}>
          <View style={s.greetBlock}>
            <Text style={s.greetSub}>Welcome back 👋</Text>
            <Text style={s.greetName}>{user?.name?.split(" ")[0] ?? "there"}</Text>
          </View>
          <View style={s.heroRight}>
            {user?.avatarUrl ? (
              <Image source={{ uri: user.avatarUrl }} style={s.userAvatar} contentFit="cover" />
            ) : (
              <View style={s.userAvatarFallback}>
                <Feather name="user" size={18} color="#fff" />
              </View>
            )}
          </View>
        </View>

        {user?.address && (
          <TouchableOpacity style={s.locationBar} activeOpacity={0.7}>
            <Feather name="map-pin" size={14} color={colors.primary} />
            <Text style={s.locationBarText} numberOfLines={1}>
              {user.address}
            </Text>
            <Feather name="chevron-down" size={14} color="rgba(255,255,255,0.5)" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={s.searchBar}
          onPress={() => router.push("/(tabs)/search")}
          activeOpacity={0.85}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <Text style={s.searchPlaceholder}>Search plumber, electrician...</Text>
          <View style={s.searchFilterBtn}>
            <Feather name="sliders" size={14} color={colors.primary} />
          </View>
        </TouchableOpacity>

        <View style={s.statsBar}>
          <View style={s.statItem}>
            <Text style={s.statNum}>{workersLoading ? "…" : workers.length}</Text>
            <Text style={s.statLabel}>Workers Nearby</Text>
          </View>
          <View style={s.statSep} />
          <View style={s.statItem}>
            <Text style={s.statNum}>{workersLoading ? "…" : `${avgRating}★`}</Text>
            <Text style={s.statLabel}>Avg. Rating</Text>
          </View>
          <View style={s.statSep} />
          <View style={s.statItem}>
            <Text style={s.statNum}>{workersLoading ? "…" : avgResponseLabel}</Text>
            <Text style={s.statLabel}>Avg. Response</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Services</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/search")}>
            <Text style={s.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>
        <ServiceCategoryGrid onSelect={() => router.push("/(tabs)/search")} />
      </View>

      <View style={[s.section, s.sectionAlt]}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Top Rated Nearby</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/search")}>
            <Text style={s.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>
        {workersLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.horizontalScroll}
          >
            {workers.slice(0, 6).map((w) => (
              <WorkerCard key={w.id} worker={w} compact />
            ))}
          </ScrollView>
        )}
      </View>

      <View style={s.section}>
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Recent Work</Text>
        </View>
      </View>
    </View>
  );

  return (
    <FlatList
      style={s.container}
      data={posts as Post[]}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <ProjectCard post={item} onLikeToggle={handleLike} />
      )}
      ListHeaderComponent={header}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
      ListEmptyComponent={
        postsLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 32 }} />
        ) : null
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    />
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    hero: {
      paddingHorizontal: 20,
      paddingBottom: 20,
      gap: 14,
    },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    greetBlock: { gap: 2 },
    greetSub: {
      fontSize: 13,
      color: "rgba(255,255,255,0.6)",
      fontWeight: "500",
    },
    greetName: {
      fontSize: 24,
      fontWeight: "800",
      color: "#fff",
      letterSpacing: -0.5,
    },
    heroRight: { flexDirection: "row", alignItems: "center", gap: 10 },
    userAvatar: {
      width: 42,
      height: 42,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.2)",
    },
    userAvatarFallback: {
      width: 42,
      height: 42,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.15)",
      alignItems: "center",
      justifyContent: "center",
    },
    locationBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: "rgba(255,255,255,0.1)",
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    locationBarText: {
      flex: 1,
      fontSize: 13,
      color: "rgba(255,255,255,0.85)",
      fontWeight: "500",
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: "#fff",
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    searchPlaceholder: {
      flex: 1,
      fontSize: 14,
      color: colors.mutedForeground,
    },
    searchFilterBtn: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    statsBar: {
      flexDirection: "row",
      backgroundColor: "rgba(255,255,255,0.08)",
      borderRadius: 12,
      paddingVertical: 12,
    },
    statItem: { flex: 1, alignItems: "center", gap: 2 },
    statNum: { fontSize: 15, fontWeight: "800", color: "#fff" },
    statLabel: { fontSize: 10, color: "rgba(255,255,255,0.55)", fontWeight: "500" },
    statSep: {
      width: 1,
      height: 28,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignSelf: "center",
    },
    section: {
      paddingTop: 20,
      paddingBottom: 8,
      gap: 12,
    },
    sectionAlt: {
      backgroundColor: colors.card,
      paddingHorizontal: 0,
      paddingBottom: 16,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 16,
    },
    sectionTitle: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.3,
    },
    seeAll: {
      fontSize: 13,
      color: colors.primary,
      fontWeight: "600",
    },
    horizontalScroll: {
      paddingHorizontal: 16,
      gap: 10,
      paddingBottom: 4,
    },
  });
}
