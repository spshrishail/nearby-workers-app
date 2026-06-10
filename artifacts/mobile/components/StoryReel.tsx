import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { MOCK_WORKERS } from "@/constants/mockData";

export default function StoryReel() {
  const colors = useColors();
  const s = styles(colors);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.container}
    >
      {MOCK_WORKERS.map((worker) => (
        <TouchableOpacity
          key={worker.id}
          style={s.item}
          onPress={() => router.push(`/worker/${worker.id}`)}
          activeOpacity={0.8}
        >
          <View style={s.ringOuter}>
            <View style={s.ringInner}>
              <Image
                source={{ uri: worker.avatar }}
                style={s.avatar}
                contentFit="cover"
              />
            </View>
          </View>
          <Text style={s.name} numberOfLines={1}>
            {worker.name.split(" ")[0]}
          </Text>
          <Text style={s.cat} numberOfLines={1}>
            {worker.category}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 14,
    },
    item: {
      alignItems: "center",
      width: 64,
      gap: 4,
    },
    ringOuter: {
      width: 64,
      height: 64,
      borderRadius: 32,
      padding: 2.5,
      backgroundColor: colors.primary,
    },
    ringInner: {
      flex: 1,
      borderRadius: 30,
      borderWidth: 2,
      borderColor: colors.background,
      overflow: "hidden",
    },
    avatar: {
      width: "100%",
      height: "100%",
      backgroundColor: colors.border,
    },
    name: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.foreground,
    },
    cat: {
      fontSize: 10,
      color: colors.mutedForeground,
    },
  });
}
