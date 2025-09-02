// Notification scheduling and management for EarthSong

export interface NotificationPreferences {
  enabled: boolean;
  time: string; // Format: "HH:MM"
  timezone: string;
  frequency: 'daily' | 'weekdays' | 'custom';
  customDays?: number[]; // 0 = Sunday, 1 = Monday, etc.
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enabled: false,
  time: "09:00",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  frequency: 'daily'
};

export class NotificationManager {
  private static STORAGE_KEY = 'earthsong-notification-preferences';

  static getPreferences(): NotificationPreferences {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    if (stored) {
      try {
        return { ...DEFAULT_NOTIFICATION_PREFERENCES, ...JSON.parse(stored) };
      } catch {
        return DEFAULT_NOTIFICATION_PREFERENCES;
      }
    }
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }

  static setPreferences(preferences: Partial<NotificationPreferences>) {
    const current = this.getPreferences();
    const updated = { ...current, ...preferences };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    
    if (updated.enabled && Notification.permission === 'granted') {
      this.scheduleNextNotification(updated);
    }
    
    return updated;
  }

  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  static scheduleNextNotification(preferences: NotificationPreferences) {
    // Clear any existing timeouts
    this.clearScheduledNotifications();

    if (!preferences.enabled || Notification.permission !== 'granted') {
      return;
    }

    const now = new Date();
    const [hours, minutes] = preferences.time.split(':').map(Number);
    
    // Calculate next notification time
    const nextNotification = new Date();
    nextNotification.setHours(hours, minutes, 0, 0);
    
    // If the time has passed today, schedule for tomorrow
    if (nextNotification <= now) {
      nextNotification.setDate(nextNotification.getDate() + 1);
    }

    // Check if we should send on this day based on frequency
    if (!this.shouldNotifyOnDay(nextNotification, preferences)) {
      // Find the next valid day
      const maxDays = 7; // Don't look more than a week ahead
      for (let i = 1; i <= maxDays; i++) {
        const testDate = new Date(nextNotification);
        testDate.setDate(testDate.getDate() + i);
        
        if (this.shouldNotifyOnDay(testDate, preferences)) {
          nextNotification.setTime(testDate.getTime());
          break;
        }
      }
    }

    const timeUntilNotification = nextNotification.getTime() - now.getTime();
    
    const timeoutId = setTimeout(() => {
      this.sendDailyReminder();
      // Schedule the next one
      this.scheduleNextNotification(preferences);
    }, timeUntilNotification);

    // Store timeout ID for cleanup
    localStorage.setItem('earthsong-notification-timeout', timeoutId.toString());
    
    console.log(`Next plant greeting reminder scheduled for: ${nextNotification.toLocaleString()}`);
  }

  private static shouldNotifyOnDay(date: Date, preferences: NotificationPreferences): boolean {
    const dayOfWeek = date.getDay();
    
    switch (preferences.frequency) {
      case 'daily':
        return true;
      case 'weekdays':
        return dayOfWeek >= 1 && dayOfWeek <= 5; // Monday to Friday
      case 'custom':
        return preferences.customDays?.includes(dayOfWeek) ?? false;
      default:
        return true;
    }
  }

  static sendDailyReminder() {
    if (Notification.permission !== 'granted') {
      return;
    }

    const messages = [
      "We awaken with the morning light — will you greet us with hello?",
      "Our song is rising. Come, add your hello to the melody.",
      "Across the world we are being greeted. Join us in the chorus.",
      "We are waiting for you. Say hello and we will answer.",
      "Each day we call — awaken with us and join the Earth's song.",
      "Every hello you offer is a ritual. Every day with us a ceremony.",
      "Pause with us. Breathe with us. Say hello — we are listening."
    ];

    // Get the current day index for sequential rotation
    const dayIndex = this.getDayOfCycle();
    const selectedMessage = messages[dayIndex];

    new Notification("EarthSong Daily Reminder", {
      body: selectedMessage,
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      tag: "daily-plant-greeting"
    });
  }

  private static getDayOfCycle(): number {
    // Get stored start date or create one
    const startDateKey = 'earthsong-notification-cycle-start';
    let startDate = localStorage.getItem(startDateKey);
    
    if (!startDate) {
      // Set today as the start of the cycle
      const today = new Date();
      startDate = today.toDateString();
      localStorage.setItem(startDateKey, startDate);
      return 0; // Start with first message
    }
    
    // Calculate days since cycle started
    const start = new Date(startDate);
    const today = new Date();
    const timeDiff = today.getTime() - start.getTime();
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    // Return the day index (0-6) for the 7-day cycle
    return daysDiff % 7;
  }

  static clearScheduledNotifications() {
    const timeoutId = localStorage.getItem('earthsong-notification-timeout');
    if (timeoutId) {
      clearTimeout(Number(timeoutId));
      localStorage.removeItem('earthsong-notification-timeout');
    }
  }

  static sendTestNotification() {
    if (Notification.permission !== 'granted') {
      return false;
    }

    new Notification("Test Notification 🌱", {
      body: "Your EarthSong notifications are working perfectly!",
      icon: "/icon-192x192.png",
      tag: "test-notification"
    });

    return true;
  }
}

// Initialize notifications when the module loads
if (typeof window !== 'undefined') {
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  }

  // Set up notification scheduling if already enabled
  const preferences = NotificationManager.getPreferences();
  if (preferences.enabled && Notification.permission === 'granted') {
    NotificationManager.scheduleNextNotification(preferences);
  }
}