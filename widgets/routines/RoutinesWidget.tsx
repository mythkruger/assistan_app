// widgets/routines/RoutinesWidget.tsx
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import RoutinesModal, { RoutineItem } from "./RoutinesModal";

// 1. ADIM: Güvenli dinamik renk fonksiyonumuzu içeri aktarıyoruz
import { getRandomCardColor } from "../../constants/Colors";

// Firebase gereksinimleri
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function RoutinesWidget() {
  const [modalVisible, setModalVisible] = useState(false);
  const [routines, setRoutines] = useState<RoutineItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  const docRef = doc(db, "users", userId, "routine_logs", todayStr);

  // VERİLERİ BULUTTAN CANLI DİNLEME (Realtime Listener)
  useEffect(() => {
    setLoading(true);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data().items) {
          setRoutines(docSnap.data().items);
        } else {
          const defaultRoutines: RoutineItem[] = [
            { id: "1", text: "Sabah Vitaminleri", completed: false },
            { id: "2", text: "30 Dk Yürüyüş", completed: false },
            { id: "3", text: "Su Hedefini Tamamla", completed: false },
          ];
          setRoutines(defaultRoutines);

          setDoc(docRef, { items: defaultRoutines }, { merge: true });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Rutin verileri çekilirken hata:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId, todayStr]);

  // RUTİN DURUMUNU DEĞİŞTİRME (Check / Uncheck)
  const handleToggleRoutine = async (id: string) => {
    const updatedRoutines = routines.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item,
    );

    try {
      await setDoc(docRef, { items: updatedRoutines }, { merge: true });
    } catch (error) {
      console.error("Rutin durumu güncellenirken hata:", error);
    }
  };

  // YENİ RUTİN EKLEME
  const handleAddRoutine = async (text: string) => {
    const newRoutine: RoutineItem = {
      id: Date.now().toString(),
      text,
      completed: false,
    };
    const updatedRoutines = [...routines, newRoutine];

    try {
      await setDoc(docRef, { items: updatedRoutines }, { merge: true });
    } catch (error) {
      console.error("Yeni rutin eklenirken hata:", error);
    }
  };

  // Hesaplamalar
  const totalRoutines = routines.length;
  const completedCount = routines.filter((r) => r.completed).length;
  const percentage =
    totalRoutines > 0 ? Math.round((completedCount / totalRoutines) * 100) : 0;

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
        <ActivityIndicator size="small" color="#2b8a3e" />
        <Text
          style={{
            marginTop: 8,
            color: "#2d3135",
            fontSize: 12,
            fontWeight: "500",
          }}
        >
          Rutinler yükleniyor...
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
          <Text style={styles.cardEmoji}>✅</Text>
          <View style={styles.infoColumn}>
            <Text style={styles.cardTitle}>Rutinlerim</Text>
            <Text style={styles.cardBody}>
              {totalRoutines === 0
                ? "Henüz rutin eklenmedi"
                : `Tamamlanan: ${completedCount} / ${totalRoutines}`}
            </Text>
          </View>
          {totalRoutines > 0 && (
            <View style={styles.percentBadge}>
              <Text style={styles.percentText}>%{percentage}</Text>
            </View>
          )}
        </View>

        {totalRoutines > 0 && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${percentage}%` }]} />
          </View>
        )}
      </TouchableOpacity>

      <RoutinesModal
        isVisible={modalVisible}
        onClose={() => setModalVisible(false)}
        routines={routines}
        onToggleRoutine={handleToggleRoutine}
        onAddRoutine={handleAddRoutine}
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
  percentBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.45)", // Yumuşacık buzlu cam efekti
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  percentText: { fontSize: 13, fontWeight: "bold", color: "#2b8a3e" },
  progressContainer: {
    width: "100%",
    height: 8,
    backgroundColor: "rgba(255, 255, 255, 0.4)", // Arka plana harika uyum sağlayan yarı saydam kanal
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#2b8a3e", // Pastel üstünde net görünen canlı bir yeşil tonu
    borderRadius: 4,
  },
});
