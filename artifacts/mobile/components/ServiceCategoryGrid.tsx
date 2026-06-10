import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";

import { useColors } from "@/hooks/useColors";

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const SERVICES: {
  id: string;
  label: string;
  icon: FeatherName;
  gradient: [string, string];
}[] = [
  { id: "plumber", label: "Plumber", icon: "droplet", gradient: ["#4FC3F7", "#0288D1"] },
  { id: "electrician", label: "Electrician", icon: "zap", gradient: ["#FFD54F", "#F57F17"] },
  { id: "carpenter", label: "Carpenter", icon: "tool", gradient: ["#A5D6A7", "#388E3C"] },
  { id: "painter", label: "Painter", icon: "edit-2", gradient: ["#CE93D8", "#7B1FA2"] },
  { id: "ac_repair", label: "AC Repair", icon: "wind", gradient: ["#80DEEA", "#00838F"] },
  { id: "cleaning", label: "Cleaning", icon: "trash-2", gradient: ["#FFAB91", "#D84315"] },
  { id: "sports", label: "Coach", icon: "activity", gradient: ["#F48FB1", "#C2185B"] },
  { id: "driver", label: "Driver", icon: "truck", gradient: ["#B0BEC5", "#455A64"] },
];

interface ServiceCategoryGridProps {
  onSelect: (id: string) => void;
}

export default function ServiceCategoryGrid({ onSelect }: ServiceCategoryGridProps) {
  const colors = useColors();
  const s = styles(colors);

  return (
    <View style={s.container}>
      <View style={s.row}>
        {SERVICES.map((svc) => (
          <TouchableOpacity
            key={svc.id}
            style={s.tile}
            onPress={() => onSelect(svc.id)}
            activeOpacity={0.82}
          >
            <LinearGradient
              colors={svc.gradient}
              style={s.iconBox}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather name={svc.icon} size={20} color="#fff" />
            </LinearGradient>
            <Text style={s.label}>{svc.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    container: {
      paddingHorizontal: 16,
    },
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 0,
    },
    tile: {
      width: "25%",
      alignItems: "center",
      paddingVertical: 12,
      gap: 7,
    },
    iconBox: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    label: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.foreground,
      textAlign: "center",
    },
  });
}
