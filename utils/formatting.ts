// Unit conversion
export const mlToOz = (ml: number): number => {
  return Math.round(ml * 0.033814);
};

export const ozToMl = (oz: number): number => {
  return Math.round(oz * 29.5735);
};

// Date formatting
export const formatDate = (date: Date): string => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const day = days[date.getDay()];
  const month = months[date.getMonth()];
  const dayNum = date.getDate();
  
  return `${day}, ${month} ${dayNum}`;
};

export const formatDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseDateKey = (key: string): Date => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const formatTime = (time: string): string => {
  // time is in format "HH:mm"
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
};

export const getTodayKey = (): string => {
  return formatDateKey(new Date());
};

export const getDaysAgo = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

// Number formatting
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

// Get day name from date
export const getDayName = (date: Date): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
};

export const getShortDayName = (date: Date): string => {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  return days[date.getDay()];
};

// Get week start (Monday)
export const getWeekStart = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  return new Date(d.setDate(diff));
};

// Get all dates in a week
export const getWeekDates = (date: Date): Date[] => {
  const weekStart = getWeekStart(date);
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    dates.push(d);
  }
  return dates;
};

// Get month start (first day of the month)
export const getMonthStart = (date: Date): Date => {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Get month end (last day of the month)
export const getMonthEnd = (date: Date): Date => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + 1);
  d.setDate(0);
  d.setHours(23, 59, 59, 999);
  return d;
};

// Get all dates in a month
export const getMonthDates = (date: Date): Date[] => {
  const monthStart = getMonthStart(date);
  const monthEnd = getMonthEnd(date);
  const dates: Date[] = [];
  const current = new Date(monthStart);
  
  while (current <= monthEnd) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
};

// Format month name
export const formatMonthName = (date: Date): string => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[date.getMonth()];
};

// Get calendar grid for a month (includes days from previous/next month to fill the grid)
export const getMonthCalendarGrid = (date: Date): (Date | null)[][] => {
  const monthStart = getMonthStart(date);
  const monthEnd = getMonthEnd(date);
  const firstDayOfWeek = monthStart.getDay();
  const daysInMonth = monthEnd.getDate();
  
  // Adjust Sunday to be 6 instead of 0 for Monday-first week
  const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  
  const grid: (Date | null)[][] = [];
  let currentWeek: (Date | null)[] = [];
  
  // Add empty cells for days before month starts
  for (let i = 0; i < adjustedFirstDay; i++) {
    currentWeek.push(null);
  }
  
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const currentDate = new Date(monthStart);
    currentDate.setDate(day);
    currentWeek.push(currentDate);
    
    // Start new week when we reach 7 days
    if (currentWeek.length === 7) {
      grid.push(currentWeek);
      currentWeek = [];
    }
  }
  
  // Fill remaining days of last week with null
  while (currentWeek.length < 7 && currentWeek.length > 0) {
    currentWeek.push(null);
  }
  
  if (currentWeek.length > 0) {
    grid.push(currentWeek);
  }
  
  return grid;
};

