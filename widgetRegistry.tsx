// widgetRegistry.tsx
import React, { useState } from "react";
import {
  Button,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import ExpenseWidget from "./widgets/finance/ExpenseWidget";
import MoodWidget from "./widgets/mood/MoodWidget";
import PomodoroWidget from "./widgets/pomodoro/PomodoroWidget";
import RoutinesWidget from "./widgets/routines/RoutinesWidget"; // Canlı rutin modülümüz
import ScreenTimeWidget from "./widgets/screentime/ScreenTimeWidget";
import WaterWidget from "./widgets/water/WaterWidget";

export interface WidgetItem {
  id: string;
  title: string;
  component: React.ComponentType;
}

// ----------------------------------------------------
// TASLAK WIDGETLAR (Tıklanınca Taslak Modal Açarlar)
// ----------------------------------------------------

// 1. Su Takibi Taslağı
const WaterWidgetPlaceholder = () => {
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: "#e3f2fd", borderColor: "#90caf9" },
        ]}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.cardEmoji}>💧</Text>
        <View>
          <Text style={styles.cardTitle}>Su Tüketimi</Text>
          <Text style={styles.cardBody}>
            Detaylar ve su eklemek için tıkla...
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>💧 Su Takibi Paneli</Text>
            <Text style={styles.modalBody}>
              Burası ileride su ekleme butonlarının olacağı canlı modal alanı
              olacak.
            </Text>
            <Button
              title="Kapat"
              onPress={() => setVisible(false)}
              color="#1e88e5"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

// 2. Ekran Süresi Taslağı
const ScreenTimeWidgetPlaceholder = () => {
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: "#f3e5f5", borderColor: "#ce93d8" },
        ]}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.cardEmoji}>📱</Text>
        <View>
          <Text style={styles.cardTitle}>Ekran Süresi</Text>
          <Text style={styles.cardBody}>
            Süre sınırları ve analiz için tıkla...
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>📱 Ekran Süresi Raporu</Text>
            <Text style={styles.modalBody}>
              Burası uygulama kullanım sürelerini göreceğin ve sınır koyacağın
              modal alanı olacak.
            </Text>
            <Button
              title="Kapat"
              onPress={() => setVisible(false)}
              color="#8e24aa"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ----------------------------------------------------
// ANA WIDGET HAVUZU (REGISTRY)
// ----------------------------------------------------
export const ALL_WIDGETS: Record<string, WidgetItem> = {
  water: {
    id: "water",
    title: "Su Takibi",
    component: WaterWidget, // Şimdilik taslak
  },
  screentime: {
    id: "screentime",
    title: "Ekran Süresi",
    component: ScreenTimeWidget, // Şimdilik taslak
  },
  routines: {
    id: "routines",
    title: "Rutinlerim",
    component: RoutinesWidget, // İÇİ TAMAMEN YAZILMIŞ CANLI MODÜL!
  },
  finance: {
    id: "finance",
    title: "Finans Yönetimi 💳",
    component: ExpenseWidget,
  },
  mood: {
    id: "mood",
    title: "Mod & Uyku Günlüğü 🎭",
    component: MoodWidget,
  },
  pomodoro: {
    id: "pomodoro",
    title: "Pomodoro & Odaklanma ⏳",
    component: PomodoroWidget,
  },
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardEmoji: { fontSize: 32, marginRight: 16 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  cardBody: { fontSize: 13, color: "#666", marginTop: 2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 250,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  modalBody: { fontSize: 15, color: "#555", marginBottom: 24, lineHeight: 22 },
});
