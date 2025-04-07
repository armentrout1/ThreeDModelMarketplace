import { createRoot } from "react-dom/client";
// Import polyfill for web3 libraries
import "./lib/web3-polyfill";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
