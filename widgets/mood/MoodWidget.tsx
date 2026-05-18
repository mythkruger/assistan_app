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

// Firebase bağlantıları
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function MoodWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mood, setMood] = useState("❓");
  const [sleep, setSleep] = useState(0);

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
          { justifyContent: "center", alignItems: "center", height: 100 },
        ]}
      >
        <ActivityIndicator size="small" color="#7048e8" />
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        style={styles.card}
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
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e9ecef",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    marginTop: 12,
  },
  mainRow: { flexDirection: "row", alignItems: "center" },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#212529" },
  cardBody: { fontSize: 13, color: "#495057", marginTop: 4, fontWeight: "500" },
  sleepBadge: {
    backgroundColor: "#f3f0ff",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  sleepText: { fontSize: 12, fontWeight: "bold", color: "#7048e8" },
});
