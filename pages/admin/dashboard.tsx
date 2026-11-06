import React from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import Head from 'next/head';
import withAdminAuth from '@/components/auth/withAdminAuth';
import { FiFileText, FiFolder, FiUsers, FiBookOpen } from 'react-icons/fi';
import WelcomeBanner from '@/components/admin/WelcomeBanner';

const AdminDashboard: React.FC = () => {
  return (
    <>
      <Head>
        <title>Admin Dashboard</title>
      </Head>
      <AdminLayout>
        <div>
          <WelcomeBanner />
          <h1 className="text-2xl font-semibold mb-6">Dashboard Overview</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* News Stats Card */}
            <div className="bg-white p-6 rounded-lg shadow-md transition-all hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">News</h2>
                  <p className="text-3xl font-bold mt-2">0</p>
                  <p className="text-sm text-gray-500 mt-2">Total news articles</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <FiFileText className="text-blue-600 text-xl" />
                </div>
              </div>
            </div>
            
            {/* Categories Stats Card */}
            <div className="bg-white p-6 rounded-lg shadow-md transition-all hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">Categories</h2>
                  <p className="text-3xl font-bold mt-2">0</p>
                  <p className="text-sm text-gray-500 mt-2">Total categories</p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <FiFolder className="text-yellow-600 text-xl" />
                </div>
              </div>
            </div>
            
            {/* Members Stats Card */}
            <div className="bg-white p-6 rounded-lg shadow-md transition-all hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">Members</h2>
                  <p className="text-3xl font-bold mt-2">0</p>
                  <p className="text-sm text-gray-500 mt-2">Total members</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <FiUsers className="text-green-600 text-xl" />
                </div>
              </div>
            </div>
            
            {/* Publications Stats Card */}
            <div className="bg-white p-6 rounded-lg shadow-md transition-all hover:shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">Publications</h2>
                  <p className="text-3xl font-bold mt-2">0</p>
                  <p className="text-sm text-gray-500 mt-2">Total publications</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <FiBookOpen className="text-purple-600 text-xl" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
              <div className="border-b pb-4 mb-4 last:border-b-0 last:pb-0 last:mb-0">
                <p className="text-gray-500">No recent activity.</p>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <a href="/admin/news/create" className="block w-full py-2 px-4 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-center">
                  Create New Article
                </a>
                <a href="/admin/members/create" className="block w-full py-2 px-4 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-center">
                  Add New Member
                </a>
                <a href="/admin/publications/create" className="block w-full py-2 px-4 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-center">
                  Add New Publication
                </a>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    </>
  );
};

export default withAdminAuth(AdminDashboard); 