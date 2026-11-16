import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeDropdown } from '@/components/ui/theme-dropdown';
import MobileSheet from './MobileSheet';
import NavLink from './NavLink';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

export default function Navbar() {
  const router = useRouter();
  const [isMembersPage, setIsMembersPage] = useState(false);
  const [isPublicationsPage, setIsPublicationsPage] = useState(false);

  useEffect(() => {
    setIsMembersPage(router.pathname.startsWith('/member'));
    setIsPublicationsPage(router.pathname.startsWith('/publication'));
  }, [router.pathname]);

  const handleSearchClick = () => {
    router.push('/search');
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b bg-card">
      <div className="container mx-auto flex h-16 items-center px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center md:mr-6">
          <Image
            src="/logo.png"
            alt="CVAR Logo"
            width={40}
            height={40}
            className="mr-4"
          />
          <span className="hidden font-bold sm:inline-block">CVAR Lab</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex md:flex-1 md:items-center md:justify-between">
          <div className="flex items-center space-x-1">
            <NavLink href="/">
              Home
            </NavLink>
            
            {/* Members Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={isMembersPage ? "default" : "ghost"}
                  className="flex items-center gap-1"
                >
                  Members <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem asChild>
                  <Link 
                    href="/member/faculty"
                    className={cn(
                      router.pathname === '/member/faculty' && "bg-accent"
                    )}
                  >
                    Supervisor/Mentor
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link 
                    href="/member/student"
                    className={cn(
                      router.pathname === '/member/student' && "bg-accent"
                    )}
                  >
                    Students
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link 
                    href="/member/alumni"
                    className={cn(
                      router.pathname === '/member/alumni' && "bg-accent"
                    )}
                  >
                    Alumni
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Publications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={isPublicationsPage ? "default" : "ghost"}
                  className="flex items-center gap-1"
                >
                  Publications <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem asChild>
                  <Link 
                    href="/publication/international"
                    className={cn(
                      router.pathname === '/publication/international' && "bg-accent"
                    )}
                  >
                    International
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link 
                    href="/publication/domestic"
                    className={cn(
                      router.pathname === '/publication/domestic' && "bg-accent"
                    )}
                  >
                    Domestic
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Products Link */}
            <NavLink href="/products">
              Applications & Products
            </NavLink>
            
            <NavLink href="/news">
              News
            </NavLink>
            <NavLink href="/about">
              About
            </NavLink>
            <NavLink href="/contact">
              Contact
            </NavLink>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" onClick={handleSearchClick}>
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
            <ThemeDropdown />
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex md:hidden flex-1 justify-end">
          <div className="flex items-center space-x-2 mr-2">
            <Button variant="ghost" size="icon" className="flex items-center justify-center" onClick={handleSearchClick}>
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
            <ThemeDropdown />
          </div>
          <MobileSheet />
        </div>
      </div>
    </nav>
  );
}
