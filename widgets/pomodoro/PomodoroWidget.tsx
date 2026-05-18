// widgets/pomodoro/PomodoroWidget.tsx
import { Audio } from "expo-av";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// Firebase bağlantıları
import { doc, increment, onSnapshot, setDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

export default function PomodoroWidget() {
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 dakika (saniye cinsinden)
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false); // Çalışma mı mola mı kontrolü
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [todayTotalFocus, setTodayTotalFocus] = useState(0); // Bugün toplam odaklanılan dakika

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const userId = auth.currentUser?.uid || "test_user_123";

  const getTodayDateString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  };

  const todayStr = getTodayDateString();
  const docRef = doc(db, "users", userId, "pomodoro_logs", todayStr);

  // 1. BUGÜNKÜ TOPLAM ODAKLANMA SÜRESİNİ FİRESTORE'DAN DİNLEME
  useEffect(() => {
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists() && docSnap.data()) {
          setTodayTotalFocus(docSnap.data().totalMinutes || 0);
        } else {
          setTodayTotalFocus(0);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Pomodoro verisi çekilemedi:", error);
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
      if (timerRef.current) clearInterval(timerRef.current);
      if (sound) sound.unloadAsync();
    };
  }, [userId, todayStr]);

  // 2. SAYAÇ AKIŞI (TICKER)
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, isBreak]);

  // 3. SÜRE BİTTİĞİNDE TETİKLENEN FONKSİYON
  const handleTimerComplete = async () => {
    setIsRunning(false);
    if (!isBreak) {
      // 25 dakikalık çalışma bittiyse Firestore'a +25 dakika ekle
      try {
        await setDoc(docRef, { totalMinutes: increment(25) }, { merge: true });
      } catch (e) {
        console.error("Odaklanma süresi yazılamadı:", e);
      }
      alert(
        "Harika iş çıkardın bebiş! Şimdi 5 dakikalık hak edilmiş bir mola zamanı. ☕",
      );
      setIsBreak(true);
      setTimeLeft(5 * 60); // 5 dakika mola süresi set et
    } else {
      alert(
        "Mola bitti! Dinlendiysen yeni bir çalışma seansına başlayalım mı? 🚀",
      );
      setIsBreak(false);
      setTimeLeft(25 * 60); // Yeniden 25 dakika
    }
  };

  // 4. SES AÇMA / KAPATMA FONKSİYONU (Arka plan yağmur sesi)
  const toggleSound = async () => {
    if (isSoundPlaying && sound) {
      await sound.pauseAsync();
      setIsSoundPlaying(false);
    } else if (sound) {
      await sound.playAsync();
      setIsSoundPlaying(true);
    } else {
      // Eğer ses ilk defa yüklenecekse telif hakkı olmayan online bir yağmur sesi URL'i veriyoruz
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: "https://assets.mixkit.co/active_storage/sfx/2504/2504-84.wav" }, // Hafif ambiyans sesi
        { shouldPlay: true, isLooping: true },
      );
      setSound(newSound);
      setIsSoundPlaying(true);
    }
  };

  // Süreyi MM:SS formatına çevirme
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <View
        style={[
          styles.card,
          { justifyContent: "center", alignItems: "center", height: 100 },
        ]}
      >
        <ActivityIndicator size="small" color="#e8590c" />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.cardEmoji}>{isBreak ? "☕" : "⏳"}</Text>
        <View style={styles.infoColumn}>
          <Text style={styles.cardTitle}>
            {isBreak ? "Mola Zamanı" : "Pomodoro / Odaklanma"}
          </Text>
          <Text style={styles.cardBody}>
            Bugün Toplam:{" "}
            <Text style={styles.focusMinutes}>{todayTotalFocus} dk</Text>{" "}
            odaklandın
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.soundBtn, isSoundPlaying && styles.soundBtnActive]}
          onPress={toggleSound}
        >
          <Text style={styles.soundBtnText}>
            {isSoundPlaying ? "🔊 Yağmur" : "🔇 Sessiz"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>

        <View style={styles.controlRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              isRunning ? styles.btnPause : styles.btnStart,
            ]}
            onPress={() => setIsRunning(!isRunning)}
          >
            <Text style={styles.actionBtnText}>
              {isRunning ? "Durdur" : "Başlat"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => {
              setIsRunning(false);
              setIsBreak(false);
              setTimeLeft(25 * 60);
            }}
          >
            <Text style={styles.resetBtnText}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  cardEmoji: { fontSize: 36, marginRight: 14 },
  infoColumn: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#212529" },
  cardBody: { fontSize: 12, color: "#868e96", marginTop: 2 },
  focusMinutes: { color: "#e8590c", fontWeight: "bold" },
  soundBtn: {
    backgroundColor: "#f1f3f5",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  soundBtnActive: { backgroundColor: "#fff4e6" },
  soundBtnText: { fontSize: 11, fontWeight: "bold", color: "#e8590c" },
  timerContainer: {
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    padding: 16,
  },
  timerText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#212529",
    letterSpacing: 2,
    fontFamily: "Platform-Specific-Monospace",
  },
  controlRow: { flexDirection: "row", marginTop: 14, gap: 10 },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    minWidth: 100,
  },
  btnStart: { backgroundColor: "#e8590c" },
  btnPause: { backgroundColor: "#868e96" },
  actionBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  resetBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ced4da",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  resetBtnText: { color: "#495057", fontWeight: "600", fontSize: 14 },
});
