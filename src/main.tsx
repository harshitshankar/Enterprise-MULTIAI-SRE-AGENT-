// ============================================================
// main.tsx — The React Application Entry Point
// ============================================================
// This file is the "front door" of the app. When the browser
// loads the website, this is the FIRST JavaScript file that runs.
//
// Think of it like: "Open the door, load the CSS, then render App"
// ============================================================

// Import React's StrictMode helper.
// StrictMode is like a "safety checker" that runs extra checks
// during development to help catch mistakes early.
import { StrictMode } from "react";

// Import createRoot from react-dom/client.
// This is React's tool for attaching our app to the HTML page.
// "DOM" = Document Object Model = the browser's representation of the webpage.
import { createRoot } from "react-dom/client";

// Import our global CSS file.
// This loads Tailwind CSS and all our custom colors/styles.
import "./index.css";

// Import the main App component.
// App.tsx is the "boss component" that contains all tabs and layout.
import App from "./App";

// ============================================================
// Find the root HTML element and render the app
// ============================================================
// In index.html, there is a <div id="root"></div>.
// This code finds that empty div and "paints" our React app inside it.
//
// createRoot(...) creates a React root.
// .render(...) tells React what to display.
// ============================================================

createRoot(document.getElementById("root")!).render(
  // StrictMode wraps App to enable development-time checks.
  <StrictMode>
    {/* App is our entire application UI */}
    <App />
  </StrictMode>
);
