import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import ErrorBoundary from "@/components/ErrorBoundary";
import AuthProvider from "@/context/AuthProvider";
import { createAppQueryClient } from "@/helpers/queryClient";

const AppContainer = ({ children }) => {
  const [queryClient] = useState(createAppQueryClient);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default AppContainer;
