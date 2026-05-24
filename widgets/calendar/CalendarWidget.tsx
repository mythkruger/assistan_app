// widgets/calendar/CalendarWidget.tsx
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { getRandomCardColor } from "../../constants/Colors";

// Bugün kaç rutin olduğunu canlı çekebilmek için Firebase bağlantısı
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function CalendarWidget() {
  const [cardBgColor] = useState<string>(getRandomCardColor());
  const [routineCount, setRoutineCount] = useState(0);

  // Tarih Bilgilerini Alma (Türkçe Format)
  const today = new Date();
  const dayNumber = today.getDate(); // Örn: 24
  const monthName = today.toLocaleDateString("tr-TR", { month: "long" }); // Örn: Mayıs
  const dayName = today.toLocaleDateString("tr-TR", { weekday: "long" }); // Örn: Pazar

  // Firebase için YYYY-MM-DD formatında tarih stringi
  const getTodayDateString = () => {
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const userId = auth.currentUser?.uid || "test_user_123";
    const todayStr = getTodayDateString();
    const docRef = doc(db, "users", userId, "routine_logs", todayStr);

    // Bugün kaç rutin tanımlı olduğunu öğrenmek için Firestore'u dinliyoruz
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().items) {
        setRoutineCount(docSnap.data().items.length);
      } else {
        setRoutineCount(3); // Eğer henüz veri yoksa varsayılan rutin sayısı
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <View style={[styles.card, { backgroundColor: cardBgColor }]}>
      <Text style={styles.monthText}>{monthName.toUpperCase()}</Text>
      <Text style={styles.dayNumberText}>{dayNumber}</Text>
      <Text style={styles.dayNameText}>{dayName}</Text>

      {/* Alt kısımdaki akıllı buzlu cam rozeti */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {routineCount > 0 ? `${routineCount} Rutin Var` : "Rutin Yok ✨"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 130,
    // ÇOK ÖNEMLİ: Gölgeleri ve ağır kart efektlerini sildik, yerine çok hafif bütünleşik mat bir doku koyduk
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.02)",
  },
  monthText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#868e96",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  dayNumberText: {
    fontSize: 38,
    fontWeight: "800",
    color: "#212529",
    lineHeight: 40,
  },
  dayNameText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#495057",
    marginBottom: 8,
  },
  badge: {
    backgroundColor: "#fff", // Tamamen sade beyaz, temiz bir etiket
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#495057",
  },
});
