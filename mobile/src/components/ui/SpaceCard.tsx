import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors, radius } from '../../theme';
import type { SpaceDTO } from '../../types/dashboard';

interface SpaceCardProps {
    space: SpaceDTO;
    isCurrent?: boolean;
    onPress: () => void;
}

/** One space row, shared by the hub and the pull-down hub preview. */
export default function SpaceCard({ space, isCurrent, onPress }: Readonly<SpaceCardProps>) {
    const roleLabel = space.role === 'ADMIN' ? 'Admin' : 'Membre';
    const membersLabel = `${space.memberCount} membre${space.memberCount > 1 ? 's' : ''}`;

    return (
        <Pressable
            style={({ pressed }) => [styles.card, isCurrent && styles.cardCurrent, pressed && styles.cardPressed]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`${space.name}, ${roleLabel}, ${membersLabel}${isCurrent ? ', espace actuel' : ''}`}
        >
            <View style={styles.info}>
                <View style={styles.titleRow}>
                    <Text style={styles.name} numberOfLines={1}>{space.name}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleBadgeText}>{roleLabel}</Text>
                    </View>
                </View>
                <Text style={styles.meta}>
                    {membersLabel}
                    {isCurrent ? ' · Espace actuel' : ''}
                </Text>
            </View>
            <ChevronRight size={20} color={colors.tertiaryLabel} strokeWidth={2.5} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        paddingVertical: 18,
        paddingLeft: 20,
        paddingRight: 14,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    cardCurrent: {
        borderColor: colors.ink,
    },
    cardPressed: {
        backgroundColor: colors.surfacePressed,
    },
    info: {
        flex: 1,
        gap: 4,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    name: {
        flexShrink: 1,
        fontSize: 18,
        fontWeight: '700',
        color: colors.label,
    },
    roleBadge: {
        backgroundColor: colors.surface,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    roleBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.secondaryLabel,
    },
    meta: {
        fontSize: 14,
        color: colors.secondaryLabel,
    },
});
