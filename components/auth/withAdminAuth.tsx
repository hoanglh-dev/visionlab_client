import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { NextPage } from 'next';

// Higher Order Component to protect admin routes
const withAdminAuth = <P extends object>(Component: NextPage<P>): NextPage<P> => {
  const WithAdminAuth: NextPage<P> = (props) => {
    const { user, loading, isAdmin } = useAuth();
    const router = useRouter();
    const [redirecting, setRedirecting] = useState(false);
    
    useEffect(() => {
      if (!loading && (!user || !isAdmin) && !redirecting && router.isReady) {
        // If not logged in or not admin, redirect to login
        // Only redirect if not already redirecting to prevent infinite loops
        setRedirecting(true);
        router.replace('/admin/login');
      }
    }, [user, loading, isAdmin, router, redirecting, router.isReady]);
    
    // Show loading state while checking auth
    if (loading || redirecting) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      );
    }
    
    // If user is authenticated and is admin, render the protected component
    if (user && isAdmin) {
      return <Component {...props} />;
    }
    
    // Return null while redirecting
    return null;
  };
  
  return WithAdminAuth;
};

export default withAdminAuth; 