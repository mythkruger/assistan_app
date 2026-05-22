// widgets/screentime/ScreenTimeWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ScreenTimeModal, { AppUsageItem } from "./ScreenTimeModal";

// 1. ADIM: Güvenli dinamik renk fonksiyonumuzu içeri aktarıyoruz
import { getRandomCardColor } from "../../constants/Colors";

// Firebase bağlantıları
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function ScreenTimeWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const [totalTime, setTotalTime] = useState("0 saat 0 dakika");
  const [usageData, setUsageData] = useState<AppUsageItem[]>([]);
  const [topAppIcon, setTopAppIcon] = useState("📱");

  // 2. ADIM: Kart ilk render olduğunda paletten rastgele bir rengi hafızaya alıyoruz
  const [cardBgColor] = useState<string>(getRandomCardColor());

  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const userId = auth.currentUser?.uid || "test_user_123";
  const todayStr = getTodayDateString();

  const docRef = doc(db, "users", userId, "screentime_logs", todayStr);

  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()) {
          const data = docSnap.data();
          setTotalTime(data.totalTime || "0 sa 0 dk");
          setUsageData(data.usageData || []);
          setTopAppIcon(data.topAppIcon || "📱");
        } else {
          const defaultTotal = "3 saat 45 dakika";
          const defaultTopIcon = "📸";
          const defaultUsage: AppUsageItem[] = [
            {
              name: "Sosyal Medya (Instagram, X)",
              duration: "1 sa 50 dk",
              percentage: 50,
              color: "#e1306c",
              icon: "📸",
            },
            {
              name: "Geliştirici Araçları (Expo, GitHub)",
              duration: "1 sa 15 dk",
              percentage: 35,
              color: "#24292e",
              icon: "💻",
            },
            {
              name: "Eğlence & Video (YouTube, Anime)",
              duration: "40 dk",
              percentage: 15,
              color: "#ff0000",
              icon: "🎬",
            },
          ];

          setTotalTime(defaultTotal);
          setUsageData(defaultUsage);
          setTopAppIcon(defaultTopIcon);

          setDoc(
            docRef,
            {
              totalTime: defaultTotal,
              topAppIcon: defaultTopIcon,
              usageData: defaultUsage,
            },
            { merge: true },
          );
        }
        setLoading(false);
      },
      (error) => {
        console.error("Ekran süresi verisi çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, todayStr]);

  if (loading) {
    return (
      <View
        style={[
          styles.card,
          {
            justifyContent: "center",
            alignItems: "center",
            height: 100,
            backgroundColor: cardBgColor,
          },
        ]}
      >
        <ActivityIndicator size="small" color="#6a1b9a" />
        <Text
          style={{
            marginTop: 8,
            color: "#2d3135",
            fontSize: 12,
            fontWeight: "500",
          }}
        >
          Analizler yükleniyor...
        </Text>
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        // 3. ADIM: Hafızadaki o tatlı rengimizi inline style olarak bağlıyoruz
        style={[styles.card, { backgroundColor: cardBgColor }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={styles.mainRow}>
          <Text style={styles.cardEmoji}>📱</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Ekran Süresi</Text>
            <Text style={styles.cardBody}>{totalTime}</Text>
          </View>
          <View style={styles.trendBadge}>
            <Text style={styles.trendText}>En Çok: {topAppIcon}</Text>
          </View>
        </View>

        {/* Dinamik Çoklu Renkli Dağılım Çubuğu */}
        <View style={styles.multiProgressContainer}>
          {usageData.map((app, index) => (
            <View
              key={index}
              style={[
                styles.progressSegment,
                { width: `${app.percentage}%`, backgroundColor: app.color },
              ]}
            />
          ))}
        </View>
      </TouchableOpacity>

      <ScreenTimeModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        usageData={usageData}
        totalTime={totalTime}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // Sabit arka planı ve eski sert çerçeveleri temizledik
    padding: 18,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    marginTop: 12,
  },
  mainRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1c1e21" }, // Kontrast iyileştirildi
  cardBody: { fontSize: 14, color: "#2d3135", marginTop: 2, fontWeight: "600" },
  trendBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.45)", // Yumuşacık buzlu cam efekti
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  trendText: { fontSize: 12, fontWeight: "bold", color: "#6a1b9a" }, // Pastel üstünde daha belirgin derin mor
  multiProgressContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "rgba(255, 255, 255, 0.4)", // Arka plana uyumlu şeffaf kanal
    borderRadius: 4,
    overflow: "hidden",
    flexDirection: "row",
  },
  progressSegment: { height: "100%" },
});
