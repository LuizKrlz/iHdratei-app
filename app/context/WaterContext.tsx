import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { storage } from '@/utils/storage';
import { formatDateKey, getTodayKey, mlToOz, ozToMl } from '@/utils/formatting';

interface WaterIntake {
  amount: number; // Always stored in ml
  timestamp: number;
}

interface ReminderSettings {
  enabled: boolean;
  frequency: number; // hours
  wakeUpTime: string; // HH:mm format
  bedtime: string; // HH:mm format
}

interface WaterContextType {
  // Current day data
  todayIntake: number; // in ml
  dailyGoal: number; // in ml
  unit: 'ml' | 'oz';
  
  // Settings
  reminders: ReminderSettings;
  
  // History
  intakeHistory: Record<string, number[]>; // date key -> array of intake amounts in ml
  
  // Actions
  addWater: (amount: number) => Promise<void>; // amount in current unit
  setDailyGoal: (goal: number) => Promise<void>; // goal in current unit
  setUnit: (unit: 'ml' | 'oz') => Promise<void>;
  setReminders: (settings: ReminderSettings) => Promise<void>;
  getTodayIntake: () => number; // returns in current unit
  getGoal: () => number; // returns in current unit
  getPercentage: () => number;
  getHistoryForDate: (dateKey: string) => number[];
  getTotalForDate: (dateKey: string) => number; // returns in current unit
}

const WaterContext = createContext<WaterContextType | undefined>(undefined);

export const WaterProvider = ({ children }: { children: ReactNode }) => {
  const [todayIntake, setTodayIntake] = useState<number>(0);
  const [dailyGoal, setDailyGoalState] = useState<number>(2500);
  const [unit, setUnitState] = useState<'ml' | 'oz'>('ml');
  const [reminders, setRemindersState] = useState<ReminderSettings>({
    enabled: false,
    frequency: 2,
    wakeUpTime: '08:00',
    bedtime: '22:00',
  });
  const [intakeHistory, setIntakeHistory] = useState<Record<string, number[]>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load data from storage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [goal, unitPref, history, remindersEnabled, frequency, wakeUp, bedtime] = await Promise.all([
          storage.getDailyGoal(),
          storage.getUnit(),
          storage.getIntakeHistory(),
          storage.getRemindersEnabled(),
          storage.getReminderFrequency(),
          storage.getWakeUpTime(),
          storage.getBedtime(),
        ]);

        setDailyGoalState(goal);
        setUnitState(unitPref);
        setIntakeHistory(history);
        setRemindersState({
          enabled: remindersEnabled,
          frequency,
          wakeUpTime: wakeUp,
          bedtime,
        });

        // Calculate today's intake
        const todayKey = getTodayKey();
        const todayData = history[todayKey] || [];
        const total = todayData.reduce((sum, amount) => sum + amount, 0);
        setTodayIntake(total);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadData();
  }, []);

  const addWater = async (amount: number) => {
    // Convert to ml if needed
    const amountInMl = unit === 'oz' ? ozToMl(amount) : amount;
    
    const todayKey = getTodayKey();
    const todayData = intakeHistory[todayKey] || [];
    const newData = [...todayData, amountInMl];
    
    const updatedHistory = {
      ...intakeHistory,
      [todayKey]: newData,
    };
    
    setIntakeHistory(updatedHistory);
    setTodayIntake(prev => prev + amountInMl);
    
    await storage.setIntakeHistory(updatedHistory);
  };

  const setDailyGoalHandler = async (goal: number) => {
    // Convert to ml if needed
    const goalInMl = unit === 'oz' ? ozToMl(goal) : goal;
    
    setDailyGoalState(goalInMl);
    await storage.setDailyGoal(goalInMl);
  };

  const setUnitHandler = async (newUnit: 'ml' | 'oz') => {
    setUnitState(newUnit);
    await storage.setUnit(newUnit);
  };

  const setRemindersHandler = async (settings: ReminderSettings) => {
    setRemindersState(settings);
    await storage.setRemindersEnabled(settings.enabled);
    await storage.setReminderFrequency(settings.frequency);
    await storage.setWakeUpTime(settings.wakeUpTime);
    await storage.setBedtime(settings.bedtime);
  };

  const getTodayIntake = (): number => {
    return unit === 'oz' ? mlToOz(todayIntake) : todayIntake;
  };

  const getGoal = (): number => {
    return unit === 'oz' ? mlToOz(dailyGoal) : dailyGoal;
  };

  const getPercentage = (): number => {
    if (dailyGoal === 0) return 0;
    return Math.min(100, Math.round((todayIntake / dailyGoal) * 100));
  };

  const getHistoryForDate = (dateKey: string): number[] => {
    return intakeHistory[dateKey] || [];
  };

  const getTotalForDate = (dateKey: string): number => {
    const data = intakeHistory[dateKey] || [];
    const totalMl = data.reduce((sum, amount) => sum + amount, 0);
    return unit === 'oz' ? mlToOz(totalMl) : totalMl;
  };

  if (!isLoaded) {
    return null; // Or a loading spinner
  }

  const value: WaterContextType = {
    todayIntake,
    dailyGoal,
    unit,
    reminders,
    intakeHistory,
    addWater,
    setDailyGoal: setDailyGoalHandler,
    setUnit: setUnitHandler,
    setReminders: setRemindersHandler,
    getTodayIntake,
    getGoal,
    getPercentage,
    getHistoryForDate,
    getTotalForDate,
  };

  return <WaterContext.Provider value={value}>{children}</WaterContext.Provider>;
};

export const useWater = () => {
  const context = useContext(WaterContext);
  if (context === undefined) {
    throw new Error('useWater must be used within a WaterProvider');
  }
  return context;
};

