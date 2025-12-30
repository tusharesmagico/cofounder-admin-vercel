'use client';

import { ThemeProvider } from '@/theme';
import { AuthGuard } from '@/components';

export default function ClientLayout({ children }) {
  return (
    <ThemeProvider>
      <AuthGuard>
        {children}
      </AuthGuard>
    </ThemeProvider>
  );
}
