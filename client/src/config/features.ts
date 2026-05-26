/**
 * Feature flags for launch simplification.
 * Toggle features on/off without removing code. Re-enable by setting to true.
 * Settings may be simplified or changed as we prepare to launch.
 */
export const features = {
  plantExperience: true,
  challenge: true,
  dailyGreeting: true,
  gallery: true,
  worldMap: true,
  supportMission: false,
  settings: false,

  // Hidden for launch; code remains, not linked in nav or home
  community: true,
  earthsongCircles: false,
  plantCalendar: false,
  contactImport: false,
  /** When false: hide /groups nav, group share panel on daily greeting, and group layer / map filter UI. Backend + routes stay. Set true to restore. */
  groups: false,
  courses: false,
  creatorDashboard: false,
} as const;

export type FeatureKey = keyof typeof features;

export function isFeatureEnabled(key: FeatureKey): boolean {
  return features[key] === true;
}
