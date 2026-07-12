import React from 'react';

interface Props {
  children: React.ReactNode;
}

// Simple wrapper that currently renders children only.
// Providers can be added later if needed.
export default function ClientProvidersWrapper({ children }: Props) {
  return <>{children}</>;
}
