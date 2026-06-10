import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from "react-native";

import { useColors } from "@/hooks/useColors";
import { Post } from "@/types";

interface ProjectCardProps {
  post: Post;
  onLikeToggle?: (id: number) => void;
}

export default function ProjectCard({ post, onLikeToggle }: ProjectCardProps) {
  const colors = useColors();
  const [liked, setLiked] = useState(post.isLiked);
  const [likes, setLikes] = useState(post.likes);
  const s = styles(colors);

  function handleLike() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLiked((p) => !p);
    setLikes((p) => (liked ? p - 1 : p + 1));
    onLikeToggle?.(post.id);
  }

  return (
    <TouchableOpacity
      style={s.card}
      onPress={() => router.push(`/worker/${post.workerId}`)}
      activeOpacity={0.95}
    >
      <Image source={{ uri: post.imageUrl }} style={s.image} contentFit="cover" />

      <View style={s.body}>
        <TouchableOpacity
          style={s.workerRow}
          onPress={() => router.push(`/worker/${post.workerId}`)}
          activeOpacity={0.8}
        >
          <Image source={{ uri: post.workerAvatarUrl }} style={s.workerAvatar} contentFit="cover" />
          <View style={s.workerInfo}>
            <Text style={s.workerName}>{post.workerName}</Text>
            <View style={s.workerMeta}>
              <View style={s.catTag}>
                <Text style={s.catTagText}>{post.workerCategory}</Text>
              </View>
              <View style={s.metaDot} />
              <Feather name="map-pin" size={10} color={colors.mutedForeground} />
              <Text style={s.metaText}>{post.location}</Text>
            </View>
          </View>
          <Text style={s.timeText}>{post.timeAgo}</Text>
        </TouchableOpacity>

        <Text style={s.caption} numberOfLines={2}>{post.caption}</Text>

        <View style={s.actions}>
          <View style={s.leftActions}>
            <Pressable style={s.actionItem} onPress={handleLike}>
              <Feather
                name="heart"
                size={16}
                color={liked ? "#FF3B30" : colors.mutedForeground}
              />
              <Text style={[s.actionText, liked && { color: "#FF3B30" }]}>{likes}</Text>
            </Pressable>
            <Pressable style={s.actionItem}>
              <Feather name="message-square" size={16} color={colors.mutedForeground} />
              <Text style={s.actionText}>{post.commentCount}</Text>
            </Pressable>
          </View>
          <TouchableOpacity
            style={s.hireBtn}
            onPress={() => router.push(`/worker/${post.workerId}`)}
            activeOpacity={0.85}
          >
            <Text style={s.hireBtnText}>Hire</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      marginHorizontal: 16,
      marginBottom: 12,
      overflow: "hidden",
      shadowColor: "#8895A7",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 3,
    },
    image: {
      width: "100%",
      height: 190,
      backgroundColor: colors.border,
    },
    body: {
      padding: 14,
      gap: 10,
    },
    workerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    workerAvatar: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.border,
    },
    workerInfo: { flex: 1, gap: 3 },
    workerName: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.foreground,
    },
    workerMeta: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    catTag: {
      backgroundColor: colors.accent,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 5,
    },
    catTagText: {
      fontSize: 10,
      fontWeight: "600",
      color: colors.primary,
    },
    metaDot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.mutedForeground,
    },
    metaText: { fontSize: 10, color: colors.mutedForeground },
    timeText: {
      fontSize: 11,
      color: colors.mutedForeground,
    },
    caption: {
      fontSize: 13,
      color: colors.foreground,
      lineHeight: 19,
    },
    actions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 4,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    leftActions: {
      flexDirection: "row",
      gap: 14,
    },
    actionItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    actionText: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontWeight: "500",
    },
    hireBtn: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      paddingHorizontal: 18,
      paddingVertical: 7,
    },
    hireBtnText: {
      fontSize: 13,
      fontWeight: "700",
      color: "#fff",
    },
  });
}
