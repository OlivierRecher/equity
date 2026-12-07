import { Alert, Platform, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';

/**
 * Cross-platform dialogs. On web, react-native-web's Alert is a no-op,
 * so we fall back to the browser's native window.alert / window.confirm.
 */

export function showAlert(title: string, message?: string): void {
    if (Platform.OS === 'web') {
        window.alert(message ? `${title}\n\n${message}` : title);
        return;
    }
    Alert.alert(title, message);
}

interface ConfirmOptions {
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void | Promise<void>;
}

export function confirmDestructive({ title, message, confirmText, onConfirm }: ConfirmOptions): void {
    if (Platform.OS === 'web') {
        if (window.confirm(`${title}\n\n${message}`)) {
            void onConfirm();
        }
        return;
    }
    Alert.alert(title, message, [
        { text: 'Annuler', style: 'cancel' },
        { text: confirmText, style: 'destructive', onPress: () => void onConfirm() },
    ]);
}

/**
 * Share text via the OS share sheet (Web Share API on mobile browsers).
 * Falls back to copying to the clipboard when sharing is unavailable.
 */
export async function shareText(message: string): Promise<void> {
    if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            try {
                await navigator.share({ text: message });
            } catch {
                // User cancelled share
            }
            return;
        }
        await Clipboard.setStringAsync(message);
        showAlert('Copié', 'Le message d’invitation a été copié dans le presse-papiers.');
        return;
    }
    try {
        await Share.share({ message });
    } catch {
        // User cancelled share
    }
}
