import { invoke } from "@tauri-apps/api/core";
import { isPermissionGranted, requestPermission } from "@tauri-apps/plugin-notification";

export type SystemNotificationStatus = NotificationPermission | "unsupported";

type SystemNotificationOptions = {
  title: string;
  body?: string;
  sound?: string;
  silent?: boolean;
};

export function readNotificationStatus(): SystemNotificationStatus {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return window.Notification.permission;
}

export async function checkNotificationStatus(): Promise<SystemNotificationStatus> {
  if (readNotificationStatus() === "unsupported") return "unsupported";

  if (await isPermissionGranted()) {
    return "granted";
  }

  return readNotificationStatus();
}

export async function requestNotificationStatus(): Promise<SystemNotificationStatus> {
  const current = await checkNotificationStatus();
  if (current === "granted" || current === "denied" || current === "unsupported") return current;

  return requestPermission();
}

export async function sendSystemNotification(options: SystemNotificationOptions) {
  await invoke("plugin:notification|notify", { options });
}
