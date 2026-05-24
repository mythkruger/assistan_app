// widgets/stopwatch/StopwatchWidget.tsx
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function StopwatchWidget() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (isRunning) {
      // 10 milisaniyede bir tetiklenen hassas sayaç
      timerRef.current = setInterval(() => {
        setTime((prevTime) => prevTime + 10);
      }, 10);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  // Zamanı Dakika : Saniye : Salise formatına çevirme
  const formatTime = () => {
    const minutes = Math.floor((time / 60000) % 60);
    const seconds = Math.floor((time / 1000) % 60);
    const milliseconds = Math.floor((time / 10) % 100);

    return (
      <Text style={styles.timerText}>
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}.
        <Text style={styles.msText}>
          {String(milliseconds).padStart(2, "0")}
        </Text>
      </Text>
    );
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
  };

  return (
    // DÜZELTME: Sabit renk bağımlılığı bitti, tamamen üst header dokusuyla birleşti
    <View style={styles.card}>
      <Text style={styles.titleText}>KRONOMETRE</Text>

      <View style={styles.timerContainer}>{formatTime()}</View>

      {/* Kontrol Butonları */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[
            styles.button,
            isRunning ? styles.stopButton : styles.startButton,
          ]}
          onPress={() => setIsRunning(!isRunning)}
        >
          <Text style={styles.buttonText}>
            {isRunning ? "Durdur" : "Başlat"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.resetButton]}
          onPress={handleReset}
        >
          <Text style={styles.resetButtonText}>Sıfırla</Text>
        </TouchableOpacity>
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
    // Gölgeler uçtu; temiz, gömülü bir entegrasyon için mat yüzey uygulandı
    backgroundColor: "rgba(0, 0, 0, 0.03)",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.02)",
  },
  titleText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#868e96",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  timerContainer: {
    marginBottom: 12,
    height: 32,
    justifyContent: "center",
  },
  timerText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#212529",
  },
  msText: {
    fontSize: 16,
    color: "#868e96",
    fontWeight: "500",
  },
  controlsRow: {
    flexDirection: "row",
    gap: 6,
  },
  button: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#fff", // Gömülü mat yüzey üzerinde temiz beyaz butonlar
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
  },
  startButton: {
    backgroundColor: "#fff",
  },
  stopButton: {
    backgroundColor: "#fff0f6", // Durdurulduğunda kibar bir pastel kırmızı tonu
    borderColor: "#ffdeeb",
  },
  resetButton: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderWidth: 0,
  },
  buttonText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#212529",
  },
  resetButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#868e96",
  },
});
