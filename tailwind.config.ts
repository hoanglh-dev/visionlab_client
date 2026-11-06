import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#2563eb', // blue-600
          dark: '#3b82f6',  // blue-500
        },
        secondary: {
          light: '#4b5563', // gray-600
          dark: '#9ca3af',  // gray-400
        },
        background: {
          light: '#f9fafb', // gray-50
          dark: '#1f2937',  // gray-800
        },
        card: {
          light: '#ffffff', // white
          dark: '#111827',  // gray-900
        },
        text: {
          light: '#111827', // gray-900
          dark: '#f9fafb',  // gray-50
        },
        accent: {
          light: '#0ea5e9', // sky-500
          dark: '#38bdf8',  // sky-400
        },
      },
    },
  },
  plugins: [],
};

export default config; 