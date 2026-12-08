import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "@/App";
import AppContainer from "@/AppContainer";
import { APP_VERSION } from "@/helpers/version";
import "@/themes/globalStyle.css";
import "@/themes/tokens.css";

document.documentElement.dataset.appVersion = APP_VERSION;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppContainer>
      <App />
    </AppContainer>
  </StrictMode>
);
