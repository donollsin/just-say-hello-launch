import { PlantGreeting, ChallengeProgress, AppState } from "@/types";

const STORAGE_KEY = "plantGreetingApp";

const defaultProgress: ChallengeProgress = {
  currentDay: 1,
  plantsGreeted: 0,
  totalPlants: 25,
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

  // This method is no longer used - using hook-based storage instead

  static updateProgress(updates: Partial<ChallengeProgress>): void {
    const state = this.getAppState();
    state.progress = { ...state.progress, ...updates };
    this.saveAppState(state);
  }

  static resetChallenge(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  static getDayProgress(day: number): { completed: number; total: number } {
    const state = this.getAppState();
    const dayGreetings = state.greetings.filter(g => g.day === day);
    return {
      completed: dayGreetings.length,
      total: 5,
    };
  }

  static getCurrentDayGreetings(): PlantGreeting[] {
    const state = this.getAppState();
    return state.greetings.filter(g => g.day === state.progress.currentDay);
  }
}
