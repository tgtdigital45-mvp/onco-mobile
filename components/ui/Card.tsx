import React from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Colors, Spacing, Radius, Typography } from "@/constants/theme";

interface CardProps {
  children: React.ReactNode;
  title?: string;
  style?: ViewStyle;
  danger?: boolean;
  warning?: boolean;
}

export function Card({ children, title, style, danger, warning }: CardProps) {
  const borderColor = danger
    ? Colors.danger
    : warning
    ? Colors.warning
    : Colors.border;

  return (
    <View
      style={[
        styles.card,
        { borderLeftColor: borderColor },
        danger && styles.dangerCard,
        warning && styles.warningCard,
        style,
      ]}
    >
      {title && (
        <Text
          style={[
            styles.title,
            danger && styles.titleDanger,
            warning && styles.titleWarning,
          ]}
        >
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 4,
    borderLeftColor: Colors.border,
  },
  dangerCard: {
    backgroundColor: Colors.dangerLight,
    borderColor: Colors.dangerLight,
  },
  warningCard: {
    backgroundColor: Colors.warningLight,
    borderColor: Colors.warningLight,
  },
  title: {
    fontSize: Typography.sm,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  titleDanger: { color: Colors.dangerDark },
  titleWarning: { color: Colors.warning },
});
