import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fredoka/hebrew-500.css";
import "@fontsource/fredoka/hebrew-600.css";
import "@fontsource/fredoka/hebrew-700.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/rubik/hebrew-400.css";
import "@fontsource/rubik/hebrew-500.css";
import "@fontsource/rubik/hebrew-600.css";
import "@fontsource/rubik/latin-500.css";
import "./styles/tokens.css";
import { App } from "./App";
import { KitchenSink } from "./dev/KitchenSink";

const isKitchenSink =
  import.meta.env.DEV && window.location.pathname === "/dev/kitchen-sink";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isKitchenSink ? <KitchenSink /> : <App />}
  </React.StrictMode>,
);
