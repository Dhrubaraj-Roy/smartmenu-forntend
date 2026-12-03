import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "@/App";
import AppContainer from "@/AppContainer";
import "@/themes/globalStyle.css";
import "@/themes/tokens.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppContainer>
      <App />
    </AppContainer>
  </StrictMode>
);
