import { PlantGreeting, ChallengeProgress, AppState } from "@/types";

const STORAGE_KEY = "plantGreetingApp";

const defaultProgress: ChallengeProgress = {
  currentDay: 1,
  plantsGreeted: 0,
  totalPlants: 1, // One plant experience
  isCompleted: false,
  remindersEnabled: true,
  soundsEnabled: false,
  startDate: new Date(),
};

export class LocalStorage {
  static getAppState(): AppState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Convert date strings back to Date objects
        if (parsed.progress?.startDate) {
          parsed.progress.startDate = new Date(parsed.progress.startDate);
        }
        if (parsed.greetings) {
          parsed.greetings = parsed.greetings.map((greeting: any) => ({
            ...greeting,
            createdAt: new Date(greeting.createdAt),
          }));
        }
        return {
          progress: { ...defaultProgress, ...parsed.progress },
          greetings: parsed.greetings || [],
          currentGreeting: parsed.currentGreeting,
        };
      }
    } catch (error) {
      console.error("Error loading from localStorage:", error);
    }
    
    return {
      progress: defaultProgress,
      greetings: [],
    };
  }

  static saveAppState(state: AppState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  static addGreeting(greeting: PlantGreeting): void {
    const state = this.getAppState();
    state.greetings.push(greeting);
    
    // Update progress - keep current day as is, just track total greetings
    state.progress.plantsGreeted = state.greetings.length;
    state.progress.isCompleted = state.progress.currentDay >= 3;
    
    this.saveAppState(state);
  }

  static advanceToNextDay(): void {
    const state = this.getAppState();
    if (state.progress.currentDay < 3) {
      state.progress.currentDay += 1;
      state.progress.isCompleted = state.progress.currentDay >= 3;
      this.saveAppState(state);
    }
  }

  static setCurrentDay(day: number): void {
    const state = this.getAppState();
    if (day >= 1 && day <= 3) {
      state.progress.currentDay = day;
      state.progress.isCompleted = day >= 3;
      this.saveAppState(state);
    }
  }

  static updateProgress(updates: Partial<ChallengeProgress>): void {
    const state = this.getAppState();
    state.progress = { ...state.progress, ...updates };
    this.saveAppState(state);
  }

  static getDayProgress(day: number): { completed: number; total: number } {
    const state = this.getAppState();
    const dayGreetings = state.greetings.filter(g => g.day === day);
    return {
      completed: dayGreetings.length,
      total: 1, // At least one plant per day for 3-day format
    };
  }

  static getCurrentDayGreetings(): PlantGreeting[] {
    const state = this.getAppState();
    return state.greetings.filter(g => g.day === state.progress.currentDay);
  }

  static resetChallenge(): void {
    console.log('Resetting challenge - clearing all data');
    const freshState: AppState = {
      progress: { ...defaultProgress },
      greetings: [],
      currentGreeting: undefined
    };
    this.saveAppState(freshState);
  }
}
