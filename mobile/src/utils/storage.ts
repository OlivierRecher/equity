import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Key/value persistence that works on every platform:
 * SecureStore (Keychain / Keystore) on native, localStorage on web.
 */

function webStorage(): Storage | null {
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
        // Private mode / blocked storage
        return null;
    }
}

export async function getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
        return webStorage()?.getItem(key) ?? null;
    }
    return SecureStore.getItemAsync(key);
}

export async function setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
        webStorage()?.setItem(key, value);
        return;
    }
    await SecureStore.setItemAsync(key, value);
}

export async function deleteItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
        webStorage()?.removeItem(key);
        return;
    }
    await SecureStore.deleteItemAsync(key);
}
