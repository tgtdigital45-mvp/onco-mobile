import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  View,
} from "react-native";
import { Colors, Typography, Spacing, Radius } from "@/constants/theme";

interface ButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md";
  fullWidth?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  className?: string;
  icon?: React.ReactNode;
}


export function Button({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  size = "md",
  fullWidth = true,
  style,
  accessibilityLabel,
  className,
  icon,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyle: ViewStyle[] = [
    styles.base,
    size === "sm" && styles.sm,
    fullWidth && styles.fullWidth,
    variant === "primary" && styles.primary,
    variant === "secondary" && styles.secondary,
    variant === "danger" && styles.danger,
    variant === "outline" && styles.outline,
    isDisabled && styles.disabled,
    style as ViewStyle,
  ].filter(Boolean) as ViewStyle[];

  const isLight = variant === "secondary" || variant === "outline";

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      disabled={isDisabled}
      className={className}
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {loading ? (
          <ActivityIndicator
            color={isLight ? Colors.primary : Colors.white}
            size="small"
          />
        ) : (
          <>
            {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
            <Text
              style={[
                styles.label,
                size === "sm" && styles.labelSm,
                isLight && styles.labelLight,
              ]}
            >
              {label}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  sm: {
    minHeight: 40,
    paddingHorizontal: Spacing.md,
  },
  fullWidth: { width: "100%" },
  primary: { backgroundColor: Colors.primary },
  secondary: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  danger: { backgroundColor: Colors.danger },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  disabled: { opacity: 0.5 },
  label: {
    color: Colors.white,
    fontSize: Typography.base,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  labelSm: { fontSize: Typography.sm },
  labelLight: { color: Colors.primary },
});
