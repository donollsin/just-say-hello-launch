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
    console.log('addGreeting called with:', greeting);
    
    const newGreeting: import("@/types").PlantGreeting = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      day: greeting.day,
      plantNumber: greeting.plantNumber,
      photoPath: greeting.photoPath,
      photoBlob: greeting.photoBlob,
      reflection: greeting.reflection, // Explicitly include reflection
    };

    console.log('newGreeting created:', newGreeting);

    updateState(prev => {
      const newState = { ...prev };
      newState.greetings = [...prev.greetings, newGreeting]; // Use spread to ensure immutability
      
      // Update progress - keep current day as is, just track total greetings
      newState.progress.plantsGreeted = newState.greetings.length;
      newState.progress.isCompleted = newState.progress.currentDay >= 3;
      
      console.log('Updated state greetings:', newState.greetings);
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

  return {
    state,
    updateState,
    addGreeting,
    updateProgress,
    resetChallenge,
    advanceToNextDay,
    setCurrentDay,
  };
}
