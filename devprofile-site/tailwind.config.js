/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vscode-bg': '#1e1e1e',
        'vscode-sidebar': '#252526',
        'vscode-activity-bar': '#333333',
        'vscode-status-bar': '#007acc',
        'vscode-tab-active': '#1e1e1e',
        'vscode-tab-inactive': '#2d2d2d',
        'vscode-text': '#d4d4d4',
        'vscode-comment': '#6a9955',
        'vscode-keyword': '#569cd6',
        'vscode-string': '#ce9178',
        'vscode-function': '#dcdcaa',
        'vscode-number': '#b5cea8',
      },
      fontFamily: {
        mono: ['"Fira Code"', 'monospace'],
        sans: ['"Inter"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}