import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { FiHome, FiFileText, FiUsers, FiBookOpen, FiLogOut, FiMenu, FiSearch, FiBell, FiSettings, FiPackage } from 'react-icons/fi';
import { useState } from 'react';
import ThemeSwitch from '@/components/ThemeSwitch';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, loading, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    // Only redirect if the router is ready and we're not already on the login page
    // This prevents redirect loops
    if (!loading && (!user || !isAdmin) && router.isReady && router.pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, loading, isAdmin, router, router.isReady, router.pathname]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null; // Redirect is handled by the useEffect
  }

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b bg-card shadow-sm z-20">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleSidebar} 
              className="p-2 rounded-md hover:bg-muted transition-colors lg:hidden"
              aria-label="Toggle sidebar"
            >
              <FiMenu size={20} />
            </button>
            <h1 className="text-xl font-bold">Lab Admin</h1>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className={`${searchOpen ? 'w-64' : 'w-10'} transition-all duration-300 relative`}>
              <button 
                onClick={() => setSearchOpen(!searchOpen)} 
                className={`p-2 rounded-full hover:bg-muted absolute right-0 top-0 ${searchOpen ? 'text-muted-foreground' : ''}`}
                aria-label="Search"
              >
                <FiSearch size={18} />
              </button>
              {searchOpen && (
                <input 
                  type="text" 
                  placeholder="Search..."
                  className="w-full pl-3 pr-10 py-1.5 text-sm rounded-full border focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              )}
            </div>
            
            {/* Theme Switch */}
            <div className="mx-2">
              <ThemeSwitch />
            </div>
            
            {/* Notifications */}
            <button className="p-2 rounded-full hover:bg-muted relative" aria-label="Notifications">
              <FiBell size={18} />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
            
            {/* Profile */}
            <div className="flex items-center gap-3 ml-2">
              <div className="hidden md:block text-right">
                <div className="font-medium">{user.name}</div>
                <div className="text-xs text-muted-foreground">Administrator</div>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium">
                {user.name?.charAt(0).toUpperCase() || 'A'}
              </div>
            </div>
            
            {/* Logout */}
            <button
              onClick={logout}
              className="flex items-center ml-3 p-2 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors"
              aria-label="Logout"
            >
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside 
          className={`bg-card border-r shadow-sm w-64 flex-shrink-0 transition-all duration-300 transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static h-full z-10`}
        >
          <nav className="p-4 h-full overflow-y-auto">
            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 px-3">Main</p>
              <ul className="space-y-1">
                <li>
                  <Link 
                    href="/admin/dashboard" 
                    className={`flex items-center p-3 rounded-md transition-colors ${
                      router.pathname === '/admin/dashboard' 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <FiHome className="mr-3 h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 px-3">Content</p>
              <ul className="space-y-1">
                <li>
                  <Link 
                    href="/admin/news" 
                    className={`flex items-center p-3 rounded-md transition-colors ${
                      router.pathname.startsWith('/admin/news') && router.pathname !== '/admin/news-categories'
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <FiFileText className="mr-3 h-4 w-4" />
                    <span>News</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/admin/products" 
                    className={`flex items-center p-3 rounded-md transition-colors ${
                      router.pathname.startsWith('/admin/products')
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <FiPackage className="mr-3 h-4 w-4" />
                    <span>Products</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 px-3">People</p>
              <ul className="space-y-1">
                <li>
                  <Link 
                    href="/admin/members" 
                    className={`flex items-center p-3 rounded-md transition-colors ${
                      router.pathname.startsWith('/admin/members') 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <FiUsers className="mr-3 h-4 w-4" />
                    <span>Members</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div className="mb-6">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 px-3">Publications</p>
              <ul className="space-y-1">
                <li>
                  <Link 
                    href="/admin/publications" 
                    className={`flex items-center p-3 rounded-md transition-colors ${
                      router.pathname.startsWith('/admin/publications') 
                        ? 'bg-primary/10 text-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    <FiBookOpen className="mr-3 h-4 w-4" />
                    <span>Publications</span>
                  </Link>
                </li>
              </ul>
            </div>
            
            {/* Settings */}
            <div className="mt-auto pt-6">
              <Link 
                href="/admin/settings" 
                className={`flex items-center p-3 rounded-md transition-colors ${
                  router.pathname.startsWith('/admin/settings') 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'hover:bg-muted'
                }`}
              >
                <FiSettings className="mr-3 h-4 w-4" />
                <span>Settings</span>
              </Link>
            </div>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto bg-background p-6">
          {/* Overlay that closes sidebar on mobile when clicked */}
          {sidebarOpen && (
            <div 
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-0"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          {/* Page content */}
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout; 