// app/(tabs)/index.tsx
import CalendarWidget from "@/widgets/calendar/CalendarWidget";
import StopwatchWidget from "@/widgets/stopwatch/StopwatchWidget";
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

  // Sayfa ilk yüklendiğinde hafızadan güncel seçilen widget'ları çekelim
  useEffect(() => {
    const loadWidgets = async () => {
      const savedWidgets = await AsyncStorage.getItem("user_widgets");
      if (savedWidgets) {
        setActiveWidgets(JSON.parse(savedWidgets));
      }
    };
    loadWidgets();
  }, []); // Sonsuz döngüyü engellemek için bağımlılık dizisini boş bıraktık

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Üst Başlık ve Düzenle Butonu */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Merhaba 👋</Text>
          <Text style={styles.subtitle}>Bugün kendine nasıl bakıyorsun?</Text>
        </View>

        <TouchableOpacity
          style={styles.manageButton}
          onPress={() => router.push("/widget-selection")}
        >
          <Text style={styles.manageButtonText}>+ Düzenle</Text>
        </TouchableOpacity>
      </View>

      {/* 🌟 YENİ: En Üst Sıra - Sabit Takvim ve Kronometre Yan Yana */}
      <View style={styles.fixedTopRow}>
        <CalendarWidget />
        <StopwatchWidget />
      </View>

      {/* Aktif dinamik widget'ların listelendiği alan */}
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

  // 🌟 YENİ: Takvim ve Kronometreyi yan yana eşitleyen flex düzeni
  fixedTopRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
    width: "100%",
  },

  widgetList: { marginTop: 0 }, // Üst sırayla mesafeyi bozmamak için sıfırladık
  manageButton: {
    backgroundColor: "#007aff",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  manageButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
