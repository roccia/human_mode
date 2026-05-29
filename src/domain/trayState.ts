export const TRAY_STATE_EVENT = "human-mode-tray-state";
export const TRAY_STATE_KEY = "human-mode-tray-state-v1";

export type TrayUiState = {
  guardEnabled: boolean;
  paused: boolean;
  quietActive: boolean;
  detectedCount: number;
  activeAiText: string;
  interventionText: string;
};

export const DEFAULT_TRAY_UI_STATE: TrayUiState = {
  guardEnabled: true,
  paused: false,
  quietActive: false,
  detectedCount: 0,
  activeAiText: "0m",
  interventionText: "Three strikes, then close",
};

export function readTrayUiState(): TrayUiState {
  try {
    const raw = window.localStorage.getItem(TRAY_STATE_KEY);
    if (!raw) return DEFAULT_TRAY_UI_STATE;
    return { ...DEFAULT_TRAY_UI_STATE, ...(JSON.parse(raw) as Partial<TrayUiState>) };
  } catch {
    return DEFAULT_TRAY_UI_STATE;
  }
}

export function writeTrayUiState(state: TrayUiState) {
  window.localStorage.setItem(TRAY_STATE_KEY, JSON.stringify(state));
}
