import { StorageKeys } from './keys';
import { readJSON, writeJSON } from './storage';

export function isOnboardingDone(): Promise<boolean> {
  return readJSON<boolean>(StorageKeys.onboardingDone, false);
}

export function markOnboardingDone(): Promise<void> {
  return writeJSON(StorageKeys.onboardingDone, true);
}

export function resetOnboarding(): Promise<void> {
  return writeJSON(StorageKeys.onboardingDone, false);
}
