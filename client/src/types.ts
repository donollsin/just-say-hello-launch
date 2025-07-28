export interface PlantGreeting {
  id: string | number;
  userId?: number | null;
  day: number;
  plantNumber: number;
  plantName?: string | null;
  photoPath?: string | null;
  reflection?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  locationName?: string | null;
  isLocationShared?: boolean;
  isPublic?: boolean;
  createdAt: string;
}

export interface ChallengeProgress {
  id: number;
  currentDay: number;
  plantsGreeted: number;
  isCompleted: boolean;
  remindersEnabled: boolean;
  soundsEnabled: boolean;
  updatedAt: string;
}

export interface AppState {
  greetings: PlantGreeting[];
  progress: ChallengeProgress;
}

export interface Comment {
  id: number;
  greetingId: number;
  userId?: number | null;
  content: string;
  createdAt: string;
}