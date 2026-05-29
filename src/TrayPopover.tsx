import { useEffect, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { ArrowSquareOut, Pause, Power } from "@phosphor-icons/react";
import { applyTheme, readTheme, THEME_EVENT, type ThemeMode } from "./domain/theme";
import { DEFAULT_TRAY_UI_STATE, readTrayUiState, TRAY_STATE_EVENT, type TrayUiState } from "./domain/trayState";
import { openMainWindow, pauseGuardFromTray, quitApp } from "./tauri/trayClient";
import humanModeMark from "./assets/human-mode-mark.png";
import "./HumanMode.css";

type PendingAction = "pause" | "open" | "quit" | null;

export default function TrayPopover() {
  const [state, setState] = useState<TrayUiState>(readTrayUiState);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  useEffect(() => {
    applyTheme(readTheme());
    setState(readTrayUiState());

    let cleanupTrayState: (() => void) | undefined;
    let cleanupTheme: (() => void) | undefined;
    listen<TrayUiState>(TRAY_STATE_EVENT, (event) => {
      setState({ ...DEFAULT_TRAY_UI_STATE, ...event.payload });
    }).then((unlisten) => {
      cleanupTrayState = unlisten;
    });

    listen<ThemeMode>(THEME_EVENT, (event) => {
      applyTheme(event.payload);
    }).then((unlisten) => {
      cleanupTheme = unlisten;
    });

    return () => {
      cleanupTrayState?.();
      cleanupTheme?.();
    };
  }, []);

  async function runAction(action: PendingAction, callback: () => Promise<void>) {
    setPendingAction(action);
    try {
      await callback();
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <main className="hm-tray-popover">
      <header className="hm-tray-header">
        <img className="hm-tray-logo" src={humanModeMark} alt="" aria-hidden="true" />
        <div>
          <strong>Human Mode</strong>
          <span>{trayModeText(state)}</span>
        </div>
      </header>

      <section className="hm-tray-status">
        <span className={state.quietActive ? "hm-tray-dot hm-tray-dot-on" : "hm-tray-dot"} />
        <div>
          <h1>{trayHeadline(state)}</h1>
          <p>{detectedText(state.detectedCount)}</p>
        </div>
      </section>

      <button
        className="hm-tray-primary"
        disabled={!state.guardEnabled || state.paused || pendingAction !== null}
        type="button"
        onClick={() => runAction("pause", pauseGuardFromTray)}
      >
        <Pause size={15} weight="bold" />
        {state.paused ? "Paused" : "Pause 15 min"}
      </button>

      <div className="hm-tray-actions">
        <button disabled={pendingAction !== null} type="button" onClick={() => runAction("open", openMainWindow)}>
          <ArrowSquareOut size={14} weight="bold" />
          Open app
        </button>
        <button disabled={pendingAction !== null} type="button" onClick={() => runAction("quit", quitApp)}>
          <Power size={14} weight="bold" />
          Quit
        </button>
      </div>

      <footer className="hm-tray-footer">
        <span>{state.interventionText}</span>
        <span>Today {state.activeAiText}</span>
      </footer>
    </main>
  );
}

function trayModeText(state: TrayUiState) {
  if (!state.guardEnabled) return "Off";
  if (state.paused) return "Paused";
  return "On";
}

function trayHeadline(state: TrayUiState) {
  if (!state.guardEnabled) return "Human Mode is off";
  if (state.paused) return "Paused";
  if (state.quietActive) return "No-AI hours active";
  return "Watching";
}

function detectedText(count: number) {
  if (count <= 0) return "No AI shortcuts spotted.";
  if (count === 1) return "1 AI shortcut spotted.";
  return `${count} AI shortcuts spotted.`;
}
