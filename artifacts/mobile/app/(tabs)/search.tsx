import { Feather } from "@expo/vector-icons";
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Platform,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import WorkerCard from "@/components/WorkerCard";
import { MOCK_WORKERS, CATEGORIES } from "@/constants/mockData";
import { useColors } from "@/hooks/useColors";
import { Feather as FeatherIcon } from "@expo/vector-icons";

type FeatherIconName = React.ComponentProps<typeof FeatherIcon>["name"];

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

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");

  const results = useMemo(() => {
    return MOCK_WORKERS.filter((w) => {
      const matchQuery =
        !query ||
        w.name.toLowerCase().includes(query.toLowerCase()) ||
        w.category.toLowerCase().includes(query.toLowerCase());
      const matchCat =
        selectedCat === "all" ||
        w.category.toLowerCase().replace(" ", "_") === selectedCat ||
        w.category.toLowerCase() === selectedCat;
      return matchQuery && matchCat;
    });
  }, [query, selectedCat]);

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={s.container}>
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        <Text style={s.title}>Find Workers</Text>
        <View style={s.searchBar}>
          <Feather name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            style={s.searchInput}
            placeholder="Search by name or skill..."
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            clearButtonMode="while-editing"
          />
          {query.length > 0 && Platform.OS !== "ios" && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.catRow}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCat === cat.id;
            const iconName: FeatherIconName = ICON_MAP[cat.icon] ?? "circle";
            return (
              <TouchableOpacity
                key={cat.id}
                style={[s.catChip, isActive && s.catChipActive]}
                onPress={() => setSelectedCat(cat.id)}
                activeOpacity={0.75}
              >
                <Feather
                  name={iconName}
                  size={13}
                  color={isActive ? "#fff" : colors.mutedForeground}
                />
                <Text style={[s.catChipText, isActive && s.catChipTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={results}
        keyExtractor={(w) => w.id}
        renderItem={({ item }) => <WorkerCard worker={item} />}
        contentContainerStyle={{
          paddingTop: 12,
          paddingBottom: insets.bottom + 80,
        }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={s.resultCount}>{results.length} workers nearby</Text>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="users" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyText}>No workers found</Text>
            <Text style={s.emptyHint}>Try a different search</Text>
          </View>
        }
      />
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      backgroundColor: colors.background,
      paddingHorizontal: 16,
      paddingBottom: 12,
      gap: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.foreground,
      letterSpacing: -0.5,
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.secondary,
      borderRadius: colors.radius,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.foreground,
    },
    catRow: {
      gap: 8,
      paddingRight: 8,
    },
    catChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.secondary,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
    },
    catChipActive: { backgroundColor: colors.primary },
    catChipText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.mutedForeground,
    },
    catChipTextActive: { color: "#fff", fontWeight: "600" },
    resultCount: {
      fontSize: 13,
      color: colors.mutedForeground,
      paddingHorizontal: 16,
      paddingBottom: 6,
    },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 8,
    },
    emptyText: {
      fontSize: 17,
      fontWeight: "600",
      color: colors.foreground,
    },
    emptyHint: { fontSize: 14, color: colors.mutedForeground },
  });
}
