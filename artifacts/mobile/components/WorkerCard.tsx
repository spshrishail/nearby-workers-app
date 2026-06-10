import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

import { useColors } from "@/hooks/useColors";
import { Worker } from "@/types";

interface WorkerCardProps {
  worker: Worker;
}

export default function WorkerCard({ worker }: WorkerCardProps) {
  const colors = useColors();
  const s = styles(colors);

  function handlePress() {
    router.push(`/worker/${worker.id}`);
  }

  return (
    <TouchableOpacity style={s.card} onPress={handlePress} activeOpacity={0.85}>
      <View style={s.avatarContainer}>
        <Image
          source={{ uri: worker.avatar }}
          style={s.avatar}
          contentFit="cover"
        />
        {worker.isVerified && (
          <View style={s.verifiedBadge}>
            <Feather name="check" size={10} color="#fff" />
          </View>
        )}
      </View>

      <View style={s.info}>
        <View style={s.nameRow}>
          <Text style={s.name} numberOfLines={1}>
            {worker.name}
          </Text>
        </View>
        <Text style={s.category}>{worker.category}</Text>

        <View style={s.statsRow}>
          <View style={s.stat}>
            <Feather name="star" size={12} color="#FF9500" />
            <Text style={s.statText}>{worker.rating}</Text>
            <Text style={s.statMuted}>({worker.reviewCount})</Text>
          </View>
          <View style={s.stat}>
            <Feather name="map-pin" size={12} color={colors.mutedForeground} />
            <Text style={s.statMuted}>{worker.distance}</Text>
          </View>
        </View>

        <Text style={s.location} numberOfLines={1}>
          {worker.location}
        </Text>
      </View>

      <TouchableOpacity
        style={s.contactBtn}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Feather name="phone" size={14} color="#fff" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 12,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginHorizontal: 16,
      marginBottom: 10,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    avatarContainer: {
      position: "relative",
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.border,
    },
    verifiedBadge: {
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: colors.card,
    },
    info: {
      flex: 1,
      gap: 2,
    },
    nameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    name: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground,
      flex: 1,
    },
    category: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: "600",
    },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 2,
    },
    stat: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },
    statText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.foreground,
    },
    statMuted: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    location: {
      fontSize: 11,
      color: colors.mutedForeground,
      marginTop: 1,
    },
    contactBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
  });
}
