import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// In development, unregister any service worker so it doesn't serve stale cache and break module loading
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  });
}

createRoot(document.getElementById("root")!).render(<App />);
