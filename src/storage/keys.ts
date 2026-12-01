// All AsyncStorage keys in one place, versioned so we can change shapes later.
export const StorageKeys = {
  settings: 'scamshield:settings:v1',
  trustedPerson: 'scamshield:trusted-person:v1',
  onboardingDone: 'scamshield:onboarding-done:v1',
  lessonProgress: 'scamshield:lesson-progress:v1',
  practiceStats: 'scamshield:practice-stats:v1',
  checkHistory: 'scamshield:check-history:v1',
  feedback: 'scamshield:feedback:v1',
} as const;
