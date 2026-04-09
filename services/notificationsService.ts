import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const notificationsService = {
  requestPermissions: async () => {
    let finalStatus = "undetermined";
    if (Platform.OS !== "web") {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
    }
    return finalStatus === "granted";
  },

  scheduleDailySymptomCheck: async (hour: number = 20, minute: number = 0) => {
    // Limpar os agendamentos anteriores do mesmo tipo para evitar duplicados
    await notificationsService.cancelGroupedNotifications("symptoms");

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Como te sentiste hoje? 💙",
        body: "É importante registrar os teus sintomas diários para o médico avaliar o tratamento.",
        data: { route: "/sintomas", type: "symptoms" },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  },

  scheduleMedicationReminder: async (
    id: string,
    medicationName: string,
    hour: number,
    minute: number
  ) => {
    await Notifications.scheduleNotificationAsync({
      identifier: `med-${id}`,
      content: {
        title: "Hora do Medicamento 💊",
        body: `Lembrete para tomar o seu medicamento: ${medicationName}.`,
        data: { route: "/medicamentos", type: "medication", id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  },

  scheduleAppointmentReminder: async (
    id: string,
    appointmentName: string,
    triggerDate: Date
  ) => {
    // Agendar para 24h antes e 2h antes (Exemplo simplificado para a hora exata)
    await Notifications.scheduleNotificationAsync({
      identifier: `app-${id}`,
      content: {
        title: "Consulta/Exame Agendado 🩺",
        body: `Lembrete: ${appointmentName} aproxima-se.`,
        data: { route: "/(tabs)", type: "appointment", id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  },

  cancelGroupedNotifications: async (type: string) => {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.content.data?.type === type) {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }
  },

  cancelSpecificNotification: async (identifier: string) => {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  },
};
