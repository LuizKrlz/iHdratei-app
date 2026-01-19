import { t } from "@/i18n";

const dayNames = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

const monthNames = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

/**
 * Format date with translated day and month names
 */
export const formatDateLocalized = (date: Date): string => {
  const day = dayNames[date.getDay()];
  const month = monthNames[date.getMonth()];
  const dayNum = date.getDate();
  
  return `${t(`common.days.${day}`)}, ${t(`common.months.${month}`)} ${dayNum}`;
};

/**
 * Get short day name (single letter) translated
 */
export const getShortDayNameLocalized = (date: Date): string => {
  const day = dayNames[date.getDay()];
  return t(`common.daysShort.${day}`);
};

/**
 * Get day name translated
 */
export const getDayNameLocalized = (date: Date): string => {
  const day = dayNames[date.getDay()];
  return t(`common.days.${day}`);
};

/**
 * Format month name translated
 */
export const formatMonthNameLocalized = (date: Date): string => {
  const month = monthNames[date.getMonth()];
  return t(`common.months.${month}`);
};

/**
 * Get week day headers (Monday to Sunday) translated
 * Returns array of 7 day abbreviations starting from Monday
 */
export const getWeekDayHeaders = (): string[] => {
  // Calendar starts on Monday (index 1), so we need: Monday, Tuesday, ..., Sunday
  const weekOrder = [1, 2, 3, 4, 5, 6, 0]; // Monday to Sunday
  return weekOrder.map((dayIndex) => {
    const day = dayNames[dayIndex];
    return t(`common.daysShort.${day}`);
  });
};
