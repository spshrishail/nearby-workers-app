import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Dimensions,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { Post } from "@/types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface PostCardProps {
  post: Post;
  onLikeToggle?: (postId: string) => void;
  onSaveToggle?: (postId: string) => void;
}

export default function PostCard({
  post,
  onLikeToggle,
  onSaveToggle,
}: PostCardProps) {
  const colors = useColors();
  const [liked, setLiked] = useState(post.isLiked);
  const [saved, setSaved] = useState(post.isSaved);
  const [likeCount, setLikeCount] = useState(post.likes);

  function handleLike() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLiked((prev) => !prev);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
    onLikeToggle?.(post.id);
  }

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaved((prev) => !prev);
    onSaveToggle?.(post.id);
  }

  function handleWorkerPress() {
    router.push(`/worker/${post.workerId}`);
  }

  const s = styles(colors);

  return (
    <View style={s.card}>
      <TouchableOpacity style={s.header} onPress={handleWorkerPress} activeOpacity={0.8}>
        <Image source={{ uri: post.workerAvatar }} style={s.avatar} contentFit="cover" />
        <View style={s.headerInfo}>
          <Text style={s.workerName}>{post.workerName}</Text>
          <View style={s.categoryRow}>
            <View style={s.categoryBadge}>
              <Text style={s.categoryText}>{post.workerCategory}</Text>
            </View>
            <Text style={s.location}>
              <Feather name="map-pin" size={11} color={colors.mutedForeground} />{" "}
              {post.location}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={s.followBtn} activeOpacity={0.7}>
          <Text style={s.followBtnText}>Follow</Text>
        </TouchableOpacity>
      </TouchableOpacity>

      <Image
        source={{ uri: post.imageUrl }}
        style={s.postImage}
        contentFit="cover"
      />

      <View style={s.actions}>
        <View style={s.leftActions}>
          <Pressable onPress={handleLike} style={s.actionBtn}>
            <Feather
              name="heart"
              size={24}
              color={liked ? "#FF3B30" : colors.foreground}
              fill={liked ? "#FF3B30" : "none"}
            />
          </Pressable>
          <Pressable style={s.actionBtn}>
            <Feather name="message-circle" size={24} color={colors.foreground} />
          </Pressable>
          <Pressable style={s.actionBtn}>
            <Feather name="send" size={24} color={colors.foreground} />
          </Pressable>
        </View>
        <Pressable onPress={handleSave}>
          <Feather
            name="bookmark"
            size={24}
            color={saved ? colors.primary : colors.foreground}
            fill={saved ? colors.primary : "none"}
          />
        </Pressable>
      </View>

      <View style={s.footer}>
        <Text style={s.likeCount}>{likeCount} likes</Text>
        <View style={s.captionRow}>
          <Text style={s.captionName}>{post.workerName} </Text>
          <Text style={s.caption}>{post.caption}</Text>
        </View>
        {post.commentCount > 0 && (
          <Text style={s.commentsLink}>
            View all {post.commentCount} comments
          </Text>
        )}
        <Text style={s.time}>{post.timeAgo} ago</Text>
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      marginBottom: 8,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 10,
    },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.border,
    },
    headerInfo: {
      flex: 1,
      gap: 2,
    },
    workerName: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.foreground,
    },
    categoryRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    categoryBadge: {
      backgroundColor: colors.accent,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 20,
    },
    categoryText: {
      fontSize: 11,
      color: colors.primary,
      fontWeight: "600",
    },
    location: {
      fontSize: 11,
      color: colors.mutedForeground,
    },
    followBtn: {
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 5,
    },
    followBtnText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.primary,
    },
    postImage: {
      width: SCREEN_WIDTH,
      height: SCREEN_WIDTH * 0.75,
      backgroundColor: colors.border,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    leftActions: {
      flexDirection: "row",
      gap: 14,
    },
    actionBtn: {
      padding: 2,
    },
    footer: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      gap: 3,
    },
    likeCount: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.foreground,
    },
    captionRow: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    captionName: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.foreground,
    },
    caption: {
      fontSize: 13,
      color: colors.foreground,
      flex: 1,
    },
    commentsLink: {
      fontSize: 13,
      color: colors.mutedForeground,
      marginTop: 2,
    },
    time: {
      fontSize: 11,
      color: colors.mutedForeground,
      marginTop: 2,
    },
  });
}
