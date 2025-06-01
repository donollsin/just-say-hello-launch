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
    console.log("Hook addGreeting called with:", greeting);
    
    const newGreeting: import("@/types").PlantGreeting = {
      ...greeting,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };

    console.log("Created new greeting in hook:", newGreeting);

    updateState(prev => {
      const newState = { ...prev };
      newState.greetings.push(newGreeting);
      
      console.log("Updated greetings array:", newState.greetings);
      
      // Update progress
      newState.progress.plantsGreeted = newState.greetings.length;
      
      // Check if current day is complete (5 plants) and advance to next day
      const currentDayGreetings = newState.greetings.filter(g => g.day === newState.progress.currentDay);
      if (currentDayGreetings.length >= 5 && newState.progress.currentDay < 5) {
        newState.progress.currentDay += 1;
      }
      
      newState.progress.isCompleted = newState.progress.plantsGreeted >= newState.progress.totalPlants;
      
      console.log("Final state after adding greeting:", newState);
      
      return newState;
    });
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
  };
}
