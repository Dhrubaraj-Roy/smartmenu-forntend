import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import BackendWakeupLoader from "@/components/BackendWakeupLoader";
import ErrorBoundary from "@/components/ErrorBoundary";
import AuthProvider from "@/context/AuthProvider";
import ThemeProvider from "@/context/ThemeProvider";
import { createAppQueryClient } from "@/helpers/queryClient";

const AppContainer = ({ children }) => {
  const [queryClient] = useState(createAppQueryClient);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <BackendWakeupLoader />
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default AppContainer;
