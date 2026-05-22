// widgets/mood/MoodWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MoodModal from "./MoodModal";

// 1. ADIM: Dinamik renk fonksiyonunu içeri aktarıyoruz
import { getRandomCardColor } from "../../constants/Colors";

// Firebase bağlantıları
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function MoodWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mood, setMood] = useState("❓");
  const [sleep, setSleep] = useState(0);

  // 2. ADIM: Kart ilk render olduğunda paletten rastgele bir rengi hafızaya alıyoruz
  const [cardBgColor] = useState<string>(getRandomCardColor());

  const userId = auth.currentUser?.uid || "test_user_123";

  const getTodayDateString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };

  const todayStr = getTodayDateString();
  const docRef = doc(db, "users", userId, "mood_logs", todayStr);

  // FİRESTORE'DAN VERİLERİ ANLIK DİNLEME
  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()) {
          const data = docSnap.data();
          setMood(data.mood || "❓");
          setSleep(data.sleep || 0);
        } else {
          setMood("❓");
          setSleep(0);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Mod verisi çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, todayStr]);

  // VERİ KAYDETME FONKSİYONU
  const handleSaveData = async (newMood: string, newSleep: number) => {
    try {
      await setDoc(
        docRef,
        {
          mood: newMood,
          sleep: newSleep,
        },
        { merge: true },
      );
    } catch (error) {
      console.error("Mod günlüğü kaydedilirken hata:", error);
    }
  };

  // Mod emojisine göre ekrana yazılacak metin belirleme
  const getMoodStatusText = () => {
    if (mood === "😊") return "Bugün harika hissediyorsun!";
    if (mood === "🧠") return "Tam odaklanmış durumdasın.";
    if (mood === "😴") return "Biraz yorgun görünüyorsun.";
    if (mood === "😔") return "Bugün enerjin biraz düşük.";
    return "Bugün durumlar nasıl? Bildir bebiş!";
  };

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
        <ActivityIndicator size="small" color="#7048e8" />
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        // 3. ADIM: Hafızadaki pastel rengimizi inline style olarak karta bağlıyoruz
        style={[styles.card, { backgroundColor: cardBgColor }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={styles.mainRow}>
          <Text style={styles.cardEmoji}>{mood === "❓" ? "🎭" : mood}</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Günün Ruh Hali & Uyku</Text>
            <Text style={styles.cardBody}>{getMoodStatusText()}</Text>
          </View>
          {sleep > 0 && (
            <View style={styles.sleepBadge}>
              <Text style={styles.sleepText}>💤 {sleep} sa</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <MoodModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        currentMood={mood}
        currentSleep={sleep}
        onSaveData={handleSaveData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // Sabit arka plan rengini ve sert kenarlıkları temizledik
    padding: 18,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    marginTop: 12,
  },
  mainRow: { flexDirection: "row", alignItems: "center" },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1c1e21" }, // Kontrast dengelendi
  cardBody: { fontSize: 13, color: "#2d3135", marginTop: 4, fontWeight: "600" }, // Okunabilirlik artırıldı
  sleepBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.45)", // Her pastel renkle harika kaynaşan buzlu cam efekti
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  sleepText: { fontSize: 12, fontWeight: "bold", color: "#4f2dc2" }, // Pastel üzerinde daha tatlı duran derin bir mor tonu
});
