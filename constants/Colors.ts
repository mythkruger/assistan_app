// constants/Colors.ts

const tintColorLight = "#2f95dc";
const tintColorDark = "#fff";

// Senden gelen o harika pamuk şeker renk skalası 🌸
export const PASTEL_CARD_COLORS = [
  "#cdb4db", // Lila
  "#ffc8dd", // Açık Pembe
  "#ffafcc", // Şeker Pembe
  "#bde0fe", // Açık Mavi
  "#a2d2ff", // Gökyüzü Mavi
];

// Listeden rastgele bir renk seçecek fonksiyon (TypeScript uyumlu)
export const getRandomCardColor = (): string => {
  const randomIndex = Math.floor(Math.random() * PASTEL_CARD_COLORS.length);
  return PASTEL_CARD_COLORS[randomIndex];
};

// Mevcut tema renklerin aynen korunuyor, hiçbir şey bozulmadı
export default {
  light: {
    text: "#000",
    background: "#fff",
    tint: tintColorLight,
    tabIconDefault: "#ccc",
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: "#fff",
    background: "#000",
    tint: tintColorDark,
    tabIconDefault: "#ccc",
    tabIconSelected: tintColorDark,
  },
};
