import React from "react";
import ReactDOM from "react-dom/client";
import { getCurrentWindow } from "@tauri-apps/api/window";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-500.css";
import "@fontsource/montserrat/latin-600.css";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-800.css";
import { applyTheme, readTheme } from "./domain/theme";
import HumanModeApp from "./HumanModeApp";
import TrayPopover from "./TrayPopover";

applyTheme(readTheme());

const currentWindowLabel = hasDesktopRuntime() ? getCurrentWindow().label : "main";
const RootApp = currentWindowLabel === "tray" ? TrayPopover : HumanModeApp;

document.body.classList.toggle("hm-tray-window-body", currentWindowLabel === "tray");

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <RootApp />
  </React.StrictMode>,
);

function hasDesktopRuntime() {
  return typeof window !== "undefined" && ("__TAURI_INTERNALS__" in window || "__TAURI__" in window);
}
