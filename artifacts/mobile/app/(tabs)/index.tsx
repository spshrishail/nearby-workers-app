import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CategoryFilter from "@/components/CategoryFilter";
import PostCard from "@/components/PostCard";
import StoryReel from "@/components/StoryReel";
import { MOCK_POSTS } from "@/constants/mockData";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { Post } from "@/types";

export default function FeedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [refreshing, setRefreshing] = useState(false);

  const filtered =
    selectedCategory === "all"
      ? posts
      : posts.filter(
          (p) =>
            p.workerCategory.toLowerCase().replace(" ", "_") ===
              selectedCategory ||
            p.workerCategory.toLowerCase() === selectedCategory
        );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1000));
    setRefreshing(false);
  }, []);

  function handleLikeToggle(postId: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, isLiked: !p.isLiked } : p
      )
    );
  }

  function handleSaveToggle(postId: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, isSaved: !p.isSaved } : p
      )
    );
  }

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={s.container}>
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        <Text style={s.logoText}>Index</Text>
        <View style={s.headerRight}>
          {user?.location && (
            <View style={s.locationChip}>
              <Feather name="map-pin" size={12} color={colors.primary} />
              <Text style={s.locationChipText} numberOfLines={1}>
                {user.location.address.split(",")[0]}
              </Text>
            </View>
          )}
          <TouchableOpacity onPress={() => {}} style={s.iconBtn}>
            <Feather name="message-circle" size={24} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLikeToggle={handleLikeToggle}
            onSaveToggle={handleSaveToggle}
          />
        )}
        ListHeaderComponent={
          <View>
            <StoryReel />
            <View style={s.divider} />
            <CategoryFilter
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
            <View style={s.divider} />
          </View>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No posts in this category</Text>
          </View>
        }
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      />
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingBottom: 10,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    logoText: {
      fontSize: 26,
      fontWeight: "800",
      color: colors.primary,
      letterSpacing: -0.5,
    },
    headerRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    locationChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.accent,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 20,
    },
    locationChipText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: "600",
      maxWidth: 100,
    },
    iconBtn: {
      padding: 4,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
    },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyText: {
      fontSize: 15,
      color: colors.mutedForeground,
    },
  });
}
