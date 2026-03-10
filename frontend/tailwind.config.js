/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Manrope', 'sans-serif'],
                display: ['Manrope', 'sans-serif'],
            },
            colors: {
                primary: 'rgb(var(--color-primary) / <alpha-value>)',
                primaryHover: 'rgb(var(--color-primary-hover) / <alpha-value>)',
                primaryLight: 'rgb(var(--color-primary-light) / <alpha-value>)',
                accent: 'rgb(var(--color-accent) / <alpha-value>)',
                lightBg: 'rgb(var(--color-bg-light) / <alpha-value>)',
                darkBg: 'rgb(var(--color-bg-dark) / <alpha-value>)',
                cardBg: 'rgb(var(--color-card-bg) / <alpha-value>)',
                textMain: 'rgb(var(--color-text-main) / <alpha-value>)',
                textMuted: 'rgb(var(--color-text-muted) / <alpha-value>)',
                borderLight: 'rgb(var(--color-border-light) / <alpha-value>)',
            },
            borderRadius: {
                "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px"
            }
        },
    },
    plugins: [
        require('@tailwindcss/forms'),
        require('@tailwindcss/container-queries')
    ],
}
