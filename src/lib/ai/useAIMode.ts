"use client";

import { useCallback, useEffect, useState } from "react";
import { getAISettings, saveAISettings, hasApiKey } from "./settings";

export function useAIMode() {
  const [mode, setMode] = useState<"template" | "remote">("template");
  const [aiConsented, setAiConsented] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const refresh = useCallback(async () => {
    const s = await getAISettings();
    setAiConsented(Boolean(s.consentAccepted));
    setHasKey(Boolean(s.apiKey?.trim()));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const acceptConsent = async () => {
    await saveAISettings({
      consentAccepted: true,
      consentAt: new Date().toISOString(),
    });
    setAiConsented(true);
    setShowConsent(false);
    const keyOk = await hasApiKey();
    setHasKey(keyOk);
    if (!keyOk) {
      setShowSettings(true);
    } else {
      setMode("remote");
    }
  };

  const declineConsent = () => {
    setShowConsent(false);
    setMode("template");
  };

  const onSettingsSaved = async () => {
    await refresh();
    const keyOk = await hasApiKey();
    if (keyOk && aiConsented) setMode("remote");
  };

  return {
    mode,
    setMode,
    aiConsented,
    hasKey,
    showConsent,
    setShowConsent,
    showSettings,
    setShowSettings,
    acceptConsent,
    declineConsent,
    onSettingsSaved,
    refresh,
  };
}
