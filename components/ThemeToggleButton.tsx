import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

export function ThemeToggleButton() {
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
    const darkModeOn = document.documentElement.classList.contains('dark');
    setIsDark(darkModeOn);
  };
  
  const toggleTheme = () => {
    const newDarkMode = !isDark;
    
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
  
  if (!mounted) return null;
  
  return (
    <Button 
      variant="outline" 
      size="icon" 
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <Sun className="h-[1.2rem] w-[1.2rem]" />
      ) : (
        <Moon className="h-[1.2rem] w-[1.2rem]" />
      )}
    </Button>
  );
}

export default ThemeToggleButton; 