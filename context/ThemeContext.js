import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const ThemeContext = createContext();

const LIGHT_THEME = {
  dark: false,
  colors: {
    primary: '#0F52BA',       // Medical sapphire blue
    secondary: '#39A7FF',     // Sky blue
    background: '#F8FAFC',    // Light slate background
    card: '#FFFFFF',          // Pure white for cards
    text: '#0F172A',          // Dark slate text
    textSecondary: '#64748B', // Muted slate text
    border: '#E2E8F0',        // Light border color
    success: '#10B981',       // Green badge
    warning: '#F59E0B',       // Amber badge
    danger: '#EF4444',        // Red cancel button/badge
    notification: '#F59E0B',
    white: '#FFFFFF',
    shadow: '#000000',
    inputBg: '#F1F5F9',       // Cool grey for input fields
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' },
    medium: { fontFamily: 'System', fontWeight: '500' },
    bold: { fontFamily: 'System', fontWeight: '700' },
    heavy: { fontFamily: 'System', fontWeight: '800' },
  }
};

const DARK_THEME = {
  dark: true,
  colors: {
    primary: '#39A7FF',       // Sky blue in dark mode
    secondary: '#0F52BA',     // Sapphire blue
    background: '#0F172A',    // Dark slate background
    card: '#1E293B',          // Slate dark card background
    text: '#F8FAFC',          // Light slate text
    textSecondary: '#94A3B8', // Muted dark slate text
    border: '#334155',        // Dark border color
    success: '#34D399',       // Bright green
    warning: '#FBBF24',       // Bright amber
    danger: '#F87171',        // Bright red
    notification: '#FBBF24',
    white: '#FFFFFF',
    shadow: '#000000',
    inputBg: '#1E293B',       // Darker slate for input fields
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' },
    medium: { fontFamily: 'System', fontWeight: '500' },
    bold: { fontFamily: 'System', fontWeight: '700' },
    heavy: { fontFamily: 'System', fontWeight: '800' },
  }
};


const THEME_STORAGE_KEY = '@medihelp_dark_mode';

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        setIsDarkMode(JSON.parse(savedTheme));
      }
    } catch (e) {
      console.error("Failed to load theme preference:", e);
    }
  };

  const toggleTheme = async () => {
    try {
      const newValue = !isDarkMode;
      setIsDarkMode(newValue);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(newValue));
    } catch (e) {
      console.error("Failed to save theme preference:", e);
    }
  };

  const theme = isDarkMode ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider value={{ isDarkMode, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
