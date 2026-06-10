import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const ICON_MAP: Record<string, FeatherName> = {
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

const SORT_OPTIONS = ["Nearest", "Top Rated", "Most Reviews"];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [sortBy, setSortBy] = useState("Nearest");

  const results = useMemo(() => {
    let list = MOCK_WORKERS.filter((w) => {
      const matchQ =
        !query ||
        w.name.toLowerCase().includes(query.toLowerCase()) ||
        w.category.toLowerCase().includes(query.toLowerCase());
      const matchCat =
        selectedCat === "all" ||
        w.category.toLowerCase().replace(" ", "_") === selectedCat ||
        w.category.toLowerCase() === selectedCat;
      return matchQ && matchCat;
    });
    if (sortBy === "Top Rated") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "Most Reviews") list = [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    return list;
  }, [query, selectedCat, sortBy]);

  const s = styles(colors);
  const topPad = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={s.container}>
      <LinearGradient
        colors={[colors.navy, colors.navyMid]}
        style={[s.header, { paddingTop: topPad + 14 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={s.title}>Find Workers</Text>
        <View style={s.searchRow}>
          <View style={s.searchBar}>
            <Feather name="search" size={16} color={colors.mutedForeground} />
            <TextInput
              style={s.searchInput}
              placeholder="Plumber, electrician, painter..."
              placeholderTextColor={colors.mutedForeground}
              value={query}
              onChangeText={setQuery}
              clearButtonMode="while-editing"
            />
          </View>
          <TouchableOpacity style={s.filterBtn} activeOpacity={0.85}>
            <Feather name="sliders" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.catRow}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCat === cat.id;
            const iconName: FeatherName = ICON_MAP[cat.icon] ?? "circle";
            return (
              <TouchableOpacity
                key={cat.id}
                style={[s.catChip, isActive && s.catChipActive]}
                onPress={() => setSelectedCat(cat.id)}
                activeOpacity={0.75}
              >
                <Feather
                  name={iconName}
                  size={12}
                  color={isActive ? colors.foreground : "rgba(255,255,255,0.6)"}
                />
                <Text style={[s.catChipText, isActive && s.catChipTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </LinearGradient>

      <View style={s.sortRow}>
        <Text style={s.resultCount}>
          <Text style={s.resultNum}>{results.length}</Text> workers found
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.sortScroll}>
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[s.sortChip, sortBy === opt && s.sortChipActive]}
              onPress={() => setSortBy(opt)}
              activeOpacity={0.8}
            >
              <Text style={[s.sortChipText, sortBy === opt && s.sortChipTextActive]}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={results}
        keyExtractor={(w) => w.id}
        renderItem={({ item }) => <WorkerCard worker={item} />}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: insets.bottom + 90,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <View style={s.emptyIcon}>
              <Feather name="users" size={32} color={colors.mutedForeground} />
            </View>
            <Text style={s.emptyTitle}>No workers found</Text>
            <Text style={s.emptyHint}>Try changing your filters</Text>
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
      paddingHorizontal: 20,
      paddingBottom: 16,
      gap: 14,
    },
    title: {
      fontSize: 22,
      fontWeight: "800",
      color: "#fff",
      letterSpacing: -0.4,
    },
    searchRow: {
      flexDirection: "row",
      gap: 10,
    },
    searchBar: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: "#fff",
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 11,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: colors.foreground,
    },
    filterBtn: {
      width: 46,
      height: 46,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.15)",
      alignItems: "center",
      justifyContent: "center",
    },
    catRow: {
      gap: 8,
      paddingBottom: 2,
    },
    catChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: "rgba(255,255,255,0.1)",
    },
    catChipActive: {
      backgroundColor: "#fff",
    },
    catChipText: {
      fontSize: 12,
      fontWeight: "600",
      color: "rgba(255,255,255,0.7)",
    },
    catChipTextActive: {
      color: colors.foreground,
    },
    sortRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 10,
      gap: 12,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    resultCount: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontWeight: "500",
    },
    resultNum: {
      fontWeight: "800",
      color: colors.foreground,
    },
    sortScroll: {
      gap: 6,
    },
    sortChip: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      borderWidth: 1,
      borderColor: "transparent",
    },
    sortChipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.primary,
    },
    sortChipText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.mutedForeground,
    },
    sortChipTextActive: {
      color: colors.primary,
    },
    empty: {
      alignItems: "center",
      paddingTop: 80,
      gap: 10,
    },
    emptyIcon: {
      width: 72,
      height: 72,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.foreground,
    },
    emptyHint: { fontSize: 13, color: colors.mutedForeground },
  });
}
