export interface PlantGreeting {
  id: string;
  day: number;
  plantNumber: number;
  photoPath?: string;
  photoBlob?: Blob;
  reflection?: string;
  createdAt: Date;
}

export interface ChallengeProgress {
  currentDay: number;
  plantsGreeted: number;
  totalPlants: number;
  isCompleted: boolean;
  remindersEnabled: boolean;
  soundsEnabled: boolean;
  startDate?: Date;
}

export interface DayProgress {
  day: number;
  plantsCompleted: number;
  totalPlants: number;
  isCompleted: boolean;
}

export interface AppState {
  progress: ChallengeProgress;
  greetings: PlantGreeting[];
  currentGreeting?: Partial<PlantGreeting>;
}
