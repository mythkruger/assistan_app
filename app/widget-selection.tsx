// app/widget-selection.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ALL_WIDGETS } from "../widgetRegistry";

export default function WidgetSelectionScreen() {
  const router = useRouter();
  const [selectedWidgets, setSelectedWidgets] = useState<string[]>([
    "water",
    "routines",
  ]);

  // İlk açılışta mevcut durumu hafızadan yükle
  useEffect(() => {
    const loadCurrentWidgets = async () => {
      const savedWidgets = await AsyncStorage.getItem("user_widgets");
      if (savedWidgets) {
        setSelectedWidgets(JSON.parse(savedWidgets));
      }
    };
    loadCurrentWidgets();
  }, []);

  // Butona basıldığında widget'ı ekleme veya çıkarma fonksiyonu
  const toggleWidget = async (id: string) => {
    let updatedWidgets: string[];

    if (selectedWidgets.includes(id)) {
      // Eğer zaten ekliyse listeden çıkar
      updatedWidgets = selectedWidgets.filter((item) => item !== id);
    } else {
      // Ekli değilse listeye ekle
      updatedWidgets = [...selectedWidgets, id];
    }

    setSelectedWidgets(updatedWidgets);
    // Yeni listeyi telefona kaydet ki ana sayfa oradan okuyabilsin
    await AsyncStorage.setItem("user_widgets", JSON.stringify(updatedWidgets));
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Widget Merkezi</Text>
      <Text style={styles.subtitle}>
        Ana sayfanda görmek istediğin asistan araçlarını seç.
      </Text>

      <View style={styles.list}>
        {/* widgetRegistry içindeki tüm widget'ları buton olarak listeliyoruz */}
        {Object.values(ALL_WIDGETS).map((widget) => {
          const isAdded = selectedWidgets.includes(widget.id);

          return (
            <TouchableOpacity
              key={widget.id}
              style={[
                styles.widgetButton,
                isAdded && styles.widgetButtonActive,
              ]}
              onPress={() => toggleWidget(widget.id)}
            >
              <Text
                style={[styles.buttonText, isAdded && styles.buttonTextActive]}
              >
                {widget.title}
              </Text>
              <Text style={styles.statusText}>
                {isAdded ? "🟢 Eklendi" : "➕ Ekle"}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginTop: 40 }}>
        <Button
          title="Ana Sayfaya Dön"
          onPress={() => router.back()}
          color="#007aff"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  contentContainer: { padding: 24, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 6, marginBottom: 32 },
  list: { gap: 16 },
  widgetButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#f1f3f5",
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  widgetButtonActive: {
    backgroundColor: "#e7f5ff",
    borderColor: "#a5d8ff",
  },
  buttonText: { fontSize: 16, fontWeight: "600", color: "#495057" },
  buttonTextActive: { color: "#1c7ed6" },
  statusText: { fontSize: 14, fontWeight: "bold", color: "#868e96" },
});
