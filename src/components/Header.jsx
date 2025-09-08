
import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeProvider';
import { Switch } from '@/components/ui/switch';

const Header = () => {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="flex items-center justify-end h-16 px-8 border-b bg-card/80 backdrop-blur-lg sticky top-0 z-30">
      <div className="flex items-center space-x-2">
        <Sun className="h-5 w-5 text-muted-foreground" />
        <Switch
          id="theme-switch"
          checked={theme === 'dark'}
          onCheckedChange={toggleTheme}
          aria-label="Toggle theme"
        />
        <Moon className="h-5 w-5 text-muted-foreground" />
      </div>
    </header>
  );
};

export default Header;
