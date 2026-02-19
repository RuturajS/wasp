/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'monospace'],
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                bg: {
                    primary: '#0d0d0d',
                    secondary: '#141414',
                    tertiary: '#1a1a1a',
                    panel: '#111111',
                    border: '#2a2a2a',
                    hover: '#222222',
                },
                accent: {
                    green: '#4ade80',
                    blue: '#60a5fa',
                    orange: '#fb923c',
                    red: '#f87171',
                    purple: '#a78bfa',
                    yellow: '#facc15',
                    cyan: '#22d3ee',
                },
                method: {
                    get: '#4ade80',
                    post: '#60a5fa',
                    put: '#fb923c',
                    patch: '#a78bfa',
                    delete: '#f87171',
                },
                syntax: {
                    key: '#60a5fa',
                    string: '#4ade80',
                    number: '#fb923c',
                    boolean: '#a78bfa',
                    null: '#f87171',
                    tag: '#22d3ee',
                    attr: '#facc15',
                    comment: '#555555',
                },
            },
            animation: {
                'fade-in': 'fadeIn 0.15s ease-out',
                'slide-up': 'slideUp 0.15s ease-out',
                'pulse-once': 'pulse 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: 0 },
                    to: { opacity: 1 },
                },
                slideUp: {
                    from: { opacity: 0, transform: 'translateY(4px)' },
                    to: { opacity: 1, transform: 'translateY(0)' },
                },
            },
        },
    },
    plugins: [],
};
