import { I18n } from "i18n-js";
import * as Localization from "expo-localization";
import en from "@/locales/en/translation.json";
import ptBR from "@/locales/pt-BR/translation.json";

// Configure translations
const translations = {
  en,
  "pt-BR": ptBR,
  pt: ptBR, // Map pt to pt-BR
};

const i18n = new I18n(translations);

// Get device locale
const getDeviceLocale = (): string => {
  const locales = Localization.getLocales();
  if (locales && locales.length > 0) {
    const locale = locales[0];
    const languageCode = locale.languageCode || "en";
    
    // Map pt to pt-BR
    if (languageCode === "pt") {
      return "pt-BR";
    }
    
    // Check if we have a translation for this locale
    if (translations[languageCode as keyof typeof translations]) {
      return languageCode;
    }
    
    // Check for region-specific locale (e.g., pt-BR)
    const localeTag = locale.languageTag || "";
    if (localeTag.startsWith("pt")) {
      return "pt-BR";
    }
    
    return languageCode;
  }
  
  return "en"; // Default fallback
};

// Set locale
i18n.locale = getDeviceLocale();
i18n.enableFallback = true;
i18n.defaultLocale = "en";

// Translation function
export const t = (key: string, params?: Record<string, any>): string => {
  return i18n.t(key, params);
};

// Get current locale
export const getLocale = (): string => {
  return i18n.locale;
};

// Set locale manually (for future language switching)
export const setLocale = (locale: string): void => {
  i18n.locale = locale;
};

export default i18n;
