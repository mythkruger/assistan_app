// widgets/mood/MoodModal.tsx
import React, { useState } from "react";
import {
    Alert,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface MoodModalProps {
  isVisible: boolean;
  onClose: () => void;
  currentMood: string;
  currentSleep: number;
  onSaveData: (mood: string, sleepHours: number) => void;
}

export default function MoodModal({
  isVisible,
  onClose,
  currentMood,
  currentSleep,
  onSaveData,
}: MoodModalProps) {
  const [sleepInput, setSleepInput] = useState(
    currentSleep > 0 ? currentSleep.toString() : "",
  );
  const [selectedMood, setSelectedMood] = useState(currentMood);

  // Kullanabileceğimiz şık mod listesi
  const moodList = [
    { emoji: "😊", label: "Harika", color: "#e6fcf5", textColor: "#0ca678" },
    { emoji: "🧠", label: "Odaklı", color: "#edf2ff", textColor: "#364fc7" },
    { emoji: "😴", label: "Yorgun", color: "#fff9db", textColor: "#f08c00" },
    { emoji: "😔", label: "Modsuz", color: "#fff5f5", textColor: "#e03131" },
  ];

  const handleSave = () => {
    const hours = parseFloat(sleepInput);
    if (!selectedMood) {
      Alert.alert("Hata", "Lütfen önce modunu seç bebiş!");
      return;
    }
    if (isNaN(hours) || hours < 0 || hours > 24) {
      Alert.alert(
        "Hata",
        "Lütfen 0 ile 24 arasında geçerli bir uyku saati gir.",
      );
      return;
    }

    onSaveData(selectedMood, hours);
    Alert.alert(
      "Güncellendi ✨",
      "Bugünkü ruh halin ve uykun başarıyla kaydedildi!",
    );
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.modalTitle}>Bugün Nasıl Hissediyorsun?</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Mod Seçim Grid'i */}
          <Text style={styles.sectionTitle}>Ruh Hali Seçimi</Text>
          <View style={styles.moodGrid}>
            {moodList.map((m) => {
              const isCurrent = selectedMood === m.emoji;
              return (
                <TouchableOpacity
                  key={m.emoji}
                  style={[
                    styles.moodCard,
                    { backgroundColor: m.color },
                    isCurrent && { borderWidth: 2, borderColor: m.textColor },
                  ]}
                  onPress={() => setSelectedMood(m.emoji)}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodLabel, { color: m.textColor }]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Uyku Saati Girişi */}
          <Text style={styles.sectionTitle}>💤 Dün Gece Kaç Saat Uydun?</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Örn: 7.5"
              keyboardType="numeric"
              value={sleepInput}
              onChangeText={setSleepInput}
            />
            <Text style={styles.inputUnit}>Saat</Text>
          </View>

          {/* Kaydet Butonu */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Günlüğü Güncelle</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#212529" },
  closeButton: {
    backgroundColor: "#f1f3f5",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: { fontSize: 14, fontWeight: "bold", color: "#495057" },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#495057",
    marginBottom: 12,
  },
  moodGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  moodCard: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: "transparent",
  },
  moodEmoji: { fontSize: 28, marginBottom: 4 },
  moodLabel: { fontSize: 12, fontWeight: "600" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f3f5",
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: "#212529" },
  inputUnit: { fontSize: 14, fontWeight: "600", color: "#495057" },
  saveBtn: {
    backgroundColor: "#7048e8",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
