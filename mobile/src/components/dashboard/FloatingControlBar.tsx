import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, LayoutList } from 'lucide-react-native';
import { colors } from '../../theme';

interface FloatingControlBarProps {
    onAddPress: () => void;
    onCatalogPress: () => void;
}

/**
 * Bottom action bar. "Ajouter" is the primary action (filled ink);
 * "Catalogue" is secondary (white) so the eye lands on logging a task first.
 */
export default function FloatingControlBar({
    onAddPress,
    onCatalogPress,
}: Readonly<FloatingControlBarProps>) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { bottom: Math.max(insets.bottom, 16) + 8 }]}>
            <Pressable
                style={({ pressed }) => [styles.pill, styles.secondary, pressed && styles.secondaryPressed]}
                onPress={onCatalogPress}
                accessibilityRole="button"
                accessibilityLabel="Catalogue des tâches"
            >
                <LayoutList size={20} color={colors.label} strokeWidth={2.25} />
                <Text style={styles.secondaryText}>Catalogue</Text>
            </Pressable>

            <Pressable
                style={({ pressed }) => [styles.pill, styles.primary, pressed && styles.primaryPressed]}
                onPress={onAddPress}
                accessibilityRole="button"
                accessibilityLabel="Ajouter une tâche réalisée"
            >
                <Plus size={22} color={colors.onInk} strokeWidth={2.75} />
                <Text style={styles.primaryText}>Ajouter</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        right: 20,
        flexDirection: 'row',
        gap: 10,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 18,
        paddingVertical: 16,
        paddingHorizontal: 18,
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
    },
    primary: {
        flex: 1.4,
        backgroundColor: colors.ink,
    },
    primaryPressed: {
        backgroundColor: colors.inkPressed,
    },
    primaryText: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
    },
    secondary: {
        flex: 1,
        backgroundColor: colors.surface,
    },
    secondaryPressed: {
        backgroundColor: colors.surfacePressed,
    },
    secondaryText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
    },
});
