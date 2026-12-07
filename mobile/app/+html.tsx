import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Root HTML document for the web build (PWA).
 * Only rendered at build time for web — never on native.
 */
export default function Root({ children }: PropsWithChildren) {
    return (
        <html lang="fr">
            <head>
                <meta charSet="utf-8" />
                <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                {/* viewport-fit=cover → safe-area insets; maximum-scale=1 → no iOS zoom on input focus */}
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
                />
                <meta name="description" content="Répartissez équitablement les tâches du foyer." />

                {/* PWA */}
                <link rel="manifest" href="/manifest.json" />
                <meta name="theme-color" content="#F2F2F7" />

                {/* iOS standalone mode */}
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="default" />
                <meta name="apple-mobile-web-app-title" content="Equity" />
                <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
                <meta name="format-detection" content="telephone=no" />

                <ScrollViewStyleReset />
                <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
                {process.env.NODE_ENV === 'production' && (
                    <script dangerouslySetInnerHTML={{ __html: registerServiceWorker }} />
                )}
            </head>
            <body>{children}</body>
        </html>
    );
}

const globalStyles = `
html, body { background-color: #F2F2F7; }
body {
  /* Disable browser pull-to-refresh / bounce so it doesn't fight the in-app gestures */
  overscroll-behavior: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-text-size-adjust: 100%;
}
`;

const registerServiceWorker = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
`;
