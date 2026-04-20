/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090b', // Deep dark
        surface: '#18181b', // Card backgrounds
        surfaceHover: '#27272a',
        border: '#27272a',
        
        // UI Navigation & Actions
        accent: {
          blue: '#3b82f6', // Tailwind blue-500
          blueHover: '#2563eb', // Tailwind blue-600
          blueLight: 'rgba(59, 130, 246, 0.15)',
        },
        
        // Performance Stats
        perf: {
          green: '#22c55e', // Tailwind green-500
          greenGlow: 'rgba(34, 197, 94, 0.25)',
          red: '#ef4444',
        },
        
        text: {
          primary: '#f8fafc',
          secondary: '#94a3b8',
          muted: '#64748b'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'], // For large score numbers
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(59, 130, 246, 0.15)',
        'glow-green': '0 0 20px rgba(34, 197, 94, 0.15)',
      }
    },
  },
  plugins: [],
}
