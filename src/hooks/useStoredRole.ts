"use client";

import { useSyncExternalStore } from "react";

const getRole = (): string => {
  try {
    return (JSON.parse(localStorage.getItem("user") || "{}") as { role?: string }).role || "";
  } catch {
    return "";
  }
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

export const useStoredRole = () =>
  useSyncExternalStore(subscribe, getRole, () => "");
