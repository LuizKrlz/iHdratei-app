import { storage } from "@/utils/storage";
import { createContext, useContext, useEffect, useState } from "react";

type OnboardingContextType = {
  onboardingComplete: boolean;
  isLoading: boolean;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

export function OnboardingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load onboarding status from AsyncStorage on mount
  useEffect(() => {
    const loadOnboardingStatus = async () => {
      try {
        const status = await storage.getOnboardingComplete();
        setOnboardingComplete(status);
      } catch (error) {
        console.error("Error loading onboarding status:", error);
        // Default to false if there's an error
        setOnboardingComplete(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadOnboardingStatus();
  }, []);

  const completeOnboarding = async () => {
    try {
      await storage.setOnboardingComplete(true);
      setOnboardingComplete(true);
    } catch (error) {
      console.error("Error completing onboarding:", error);
      throw error;
    }
  };

  const resetOnboarding = async () => {
    try {
      await storage.setOnboardingComplete(false);
      setOnboardingComplete(false);
    } catch (error) {
      console.error("Error resetting onboarding:", error);
      throw error;
    }
  };

  return (
    <OnboardingContext.Provider
      value={{
        onboardingComplete,
        isLoading,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error("useOnboarding must be used within an OnboardingProvider");
  }
  return context;
}
