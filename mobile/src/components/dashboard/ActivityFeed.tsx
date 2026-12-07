import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { ChevronRight, ClipboardList } from 'lucide-react-native';
import { colors, radius } from '../../theme';
import { formatPoints, formatRelativeDate } from '../../utils/format';
import type { TaskHistoryItemDTO } from '../../types/dashboard';

interface ActivityFeedProps {
    history: TaskHistoryItemDTO[];
    onTaskPress?: (task: TaskHistoryItemDTO) => void;
    onAddPress?: () => void;
}

export default function ActivityFeed({ history, onTaskPress, onAddPress }: Readonly<ActivityFeedProps>) {
    if (history.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <ClipboardList size={28} color={colors.tertiaryLabel} strokeWidth={2} />
                <Text style={styles.emptyTitle}>Aucune tâche enregistrée</Text>
                <Text style={styles.emptyText}>
                    Chaque tâche réalisée rapporte des points à son auteur et rééquilibre les soldes.
                </Text>
                {onAddPress && (
                    <Pressable
                        onPress={onAddPress}
                        style={({ pressed }) => [styles.emptyAction, pressed && styles.emptyActionPressed]}
                        accessibilityRole="button"
                    >
                        <Text style={styles.emptyActionText}>Ajouter la première tâche</Text>
                    </Pressable>
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {history.map((item, index) => {
                const doers = item.doerNames.join(' & ');
                const date = formatRelativeDate(item.date);
                const value = formatPoints(item.value);
                return (
                    <Pressable
                        key={item.id}
                        style={({ pressed }) => [
                            styles.row,
                            index === history.length - 1 && styles.rowLast,
                            pressed && styles.rowPressed,
                        ]}
                        onPress={() => onTaskPress?.(item)}
                        accessibilityRole="button"
                        accessibilityLabel={`${item.taskName}, ${value} points, par ${doers}, ${date}`}
                        accessibilityHint="Affiche le détail"
                    >
                        <View style={styles.info}>
                            <Text style={styles.taskName} numberOfLines={1}>{item.taskName}</Text>
                            <Text style={styles.detail} numberOfLines={1}>
                                {doers} · {date}
                            </Text>
                        </View>
                        <Text style={styles.value}>{value} pts</Text>
                        <ChevronRight size={18} color={colors.disabled} strokeWidth={2.5} />
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },
    emptyContainer: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        paddingVertical: 28,
        paddingHorizontal: 24,
        alignItems: 'center',
        gap: 6,
    },
    emptyTitle: {
        marginTop: 6,
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
    },
    emptyText: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.secondaryLabel,
        textAlign: 'center',
    },
    emptyAction: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: radius.sm,
        minHeight: 44,
        justifyContent: 'center',
    },
    emptyActionPressed: {
        backgroundColor: colors.tintSoft,
    },
    emptyActionText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.tint,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 12,
        paddingLeft: 16,
        paddingRight: 12,
        minHeight: 60,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.separator,
    },
    rowLast: {
        borderBottomWidth: 0,
    },
    rowPressed: {
        backgroundColor: colors.surfacePressed,
    },
    info: {
        flex: 1,
    },
    taskName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
        marginBottom: 2,
    },
    detail: {
        fontSize: 13,
        color: colors.secondaryLabel,
    },
    value: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.label,
        fontVariant: ['tabular-nums'],
    },
});
