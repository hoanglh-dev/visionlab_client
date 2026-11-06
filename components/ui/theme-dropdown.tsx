import { Moon, Sun, Laptop } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";

export function ThemeDropdown() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [mounted, setMounted] = useState(false);

  // Get current theme on mount and update when it changes
  useEffect(() => {
    setMounted(true);
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setTheme('dark');
    } else if (savedTheme === 'light') {
      setTheme('light');
    } else {
      setTheme('system');
    }
    
    // Listen for theme changes
    window.addEventListener('themechange', () => {
      const currentTheme = localStorage.getItem('theme');
      if (currentTheme === 'dark') {
        setTheme('dark');
      } else if (currentTheme === 'light') {
        setTheme('light');
      } else {
        setTheme('system');
      }
    });
    
    return () => {
      window.removeEventListener('themechange', () => {});
    };
  }, []);

  function setThemeMode(mode: 'light' | 'dark' | 'system') {
    setTheme(mode);
    
    if (mode === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      localStorage.removeItem('theme');
      
      document.documentElement.classList.toggle('dark', systemPrefersDark);
      
      // Notify other components
      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme: systemPrefersDark ? 'dark' : 'light' }
      }));
    } else {
      const isDark = mode === 'dark';
      localStorage.setItem('theme', mode);
      document.documentElement.classList.toggle('dark', isDark);
      
      // Notify other components
      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme: mode }
      }));
    }
    
    // Force a repaint with a tiny layout shift
    document.body.classList.add('theme-changing');
    setTimeout(() => {
      document.body.classList.remove('theme-changing');
    }, 10);
  }

  if (!mounted) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="flex items-center justify-center">
          {theme === 'light' ? (
            <Sun className="h-[1.2rem] w-[1.2rem]" />
          ) : theme === 'dark' ? (
            <Moon className="h-[1.2rem] w-[1.2rem]" />
          ) : (
            <Laptop className="h-[1.2rem] w-[1.2rem]" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setThemeMode('light')}>
          <Sun className="mr-2 h-4 w-4" />
          <span>Light</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setThemeMode('dark')}>
          <Moon className="mr-2 h-4 w-4" />
          <span>Dark</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setThemeMode('system')}>
          <Laptop className="mr-2 h-4 w-4" />
          <span>System</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ThemeDropdown; 