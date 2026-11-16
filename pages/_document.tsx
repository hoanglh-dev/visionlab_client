import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head >
      <link rel="icon" href="/logo.png" type="image/png" />
      <link rel="apple-touch-icon" href="/logo.png" />
      </Head>
      <body className="antialiased">
        {/* Script to apply dark mode immediately during page load, before any React code runs */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  let darkMode = false;
                  
                  // Check localStorage first
                  const theme = localStorage.getItem('theme');
                  
                  if (theme === 'dark') {
                    darkMode = true;
                  } else if (theme === 'light') {
                    darkMode = false;
                  } else {
                    // Fall back to system preference if no theme is stored
                    darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    // Save the detected preference
                    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
                  }
                  
                  // Apply dark mode class if needed
                  if (darkMode) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                  
                  // Log for debugging
                  console.log('Initial theme on page load:', darkMode ? 'dark' : 'light');
                } catch (e) {
                  console.error('Failed to apply theme:', e);
                }
              })();
            `,
          }}
        />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
