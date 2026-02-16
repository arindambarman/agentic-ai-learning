import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";

// Remove loading screen once React mounts
const loadingScreen = document.getElementById("loading-screen");
if (loadingScreen) loadingScreen.remove();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
