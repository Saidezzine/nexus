import { createContext, useContext, useState } from "react";

const SessionContext = createContext(null);

// Privacy by default: only what the current journey needs, nothing persisted.
const defaultSettings = {
  personalization: true,
  voiceGuidance: false,
  walkingSpeed: 1, // 1 normal, 0.75 slower
  stepFree: false,
  temporarySession: true,
};

export function SessionProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const clear = () => setSettings(defaultSettings);
  return <SessionContext.Provider value={{ settings, update, clear }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
