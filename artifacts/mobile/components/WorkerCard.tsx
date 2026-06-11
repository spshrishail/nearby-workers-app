import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

import { useColors } from "@/hooks/useColors";
import { Worker } from "@/types";

interface WorkerCardProps {
  worker: Worker;
  compact?: boolean;
}

export default function WorkerCard({ worker, compact = false }: WorkerCardProps) {
  const colors = useColors();
  const s = styles(colors);

  function handlePress() {
    router.push(`/worker/${worker.id}`);
  }

  if (compact) {
    return (
      <TouchableOpacity style={s.compactCard} onPress={handlePress} activeOpacity={0.85}>
        <View style={s.compactAvatarWrap}>
          <Image source={{ uri: worker.avatarUrl }} style={s.compactAvatar} contentFit="cover" />
          <View style={[s.onlineDot, { backgroundColor: colors.success }]} />
        </View>
        <Text style={s.compactName} numberOfLines={1}>{worker.name.split(" ")[0]}</Text>
        <Text style={s.compactCat} numberOfLines={1}>{worker.category}</Text>
        <View style={s.compactRating}>
          <Feather name="star" size={10} color="#F5A623" />
          <Text style={s.compactRatingText}>{worker.rating.toFixed(1)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  const priceLabel = worker.startingPrice ? `₹${worker.startingPrice}` : null;

  return (
    <TouchableOpacity style={s.card} onPress={handlePress} activeOpacity={0.85}>
      <View style={s.avatarSection}>
        <Image source={{ uri: worker.avatarUrl }} style={s.avatar} contentFit="cover" />
        <View style={s.availablePill}>
          <View style={[s.availableDot, { backgroundColor: colors.success }]} />
          <Text style={s.availableText}>Available</Text>
        </View>
      </View>

      <View style={s.info}>
        <View style={s.topRow}>
          <View style={s.nameBlock}>
            <View style={s.nameRow}>
              <Text style={s.name} numberOfLines={1}>{worker.name}</Text>
              {worker.isVerified && (
                <View style={s.verifiedIcon}>
                  <Feather name="check" size={9} color="#fff" />
                </View>
              )}
            </View>
            <View style={s.categoryPill}>
              <Text style={s.categoryText}>{worker.category}</Text>
            </View>
          </View>
          {priceLabel && (
            <View style={s.priceBlock}>
              <Text style={s.priceLabel}>From</Text>
              <Text style={s.price}>{priceLabel}</Text>
            </View>
          )}
        </View>

        <View style={s.statsRow}>
          <View style={s.ratingBlock}>
            <Feather name="star" size={12} color="#F5A623" />
            <Text style={s.ratingText}>{worker.rating.toFixed(1)}</Text>
            <Text style={s.reviewText}>({worker.reviewCount})</Text>
          </View>
          <View style={s.dot} />
          <Feather name="map-pin" size={11} color={colors.mutedForeground} />
          <Text style={s.distanceText}>{worker.distance}</Text>
          {worker.experienceYears && (
            <>
              <View style={s.dot} />
              <Feather name="award" size={11} color={colors.mutedForeground} />
              <Text style={s.distanceText}>{worker.experienceYears}yr exp</Text>
            </>
          )}
        </View>

        <View style={s.bottomRow}>
          <Text style={s.locationText} numberOfLines={1}>
            {worker.location}
          </Text>
          <TouchableOpacity style={s.callBtn} onPress={handlePress} activeOpacity={0.8}>
            <Text style={s.callBtnText}>View Profile</Text>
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
      padding: 14,
      flexDirection: "row",
      gap: 12,
      marginHorizontal: 16,
      marginBottom: 10,
      shadowColor: "#8895A7",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 10,
      elevation: 3,
    },
    avatarSection: {
      alignItems: "center",
      gap: 6,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: 14,
      backgroundColor: colors.border,
    },
    availablePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      backgroundColor: colors.successMuted,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 20,
    },
    availableDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
    },
    availableText: {
      fontSize: 9,
      fontWeight: "700",
      color: colors.success,
    },
    info: { flex: 1, gap: 6 },
    topRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    nameBlock: { gap: 4, flex: 1 },
    nameRow: { flexDirection: "row", alignItems: "center", gap: 5 },
    name: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground,
    },
    verifiedIcon: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: "#2196F3",
      alignItems: "center",
      justifyContent: "center",
    },
    categoryPill: {
      alignSelf: "flex-start",
      backgroundColor: colors.accent,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    categoryText: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.primary,
    },
    priceBlock: { alignItems: "flex-end" },
    priceLabel: { fontSize: 10, color: colors.mutedForeground },
    price: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.foreground,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      flexWrap: "wrap",
    },
    ratingBlock: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
    },
    ratingText: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.foreground,
    },
    reviewText: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    dot: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.mutedForeground,
    },
    distanceText: {
      fontSize: 12,
      color: colors.mutedForeground,
    },
    bottomRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    locationText: {
      fontSize: 11,
      color: colors.mutedForeground,
      flex: 1,
    },
    callBtn: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    callBtnText: {
      fontSize: 11,
      fontWeight: "700",
      color: "#fff",
    },
    compactCard: {
      width: 100,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 12,
      alignItems: "center",
      gap: 5,
      shadowColor: "#8895A7",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 2,
    },
    compactAvatarWrap: { position: "relative" },
    compactAvatar: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.border,
    },
    onlineDot: {
      width: 11,
      height: 11,
      borderRadius: 6,
      position: "absolute",
      bottom: -1,
      right: -1,
      borderWidth: 2,
      borderColor: colors.card,
    },
    compactName: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.foreground,
      textAlign: "center",
    },
    compactCat: {
      fontSize: 10,
      color: colors.mutedForeground,
      textAlign: "center",
    },
    compactRating: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    compactRatingText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.foreground,
    },
  });
}
