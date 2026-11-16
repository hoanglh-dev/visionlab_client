import { useRouter } from 'next/router';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose
} from '@/components/ui/sheet';

const MobileNavLink = ({
  href,
  children,
  isActive,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
}) => {
  return (
    <SheetClose asChild>
      <Link
        href={href}
        className={cn(
          'block w-full rounded-md px-4 py-2 text-left text-sm font-medium transition-colors',
          isActive
            ? 'bg-primary text-primary-foreground'
            : 'hover:bg-accent hover:text-accent-foreground'
        )}
        onClick={onClick}
      >
        {children}
      </Link>
    </SheetClose>
  );
};

export default function MobileSheet() {
  const router = useRouter();
  const isMembersPage = router.pathname.startsWith('/member');
  const isPublicationsPage = router.pathname.startsWith('/publication');
  const isProductsPage = router.pathname.startsWith('/products');

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="ml-2">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <div className="flex flex-col space-y-4 py-4">
          <MobileNavLink 
            href="/" 
            isActive={router.pathname === '/'}
          >
            Home
          </MobileNavLink>
          <div>
            <MobileNavLink 
              href="/member" 
              isActive={isMembersPage}
            >
              Members
            </MobileNavLink>
            {isMembersPage && (
              <div className="ml-4 mt-2 flex flex-col space-y-2">
                <MobileNavLink 
                  href="/member/faculty" 
                  isActive={router.pathname === '/member/faculty'}
                >
                  Supervisor/Mentor
                </MobileNavLink>
                <MobileNavLink 
                  href="/member/student" 
                  isActive={router.pathname === '/member/student'}
                >
                  Students
                </MobileNavLink>
                <MobileNavLink 
                  href="/member/alumni" 
                  isActive={router.pathname === '/member/alumni'}
                >
                  Alumni
                </MobileNavLink>
              </div>
            )}
          </div>
          <div>
            <MobileNavLink 
              href="/publication" 
              isActive={isPublicationsPage}
            >
              Publications
            </MobileNavLink>
            {isPublicationsPage && (
              <div className="ml-4 mt-2 flex flex-col space-y-2">
                <MobileNavLink 
                  href="/publication/international" 
                  isActive={router.pathname === '/publication/international'}
                >
                  International
                </MobileNavLink>
                <MobileNavLink 
                  href="/publication/domestic" 
                  isActive={router.pathname === '/publication/domestic'}
                >
                  Domestic
                </MobileNavLink>
              </div>
            )}
          </div>
          
          <MobileNavLink 
            href="/products" 
            isActive={isProductsPage}
          >
            Products
          </MobileNavLink>
          
          <MobileNavLink 
            href="/news" 
            isActive={router.pathname.startsWith('/news')}
          >
            News
          </MobileNavLink>
          <MobileNavLink 
            href="/about" 
            isActive={router.pathname === '/about'}
          >
            About
          </MobileNavLink>
          <MobileNavLink 
            href="/contact" 
            isActive={router.pathname === '/contact'}
          >
            Contact
          </MobileNavLink>
        </div>
      </SheetContent>
    </Sheet>
  );
} 