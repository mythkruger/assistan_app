// app/(tabs)/index.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import WidgetController from "../../components/WidgetController";

export default function HomeScreen() {
  const router = useRouter();

  // Varsayılan olarak su ve rutinler açık geliyor
  const [activeWidgets, setActiveWidgets] = useState<string[]>([
    "water",
    "routines",
  ]);

  // Sayfa her odaklandığında hafızadan güncel seçilen widget'ları çekelim
  useEffect(() => {
    const loadWidgets = async () => {
      const savedWidgets = await AsyncStorage.getItem("user_widgets");
      if (savedWidgets) {
        setActiveWidgets(JSON.parse(savedWidgets));
      }
    };
    loadWidgets();
  }, [activeWidgets]); // Değişimleri takip etmek için

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Merhaba 👋</Text>
          <Text style={styles.subtitle}>Bugün kendine nasıl bakıyorsun?</Text>
        </View>

        {/* Seni widget ekleme sayfasına uçuracak buton */}
        <TouchableOpacity
          style={styles.manageButton}
          onPress={() => router.push("/widget-selection")}
        >
          <Text style={styles.manageButtonText}>+ Düzenle</Text>
        </TouchableOpacity>
      </View>

      {/* Aktif widget'ların listelendiği alan */}
      <View style={styles.widgetList}>
        {activeWidgets.map((id) => (
          <WidgetController key={id} widgetId={id} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  contentContainer: { padding: 24, paddingTop: 60 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 4 },
  widgetList: { marginTop: 8 },
  manageButton: {
    backgroundColor: "#007aff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  manageButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
