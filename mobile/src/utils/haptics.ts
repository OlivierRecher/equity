import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/** Haptic feedback, silently skipped on web. */
export const haptics = {
    selection() {
        if (Platform.OS !== 'web') void Haptics.selectionAsync();
    },
    success() {
        if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    warning() {
        if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    },
};
