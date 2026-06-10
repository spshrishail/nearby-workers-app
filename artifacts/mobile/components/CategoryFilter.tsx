import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { CATEGORIES } from "@/constants/mockData";

interface CategoryFilterProps {
  selected: string;
  onSelect: (id: string) => void;
}

type FeatherIconName = React.ComponentProps<typeof Feather>["name"];

const ICON_MAP: Record<string, FeatherIconName> = {
  grid: "grid",
  droplet: "droplet",
  zap: "zap",
  tool: "tool",
  "edit-2": "edit-2",
  wind: "wind",
  "trash-2": "trash-2",
  feather: "feather",
  truck: "truck",
  layers: "layers",
  activity: "activity",
};

export default function CategoryFilter({
  selected,
  onSelect,
}: CategoryFilterProps) {
  const colors = useColors();
  const s = styles(colors);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.container}
    >
      {CATEGORIES.map((cat) => {
        const isActive = selected === cat.id;
        const iconName: FeatherIconName = ICON_MAP[cat.icon] ?? "circle";
        return (
          <TouchableOpacity
            key={cat.id}
            style={[s.chip, isActive && s.chipActive]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.75}
          >
            <Feather
              name={iconName}
              size={13}
              color={isActive ? "#fff" : colors.mutedForeground}
            />
            <Text style={[s.chipText, isActive && s.chipTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      gap: 8,
      flexDirection: "row",
    },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.secondary,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
    },
    chipActive: {
      backgroundColor: colors.primary,
    },
    chipText: {
      fontSize: 13,
      fontWeight: "500",
      color: colors.mutedForeground,
    },
    chipTextActive: {
      color: "#fff",
      fontWeight: "600",
    },
  });
}
