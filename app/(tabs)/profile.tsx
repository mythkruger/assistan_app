// app/(tabs)/profile.tsx
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart, LineChart, ProgressChart } from "react-native-chart-kit";

// Renk fonksiyonunu çağırıyoruz
import { getRandomCardColor } from "../../constants/Colors";

const screenWidth = Dimensions.get("window").width;

export default function AnalyticsScreen() {
  const [activeTab, setActiveTab] = useState<"day" | "week" | "month">("week");

  // 🎨 Grafik Çerçeveleri ve Kartlar İçin Dinamik Renk State'leri
  const [waterColor, setWaterColor] = useState("#edf7ff");
  const [screenTimeColor, setScreenTimeColor] = useState("#f3e5f5");
  const [monthChartColor, setMonthChartColor] = useState("#e8f5e9");
  const [pomodoroCardColor, setPomodoroCardColor] = useState("#fff0f3");

  // 🎨 Sekme Butonları İçin Özel Sabit Pastel Renkler
  const [dayTabColor, setDayTabColor] = useState("#edf7ff");
  const [weekTabColor, setWeekTabColor] = useState("#f3e5f5");
  const [monthTabColor, setMonthTabColor] = useState("#e8f5e9");

  // Sayfa ilk açıldığında renk paletinden rastgele tatlı pastel renkler seçip sabitliyoruz
  useEffect(() => {
    setWaterColor(getRandomCardColor());
    setScreenTimeColor(getRandomCardColor());
    setMonthChartColor(getRandomCardColor());
    setPomodoroCardColor(getRandomCardColor());

    setDayTabColor(getRandomCardColor());
    setWeekTabColor(getRandomCardColor());
    setMonthTabColor(getRandomCardColor());
  }, []);

  // Mock Veriler
  const [waterData] = useState([1.5, 2.0, 1.2, 2.5, 2.3, 1.8, 2.2]);
  const [screenTimeData] = useState([4.5, 5.2, 3.8, 6.1, 4.2, 3.5, 4.8]);

  const monthlyHabits = {
    labels: ["Su", "Rutin", "Odak"],
    data: [0.85, 0.68, 0.74],
  };

  // Grafiklerin ortak temel konfigürasyonu
  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(26, 26, 26, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: "4", strokeWidth: "2", stroke: "#1a1a1a" },
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Sayfa Başlığı */}
      <View style={styles.header}>
        <Text style={styles.title}>İstatistiklerim 📈</Text>
        <Text style={styles.subtitle}>
          Gelişimini ve alışkanlıklarını takip et.
        </Text>
      </View>

      {/* 🧠 Renkli Sekme Segmenti */}
      <View style={styles.tabContainer}>
        {/* GÜNLÜK BUTONU */}
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "day"
              ? { backgroundColor: dayTabColor, borderColor: dayTabColor }
              : null,
          ]}
          onPress={() => setActiveTab("day")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "day" && styles.activeTabText,
            ]}
          >
            Günlük
          </Text>
        </TouchableOpacity>

        {/* HAFTALIK BUTONU */}
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "week"
              ? { backgroundColor: weekTabColor, borderColor: weekTabColor }
              : null,
          ]}
          onPress={() => setActiveTab("week")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "week" && styles.activeTabText,
            ]}
          >
            Haftalık
          </Text>
        </TouchableOpacity>

        {/* AYLIK BUTONU */}
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "month"
              ? { backgroundColor: monthTabColor, borderColor: monthTabColor }
              : null,
          ]}
          onPress={() => setActiveTab("month")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "month" && styles.activeTabText,
            ]}
          >
            Aylık
          </Text>
        </TouchableOpacity>
      </View>

      {/* --- SEKMELERE GÖRE İÇERİK --- */}

      {activeTab === "day" && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bugünün Özeti</Text>
          <View style={styles.daySummaryRow}>
            {/* Su Kartı */}
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: waterColor, borderColor: waterColor },
              ]}
            >
              <Text style={styles.summaryEmoji}>💧</Text>
              <Text style={styles.summaryValue}>2.2 L</Text>
              <Text style={styles.summaryLabel}>İçilen Su</Text>
            </View>

            {/* Pomodoro Kartı */}
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: pomodoroCardColor,
                  borderColor: pomodoroCardColor,
                },
              ]}
            >
              <Text style={styles.summaryEmoji}>⏳</Text>
              <Text style={styles.summaryValue}>3 Seans</Text>
              <Text style={styles.summaryLabel}>Pomodoro</Text>
            </View>
          </View>
        </View>
      )}

      {activeTab === "week" && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Haftalık Su Tüketimi (Litre)</Text>
          <BarChart
            data={{
              labels: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
              datasets: [{ data: waterData }],
            }}
            width={screenWidth - 48}
            height={220}
            yAxisLabel=""
            yAxisSuffix="L"
            chartConfig={{
              ...chartConfig,
              color: () => waterColor,
            }}
            verticalLabelRotation={0}
            // DÜZELTME: Array yerine tekil obje birleşimi kullanıldı
            style={{ ...styles.chartStyle, borderColor: waterColor }}
          />

          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
            Haftalık Ekran Süresi (Saat)
          </Text>
          <LineChart
            data={{
              labels: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
              datasets: [{ data: screenTimeData }],
            }}
            width={screenWidth - 48}
            height={220}
            yAxisLabel=""
            yAxisSuffix="s"
            chartConfig={{
              ...chartConfig,
              color: () => screenTimeColor,
            }}
            bezier
            // DÜZELTME: Array yerine tekil obje birleşimi kullanıldı
            style={{ ...styles.chartStyle, borderColor: screenTimeColor }}
          />
        </View>
      )}

      {activeTab === "month" && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bu Ayki Alışkanlık Skorlarım</Text>
          <Text style={styles.matrixSubtitle}>
            Hedeflerine ulaşma oranlarını dairesel olarak gör.
          </Text>

          <ProgressChart
            data={monthlyHabits}
            width={screenWidth - 48}
            height={220}
            strokeWidth={16}
            radius={32}
            chartConfig={{
              ...chartConfig,
              color: (opacity) => `rgba(74, 144, 226, ${opacity})`,
            }}
            hideLegend={false}
            // DÜZELTME: Array yerine tekil obje birleşimi kullanıldı
            style={{ ...styles.chartStyle, borderColor: monthChartColor }}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  contentContainer: { padding: 24, paddingTop: 60 },
  header: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 4 },

  tabContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderRadius: 16,
    padding: 6,
    marginBottom: 24,
    gap: 6,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "rgba(0,0,0,0.02)",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  activeTabText: {
    color: "#1a1a1a",
    fontWeight: "800",
  },

  section: { width: "100%" },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2d3135",
    marginBottom: 12,
  },
  matrixSubtitle: {
    fontSize: 12,
    color: "#868e96",
    marginBottom: 16,
    marginTop: -8,
  },

  chartStyle: {
    borderRadius: 20,
    marginVertical: 8,
    backgroundColor: "#ffffff",
    paddingRight: 16,
    paddingTop: 12,
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },

  daySummaryRow: { flexDirection: "row", gap: 12, marginTop: 4 },
  summaryCard: {
    flex: 1,
    padding: 18,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1.5,
  },
  summaryEmoji: { fontSize: 26, marginBottom: 6 },
  summaryValue: { fontSize: 20, fontWeight: "800", color: "#1a1a1a" },
  summaryLabel: {
    fontSize: 12,
    color: "#444",
    fontWeight: "600",
    marginTop: 2,
  },
});
