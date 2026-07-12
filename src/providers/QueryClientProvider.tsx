import React, { PropsWithChildren } from 'react';
import { QueryClient, QueryClientProvider as TanStackProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 2,
    },
  },
});

export const QueryClientProvider = ({ children }: PropsWithChildren<{}>) => (
  <TanStackProvider client={queryClient}>{children}</TanStackProvider>
);
