import React, { useEffect, useState } from 'react';
import { Switch } from "@/components/ui/switch";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeSwitch() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    updateThemeState();

    // Listen for theme changes
    window.addEventListener('themechange', updateThemeState);
    window.addEventListener('storage', (e) => {
      if (e.key === 'theme') updateThemeState();
    });

    return () => {
      window.removeEventListener('themechange', updateThemeState);
      window.removeEventListener('storage', updateThemeState);
    };
  }, []);

  const updateThemeState = () => {
    const darkModeActive = document.documentElement.classList.contains('dark');
    setIsDark(darkModeActive);
  };

  const toggleTheme = (checked: boolean) => {
    const newDarkMode = checked;
    
    // Apply the theme change
    document.documentElement.classList.toggle('dark', newDarkMode);
    localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
    setIsDark(newDarkMode);
    
    // Force a repaint with a tiny layout shift
    document.body.classList.add('theme-changing');
    setTimeout(() => {
      document.body.classList.remove('theme-changing');
    }, 10);
    
    // Notify other components
    window.dispatchEvent(new CustomEvent('themechange', {
      detail: { theme: newDarkMode ? 'dark' : 'light' }
    }));
    
    console.log('Theme toggled to:', newDarkMode ? 'dark' : 'light');
  };

  // Don't render anything on first mount to avoid hydration issues
  if (!mounted) return null;

  return (
    <div className="flex items-center space-x-2">
      <Sun 
        className={cn(
          "h-4 w-4 transition-all",
          isDark ? "text-muted-foreground" : "text-foreground"
        )} 
      />
      <Switch 
        checked={isDark}
        onCheckedChange={toggleTheme}
        aria-label="Toggle dark mode"
      />
      <Moon 
        className={cn(
          "h-4 w-4 transition-all",
          isDark ? "text-foreground" : "text-muted-foreground"
        )} 
      />
    </div>
  );
}

export default ThemeSwitch; 