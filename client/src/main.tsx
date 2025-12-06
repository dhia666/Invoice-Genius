import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

try {
  console.log("Mounting React app...");
  const root = document.getElementById("root");
  if (!root) throw new Error("Root element not found");
  createRoot(root).render(<App />);
  console.log("React app mounted successfully");
} catch (e) {
  console.error("Failed to mount React app:", e);
}
