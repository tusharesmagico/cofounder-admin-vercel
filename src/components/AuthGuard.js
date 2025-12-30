'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import { isAuthenticated } from '@/services/authService';

// Routes that don't require authentication
// Routes that don't require authentication
const publicRoutes = ['/login', '/forgot-password', '/reset-password'];

export default function AuthGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated();
      const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(route + '/'));

      if (!authenticated && !isPublicRoute) {
        // Not authenticated and trying to access protected route
        router.replace('/login');
        return;
      }

      if (authenticated && (pathname === '/' || pathname === '/login' || pathname === '/forgot-password')) {
        // Already authenticated, redirect to dashboard
        router.replace('/dashboard');
        return;
      }

      setIsAuthed(authenticated);
      setIsLoading(false);
    };

    checkAuth();
  }, [pathname, router]);

  // Show loading spinner while checking auth
  if (isLoading && !publicRoutes.some(route => pathname === route)) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return <>{children}</>;
}
