// widgets/pomodoro/PomodoroWidget.tsx
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getRandomCardColor } from "../../constants/Colors";

// Ses kütüphanesini içeri aktarıyoruz
import { Audio } from "expo-av";

export default function PomodoroWidget() {
  const [cardBgColor] = useState<string>(getRandomCardColor());

  const [secondsLeft, setSecondsLeft] = useState(5); // Test etmek için burayı 5 yapabilirsin!
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  // Alarm sesini ve çalma durumunu kontrol eden state'ler
  const [soundObject, setSoundObject] = useState<Audio.Sound | null>(null);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);

  // Alarm sesini başlatma fonksiyonu
  const playAlarmSound = async () => {
    try {
      // Eğer zaten çalan bir ses varsa önce onu temizleyelim
      if (soundObject) {
        await soundObject.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        {
          uri: "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg",
        },
        { isLooping: true }, // Kullanıcı kapatana kadar döngüde çalsın
      );

      setSoundObject(sound);
      setIsAlarmPlaying(true);
      await sound.playAsync();
    } catch (error) {
      console.error("Alarm sesi çalınırken bir hata oluştu:", error);
    }
  };

  // Alarmı durdurma fonksiyonu
  const stopAlarmSound = async () => {
    if (soundObject) {
      try {
        await soundObject.stopAsync();
        await soundObject.unloadAsync();
      } catch (error) {
        console.error("Alarm durdurulurken hata:", error);
      }
    }
    setSoundObject(null);
    setIsAlarmPlaying(false);
  };

  useEffect(() => {
    let interval: any = null;

    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      // Süre bitti! Alarmı tetikle
      playAlarmSound();

      setIsBreak(!isBreak);
      setSecondsLeft(isBreak ? 1500 : 300);
      setIsActive(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, secondsLeft, isBreak]);

  // Widget bileşeni ekrandan kaldırılırsa (unmount) sesi arkada açık bırakma, temizle
  useEffect(() => {
    return () => {
      if (soundObject) {
        soundObject.unloadAsync();
      }
    };
  }, [soundObject]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setSecondsLeft(1500);
    stopAlarmSound(); // Sıfırlayınca alarm da sussun
  };

  const totalDuration = isBreak ? 300 : 1500;
  const progressPercent = ((totalDuration - secondsLeft) / totalDuration) * 100;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: cardBgColor }]}
      activeOpacity={0.9}
    >
      <View style={styles.mainRow}>
        <Text style={styles.cardEmoji}>
          {isAlarmPlaying ? "🚨" : isBreak ? "☕" : "⏱️"}
        </Text>
        <View style={styles.infoColumn}>
          <Text style={styles.cardTitle}>
            {isAlarmPlaying
              ? "Süre Doldu!"
              : isBreak
                ? "Mola Zamanı"
                : "Odaklanma Süresi"}
          </Text>
          <Text style={styles.timerText}>
            {isAlarmPlaying ? "Süre dolduuuuu..." : formatTime(secondsLeft)}
          </Text>
        </View>

        {/* Kontroller Kısmı */}
        <View style={styles.controlsRow}>
          {isAlarmPlaying ? (
            // Alarm çalıyorsa sadece kocaman bir "Alarmı Kapat" butonu çıksın
            <TouchableOpacity
              style={[styles.actionButton, styles.alarmStopButton]}
              onPress={stopAlarmSound}
            >
              <Text style={styles.alarmStopButtonText}>🔔 Alarmı Kapat</Text>
            </TouchableOpacity>
          ) : (
            // Normal durumda Başlat/Durdur ve Sıfırla butonları
            <>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={toggleTimer}
              >
                <Text style={styles.actionButtonText}>
                  {isActive ? "Durdur" : "Başlat"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.resetButton]}
                onPress={resetTimer}
              >
                <Text style={styles.resetButtonText}>Sıfırla</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
      </View>
    </TouchableOpacity>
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
  timerText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2d3135",
    marginTop: 2,
  },
  controlsRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  actionButton: {
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  actionButtonText: { fontSize: 13, fontWeight: "700", color: "#1c1e21" },
  resetButton: { backgroundColor: "transparent", borderColor: "transparent" },
  resetButtonText: { fontSize: 13, fontWeight: "600", color: "#5c636a" },
  alarmStopButton: {
    backgroundColor: "#e63946", // Dikkat çekici tatlı bir kırmızı alarm kapatma butonu
    borderColor: "#e63946",
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  alarmStopButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
  progressContainer: {
    width: "100%",
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBar: { height: "100%", backgroundColor: "#2d3135", borderRadius: 3 },
});
