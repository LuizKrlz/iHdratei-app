import React, { createContext, useContext, useEffect, useState } from "react";
import { getLocale, setLocale as setI18nLocale, t } from "@/i18n";
import { ensureStorageReady } from "@/utils/storage";
import AsyncStorage from "expo-sqlite/kv-store";

const LOCALE_STORAGE_KEY = "@ihdratei:locale";

type Locale = "en" | "pt-BR";

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  t: typeof t;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const currentLocale = getLocale();
    // Map to our supported locales
    if (currentLocale === "pt-BR" || currentLocale === "pt") {
      return "pt-BR";
    }
    return "en";
  });

  // Load saved locale preference on mount
  useEffect(() => {
    const loadSavedLocale = async () => {
      try {
        await ensureStorageReady();
        const savedLocale = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
        if (savedLocale && (savedLocale === "en" || savedLocale === "pt-BR")) {
          setI18nLocale(savedLocale);
          setLocaleState(savedLocale as Locale);
        }
      } catch (error) {
        console.error("Error loading saved locale:", error);
      }
    };

    loadSavedLocale();
  }, []);

  const setLocale = async (newLocale: Locale) => {
    try {
      setI18nLocale(newLocale);
      setLocaleState(newLocale);
      await ensureStorageReady();
      await AsyncStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    } catch (error) {
      console.error("Error saving locale:", error);
    }
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
