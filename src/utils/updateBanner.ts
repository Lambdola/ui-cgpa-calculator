/**
 * Versioned one-time update announcement. The banner is shown until the
 * user dismisses it; the dismissal is persisted in localStorage under
 * UPDATE_BANNER_ID, so bumping the id for a future update shows the
 * banner exactly once more.
 */
export const UPDATE_BANNER_ID = "export-import-read-aloud-v1";
const DISMISSED_KEY = "UI_CGPA_UPDATE_BANNER_DISMISSED";

export function hasSeenUpdateBanner(): boolean {
  try {
    return localStorage.getItem(DISMISSED_KEY) === UPDATE_BANNER_ID;
  } catch {
    return false;
  }
}

export function markUpdateBannerSeen(): void {
  try {
    localStorage.setItem(DISMISSED_KEY, UPDATE_BANNER_ID);
  } catch {
    // Storage unavailable (e.g. private mode): banner still hides for
    // this session via component state.
  }
}
