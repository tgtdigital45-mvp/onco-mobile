import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
} from "react-native";
import { Colors, Typography, Spacing, Radius } from "@/constants/theme";

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  secureToggle?: boolean; // Mostrar/ocultar senha
  className?: string;
}


export function Input({
  label,
  error,
  secureToggle = false,
  secureTextEntry,
  className,
  ...rest
}: InputProps) {
  const [isSecure, setIsSecure] = useState(secureTextEntry ?? false);
  const hasError = Boolean(error);

  return (
    <View style={styles.container} className={className}>
      <Text style={styles.label} accessibilityRole="text">
        {label}
      </Text>

      <View style={[styles.inputWrapper, hasError && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholderTextColor={Colors.textDisabled}
          secureTextEntry={isSecure}
          accessible
          accessibilityLabel={label}
          accessibilityInvalid={hasError}
          autoCapitalize="none"
          {...rest}
        />

        {secureToggle && (
          <TouchableOpacity
            onPress={() => setIsSecure((prev) => !prev)}
            style={styles.eyeButton}
            accessible
            accessibilityLabel={isSecure ? "Mostrar senha" : "Ocultar senha"}
          >
            <Text style={styles.eyeText}>{isSecure ? "👁" : "🙈"}</Text>
          </TouchableOpacity>
        )}
      </View>

      {hasError && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
    width: "100%",
  },
  label: {
    fontSize: Typography.sm,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  input: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.textPrimary,
    paddingVertical: Spacing.sm,
  },
  eyeButton: {
    padding: Spacing.xs,
  },
  eyeText: {
    fontSize: 18,
  },
  errorText: {
    color: Colors.danger,
    fontSize: Typography.xs,
    marginTop: 4,
    fontWeight: "500",
  },
});
