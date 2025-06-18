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

  const addGreeting = (greeting: Omit<import("@/types").PlantGreeting, "id" | "createdAt">) => {
    const newGreeting: import("@/types").PlantGreeting = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      day: greeting.day,
      plantNumber: greeting.plantNumber,
      photoPath: greeting.photoPath,
      photoBlob: greeting.photoBlob,
      reflection: greeting.reflection,
    };

    updateState(prev => {
      const newState = { ...prev };
      newState.greetings = [...prev.greetings, newGreeting];
      
      // Update progress - track total greetings
      newState.progress.plantsGreeted = newState.greetings.length;
      
      // Check if current day is now complete and auto-advance
      const currentDayGreetings = newState.greetings.filter(g => g.day === newState.progress.currentDay);
      const hasCompletedCurrentDay = currentDayGreetings.some(g => g.photoPath && g.reflection);
      
      if (hasCompletedCurrentDay && newState.progress.currentDay < 3) {
        newState.progress.currentDay = newState.progress.currentDay + 1;
      }
      
      // Mark as completed if all 3 days have greetings
      const totalDaysCompleted = [1, 2, 3].filter(day => 
        newState.greetings.some(g => g.day === day && g.photoPath && g.reflection)
      ).length;
      
      if (totalDaysCompleted === 3) {
        newState.progress.isCompleted = true;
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
  };
}
