import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from "react-native";
import { Colors, Radius, Spacing } from "@/constants/theme";

interface HealthCardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  value?: string;
  unit?: string;
  onPress?: () => void;
  style?: ViewStyle;
  children?: React.ReactNode;
  accentColor?: string;
}

export function HealthCard({
  title,
  subtitle,
  icon,
  value,
  unit,
  onPress,
  style,
  children,
  accentColor = Colors.primary,
}: HealthCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.7 : 1}
      onPress={onPress}
      style={[styles.container, style]}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: `${accentColor}15` }]}>
            {icon}
          </View>
        )}
      </View>

      {value && (
        <View style={styles.valueContainer}>
          <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
          {unit && <Text style={styles.unit}>{unit}</Text>}
        </View>
      )}

      {children && <View style={styles.content}>{children}</View>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Colors.shadow,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  valueContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: Spacing.xs,
  },
  value: {
    fontSize: 28,
    fontWeight: "700",
  },
  unit: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 4,
    fontWeight: "500",
  },
  content: {
    marginTop: Spacing.sm,
  },
});
