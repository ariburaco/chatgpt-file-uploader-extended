/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  // Only utilities, scoped to our containers, so the ChatGPT page is not affected.
  // ChatGPT changed its own CSS, so we can't rely on its Tailwind classes.
  important: ".chatgpt-file-uploader",
  corePlugins: { preflight: false },
  // ChatGPT puts "dark" on <html> when its dark theme is on.
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
};
