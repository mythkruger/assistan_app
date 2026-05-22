// widgets/water/WaterWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import WaterModal from "./WaterModal";

// Güvenli dinamik renk fonksiyonumuzu içeri aktarıyoruz
import { getRandomCardColor } from "../../constants/Colors";

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function WaterWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [currentWater, setCurrentWater] = useState(0);
  const [targetWater, setTargetWater] = useState(2500); // Varsayılan başlangıç hedefi
  const [loading, setLoading] = useState(true);

  // Kart ilk render olduğunda paletten rastgele bir rengi hafızaya alıyoruz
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
  const docRef = doc(db, "users", userId, "water_logs", todayStr);

  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setCurrentWater(data.amount || 0);
          setTargetWater(data.target || 2500);
        } else {
          setCurrentWater(0);
          setTargetWater(2500);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Firestore su verisi çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, todayStr]);

  const handleAddWater = async (amount: number) => {
    const newAmount = Math.min(currentWater + amount, 10000);
    try {
      await setDoc(docRef, { amount: newAmount }, { merge: true });
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const handleUpdateTarget = async (newTarget: number) => {
    try {
      await setDoc(docRef, { target: newTarget }, { merge: true });
    } catch (error) {
      console.error("Hedef güncellenirken hata:", error);
    }
  };

  const handleReset = async () => {
    try {
      await setDoc(docRef, { amount: 0 }, { merge: true });
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const percentage =
    targetWater > 0
      ? Math.min(Math.round((currentWater / targetWater) * 100), 100)
      : 0;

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
        <ActivityIndicator size="small" color="#1c7ed6" />
      </View>
    );
  }

  return (
    <View>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: cardBgColor }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <View style={styles.mainRow}>
          <Text style={styles.cardEmoji}>💧</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Su Tüketimi</Text>
            <Text style={styles.cardBody}>
              {currentWater} ml /{" "}
              <Text style={styles.targetText}>{targetWater} ml</Text>
            </Text>
          </View>{" "}
          {/* DÜZELTİLEN YER: Kapanış etiketi başarıyla yerleştirildi */}
          <View style={styles.percentBadge}>
            <Text style={styles.percentText}>%{percentage}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${percentage}%` }]} />
        </View>
      </TouchableOpacity>

      <WaterModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        currentAmount={currentWater}
        targetAmount={targetWater}
        onAddWater={handleAddWater}
        onResultReset={handleReset}
        onUpdateTarget={handleUpdateTarget}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#1c1e21" },
  cardBody: { fontSize: 14, color: "#2d3135", marginTop: 2, fontWeight: "600" },
  targetText: { color: "#5c636a", fontWeight: "600" },
  percentBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  percentText: { fontSize: 13, fontWeight: "bold", color: "#1c7ed6" },
  progressContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#1c7ed6",
    borderRadius: 4,
  },
});
