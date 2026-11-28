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
import { MentorDockShowcase } from "./dev/MentorDockShowcase";

const pathname = window.location.pathname;
const RootView =
  import.meta.env.DEV && pathname === "/dev/kitchen-sink"
    ? KitchenSink
    : import.meta.env.DEV && pathname === "/dev/mentor-dock"
      ? MentorDockShowcase
      : App;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RootView />
  </React.StrictMode>,
);
