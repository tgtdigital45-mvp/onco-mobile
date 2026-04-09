import React from 'react';
import { View, Text, Modal, TouchableOpacity, Linking } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  symptomName: string;
}

export default function TriageAlertModal({ visible, onClose, symptomName }: Props) {
  const handleEmergency = () => {
    // Liga para o numero de emergência ou médico responsável
    Linking.openURL('tel:192');
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/60 justify-center items-center p-6">
        <View className="bg-white rounded-3xl p-6 w-full shadow-2xl">
          <View className="flex-row justify-between items-start mb-4">
            <View className="bg-red-100 p-3 rounded-full">
              <Feather name="alert-circle" color="#ef4444" size={32} />
            </View>
            <TouchableOpacity onPress={onClose} className="p-2">
              <Feather name="x" color="#6b7280" size={24} />
            </TouchableOpacity>
          </View>
          
          <Text className="text-2xl font-bold text-gray-900 mb-2">Atenção Médica</Text>
          <Text className="text-base text-gray-600 leading-6 mb-6">
            A intensidade reportada para o sintoma <Text className="font-bold">"{symptomName}"</Text> é alta. Durante seu ciclo de tratamento, isso pode requerer avaliação médica rápida. Toque abaixo para usar seu Botão SOS.
          </Text>

          <View className="gap-3">
            <TouchableOpacity 
              className="bg-red-500 flex-row items-center justify-center py-4 rounded-xl"
              onPress={handleEmergency}
            >
              <Feather name="phone" color="white" size={20} style={{ marginRight: 8 }} />
              <Text className="text-white font-semibold text-lg ml-2">Ligar para SOS</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="bg-gray-100 py-4 rounded-xl items-center"
              onPress={onClose}
            >
              <Text className="text-gray-600 font-medium text-lg">Apenas Registrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
