import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Extra top spacing for the PWA launched from the iOS home screen.
 *
 * iOS draws a frosted band under the status bar of home-screen web apps that
 * bleeds a few points into the page (WebKit bug 301994) and softens whatever
 * sits there. We can't remove it from the web side, so headers step down out of it.
 * Read after mount: the static export is rendered without `window`.
 */
const STANDALONE_TOP_EXTRA = 12;

export function useStandaloneTopExtra(): number {
    const [extra, setExtra] = useState(0);
    useEffect(() => {
        if (Platform.OS !== 'web' || typeof window === 'undefined') return;
        const standalone =
            window.matchMedia?.('(display-mode: standalone)').matches ||
            (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
        if (standalone) setExtra(STANDALONE_TOP_EXTRA);
    }, []);
    return extra;
}
