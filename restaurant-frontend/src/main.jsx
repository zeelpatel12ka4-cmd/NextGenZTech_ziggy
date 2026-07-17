import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { OwnerProvider } from "./context/OwnerContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <OwnerProvider>
      <App />
    </OwnerProvider>
  </StrictMode>
);
