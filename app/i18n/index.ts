import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./locales/en";
import { ja } from "./locales/ja";
import { zhTW } from "./locales/zh-TW";

export const i18nReady = i18n.isInitialized
  ? Promise.resolve()
  : i18n.use(initReactI18next).init({
      resources: {
        en: { translation: en },
        "zh-TW": { translation: zhTW },
        ja: { translation: ja },
      },
      lng: "en",
      fallbackLng: "en",
      supportedLngs: ["en", "zh-TW", "ja"],
      keySeparator: false,
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });

export default i18n;
