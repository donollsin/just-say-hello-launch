import { useState, useEffect } from "react";
import { AppState } from "@/types";
import { LocalStorage } from "@/lib/storage";

export function useLocalStorage() {
  const [state, setState] = useState<AppState>(() => LocalStorage.getAppState());

  const updateState = (newState: AppState | ((prev: AppState) => AppState)) => {
    setState(prevState => {
      const updatedState = typeof newState === "function" ? newState(prevState) : newState;
      LocalStorage.saveAppState(updatedState);
      return updatedState;
    });
  };

  // Sync state with localStorage on mount and when localStorage changes
  const syncState = () => {
    const freshState = LocalStorage.getAppState();
    setState(freshState);
  };

  // Auto-sync state on component mount
  useEffect(() => {
    syncState();
  }, []);

  const addGreeting = (greeting: Omit<import("@/types").PlantGreeting, "id" | "createdAt">) => {
    const newGreeting: import("@/types").PlantGreeting = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      day: greeting.day,
      plantNumber: greeting.plantNumber,
      plantName: greeting.plantName,
      reflection: greeting.reflection,
      locationName: greeting.locationName,
      isPublic: greeting.isPublic,
    };

    updateState(prev => {
      const newState = { ...prev };
      newState.greetings = [...prev.greetings, newGreeting];
      
      // Update progress - track total greetings
      newState.progress.plantsGreeted = newState.greetings.length;
      
      // Check if this completes the current day and auto-advance if needed
      const currentDayGreetings = newState.greetings.filter(g => g.day === prev.progress.currentDay);
      const dayIsComplete = currentDayGreetings.some(g => g.reflection && g.plantName);
      
      if (dayIsComplete && prev.progress.currentDay < 3) {
        // Don't auto-advance yet - let user manually trigger it
        // This maintains the current flow but ensures state is ready
      }
      
      return newState;
    });
  };

  const advanceToNextDay = () => {
    updateState(prev => {
      if (prev.progress.currentDay < 3) {
        return {
          ...prev,
          progress: {
            ...prev.progress,
            currentDay: prev.progress.currentDay + 1,
            isCompleted: prev.progress.currentDay + 1 >= 3,
          }
        };
      }
      return prev;
    });
  };

  const setCurrentDay = (day: number) => {
    if (day >= 1 && day <= 3) {
      updateState(prev => ({
        ...prev,
        progress: {
          ...prev.progress,
          currentDay: day,
          isCompleted: day >= 3,
        }
      }));
    }
  };

  const updateProgress = (updates: Partial<import("@/types").ChallengeProgress>) => {
    updateState(prev => ({
      ...prev,
      progress: { ...prev.progress, ...updates },
    }));
  };

  const resetChallenge = () => {
    LocalStorage.resetChallenge();
    setState(LocalStorage.getAppState());
  };

  const refreshState = () => {
    setState(LocalStorage.getAppState());
  };

  return {
    state,
    updateState,
    addGreeting,
    updateProgress,
    resetChallenge,
    advanceToNextDay,
    setCurrentDay,
    refreshState,
    syncState,
  };
}
