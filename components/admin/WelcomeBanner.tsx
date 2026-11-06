import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';

interface WelcomeBannerProps {
  className?: string;
}

const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const currentDate = format(new Date(), 'EEEE, MMMM do, yyyy');
  
  return (
    <div className={`bg-white p-6 rounded-lg shadow-md mb-6 ${className}`}>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            Welcome back, {user?.name || 'Admin'}
          </h2>
          <p className="mt-1 text-gray-600">
            Here&apos;s what&apos;s happening with your lab today.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
            {currentDate}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner; 