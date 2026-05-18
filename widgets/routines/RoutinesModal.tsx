// widgets/routines/RoutinesModal.tsx
import React, { useState } from "react";
import {
    Button,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// Her bir rutinin veri şeması
export interface RoutineItem {
  id: string;
  text: string;
  completed: boolean;
}

interface RoutinesModalProps {
  isVisible: boolean;
  onClose: () => void;
  routines: RoutineItem[];
  onToggleRoutine: (id: string) => void;
  onAddRoutine: (text: string) => void;
}

export default function RoutinesModal({
  isVisible,
  onClose,
  routines,
  onToggleRoutine,
  onAddRoutine,
}: RoutinesModalProps) {
  const [newRoutineText, setNewRoutineText] = useState("");

  const handleAdd = () => {
    if (newRoutineText.trim() === "") return;
    onAddRoutine(newRoutineText.trim());
    setNewRoutineText(""); // Girdiyi temizle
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
          {/* Sürükleme Çizgisi */}
          <View style={styles.capsule} />

          <Text style={styles.modalTitle}>✅ Günlük Rutinlerim</Text>
          <Text style={styles.modalSubtitle}>
            Bugün tamamlamak istediğin alışkanlıklarını yönet.
          </Text>

          {/* Rutin Listesi */}
          <ScrollView
            style={styles.routineList}
            showsVerticalScrollIndicator={false}
          >
            {routines.length === 0 ? (
              <Text style={styles.emptyText}>
                Henüz bir rutin eklememişsin. Aşağıdan hemen ilk rutini oluştur!
              </Text>
            ) : (
              routines.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.routineRow,
                    item.completed && styles.routineRowCompleted,
                  ]}
                  onPress={() => onToggleRoutine(item.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      item.completed && styles.checkboxChecked,
                    ]}
                  >
                    {item.completed && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.routineText,
                      item.completed && styles.routineTextCompleted,
                    ]}
                  >
                    {item.text}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>

          {/* Yeni Rutin Ekleme Alanı */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Yeni rutin yaz... (örn: Kitap oku)"
              value={newRoutineText}
              onChangeText={setNewRoutineText}
            />
            <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
              <Text style={styles.addButtonText}>Ekle</Text>
            </TouchableOpacity>
          </View>

          <View style={{ marginTop: 12 }}>
            <Button title="Kapat" onPress={onClose} color="#5d4037" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
  },
  capsule: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1a1a1a",
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
  },
  routineList: { marginBottom: 16 },
  emptyText: {
    textAlign: "center",
    color: "#868e96",
    marginVertical: 20,
    fontSize: 14,
  },
  routineRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#f8f9fa",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  routineRowCompleted: { backgroundColor: "#f1f3f5", borderColor: "#dee2e6" },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#adb5bd",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: "#2b8a3e", borderColor: "#2b8a3e" },
  checkmark: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    lineHeight: 18,
  },
  routineText: { fontSize: 15, color: "#495057", fontWeight: "500" },
  routineTextCompleted: {
    color: "#adb5bd",
    textDecorationLine: "line-through",
  },
  inputContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ced4da",
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
    backgroundColor: "#f8f9fa",
  },
  addButton: {
    backgroundColor: "#5d4037",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  addButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
