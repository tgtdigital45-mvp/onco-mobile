import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Typography, Spacing, Radius } from "@/constants/theme";

interface CountdownBadgeProps {
  daysRemaining: number | null;
  currentCycleDay: number;
  cycleDuration: number;
  isNadirPeriod: boolean;
  isActive: boolean;
}

export function CountdownBadge({
  daysRemaining,
  currentCycleDay,
  cycleDuration,
  isNadirPeriod,
  isActive,
}: CountdownBadgeProps) {
  if (!isActive) {
    return (
      <View style={[styles.badge, styles.completedBadge]}>
        <Text style={styles.completedText}>✅ Concluído</Text>
      </View>
    );
  }

  // Progresso do ciclo (0–100%)
  const progress = Math.min((currentCycleDay / cycleDuration) * 100, 100);

  return (
    <View style={styles.container}>
      {/* Alerta de Nadir */}
      {isNadirPeriod && (
        <View style={styles.nadirAlert}>
          <Text style={styles.nadirText}>
            ⚠️ Período de Nadir — Atenção redobrada com infecções!
          </Text>
        </View>
      )}

      {/* Dias do ciclo */}
      <View style={styles.daysRow}>
        <View style={styles.dayBadge}>
          <Text style={styles.dayNumber}>{currentCycleDay}</Text>
          <Text style={styles.dayLabel}>dia do ciclo</Text>
        </View>

        <View style={styles.separator} />

        {daysRemaining !== null ? (
          <View style={styles.dayBadge}>
            <Text style={[styles.dayNumber, { color: Colors.primary }]}>
              {daysRemaining}
            </Text>
            <Text style={styles.dayLabel}>dias restantes</Text>
          </View>
        ) : (
          <View style={styles.dayBadge}>
            <Text style={[styles.dayNumber, { color: Colors.textSecondary }]}>∞</Text>
            <Text style={styles.dayLabel}>em aberto</Text>
          </View>
        )}
      </View>

      {/* Barra de progresso */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` as any }]} />
      </View>
      <Text style={styles.progressLabel}>
        Dia {currentCycleDay} de {cycleDuration}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  badge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    alignSelf: "flex-start",
  },
  completedBadge: { backgroundColor: Colors.successLight },
  completedText: { color: Colors.success, fontWeight: "600", fontSize: Typography.sm },
  nadirAlert: {
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.danger,
  },
  nadirText: {
    color: Colors.dangerDark,
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  daysRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  dayBadge: { alignItems: "center", flex: 1 },
  dayNumber: {
    fontSize: Typography["2xl"],
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  dayLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  separator: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: Radius.full,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  progressLabel: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    textAlign: "right",
  },
});
