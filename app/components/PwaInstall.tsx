"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaInstall() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setShowHelp(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) {
      setShowHelp(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setPromptEvent(null);
  }

  if (installed) return null;

  return (
    <>
      <button type="button" className="atlas-pwa-install" onClick={install}>
        <Download size={17}/><span>Install Atlas app</span>
      </button>
      {showHelp && <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#071126]/65 p-3 sm:items-center" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowHelp(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="atlas-install-title" className="atlas-pwa-help">
          <header><div><span>ATLAS ON YOUR PHONE</span><h2 id="atlas-install-title">Add Atlas to your home screen</h2></div><button type="button" onClick={() => setShowHelp(false)} aria-label="Close install instructions"><X size={19}/></button></header>
          <p>Install Atlas for an app-style experience. The steps depend on your browser:</p>
          <div className="atlas-pwa-instruction"><b>Android · Chrome</b><span>Open the browser menu (⋮), then choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span></div>
          <div className="atlas-pwa-instruction"><b>iPhone · Safari</b><span>Tap <Share size={14}/> Share, scroll down, then choose <strong>Add to Home Screen</strong>.</span></div>
          <p className="atlas-pwa-note">Atlas needs an internet connection to load your account and financial information. Your private account pages are not stored for offline access.</p>
          <button type="button" className="atlas-pwa-done" onClick={() => setShowHelp(false)}>Got it</button>
        </section>
      </div>}
    </>
  );
}
