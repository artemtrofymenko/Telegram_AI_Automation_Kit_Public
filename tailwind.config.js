const colors = [
  'canvas', 'panel', 'subtle', 'line', 'control', 'ink', 'copy', 'muted',
  'accent', 'tint', 'action', 'action-hover', 'warning', 'danger', 'success', 'waiting',
];

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(colors.map(name => [name, `var(--${name})`])),
    },
  },
  plugins: [],
};
