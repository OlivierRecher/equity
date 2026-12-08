import React, { forwardRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { confirmDestructive, showAlert } from '../../utils/dialog';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2, Pencil } from 'lucide-react-native';
import { deleteTask } from '../../services/api';
import { renderSheetBackdrop } from '../ui/SheetBackdrop';
import { colors, radius, sheetStyles } from '../../theme';
import { formatFullDate, formatPoints, initial } from '../../utils/format';
import { haptics } from '../../utils/haptics';
import type { TaskHistoryItemDTO, UserBalanceDTO } from '../../types/dashboard';

interface TaskDetailsSheetProps {
    groupId: string;
    task: TaskHistoryItemDTO | null;
    members: UserBalanceDTO[];
    currentUserId: string;
    isAdmin: boolean;
    onClose: () => void;
    onEdit: (task: TaskHistoryItemDTO) => void;
}

const TaskDetailsSheet = forwardRef<BottomSheet, TaskDetailsSheetProps>(
    ({ groupId, task, members, currentUserId, isAdmin, onClose, onEdit }, ref) => {
        const queryClient = useQueryClient();
        const insets = useSafeAreaInsets();

        const handleDelete = useCallback(() => {
            if (!task) return;

            confirmDestructive({
                title: 'Supprimer cette tâche ?',
                message: 'Les soldes de l’espace seront recalculés.',
                confirmText: 'Supprimer',
                onConfirm: async () => {
                    try {
                        await deleteTask(groupId, task.id);
                        haptics.warning();
                        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                        onClose();
                    } catch (e) {
                        showAlert('Suppression impossible', (e as Error).message);
                    }
                },
            });
        }, [task, groupId, queryClient, onClose]);

        const handleEdit = useCallback(() => {
            if (!task) return;
            onClose();
            setTimeout(() => onEdit(task), 200);
        }, [task, onClose, onEdit]);

        const beneficiaryNames = task
            ? members.filter((m) => task.beneficiaryIds.includes(m.userId)).map((m) => m.userName)
            : [];
        // Anyone can edit; only a doer or an admin can delete (mirrors the server rule).
        const canDelete = task !== null && (isAdmin || task.doerIds.includes(currentUserId));
        const everyone = task !== null && beneficiaryNames.length === members.length;
        const share = task && task.beneficiaryIds.length > 0 ? task.value / task.beneficiaryIds.length : 0;

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                enablePanDownToClose
                onClose={onClose}
                backdropComponent={renderSheetBackdrop}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
            >
                <BottomSheetView style={[styles.content, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
                    {task && (
                        <>
                            {/* Header */}
                            <View style={styles.header}>
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>
                                        {task.doerNames.length > 1 ? task.doerNames.length : initial(task.doerNames[0])}
                                    </Text>
                                </View>
                                <View style={styles.headerInfo}>
                                    <Text style={styles.taskName} accessibilityRole="header" numberOfLines={2}>
                                        {task.taskName}
                                    </Text>
                                    <Text style={styles.doerName}>par {task.doerNames.join(' & ')}</Text>
                                </View>
                            </View>

                            {/* Details */}
                            <View style={styles.detailsCard}>
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Date</Text>
                                    <Text style={styles.detailValue}>{formatFullDate(task.date)}</Text>
                                </View>
                                <View style={styles.separator} />
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Valeur</Text>
                                    <Text style={styles.detailValueBold}>{formatPoints(task.value)} pts</Text>
                                </View>
                                <View style={styles.separator} />
                                <View style={styles.detailRow}>
                                    <Text style={styles.detailLabel}>Pour</Text>
                                    <Text style={styles.detailValue} numberOfLines={2}>
                                        {everyone ? 'Tout le monde' : beneficiaryNames.join(', ') || '—'}
                                    </Text>
                                </View>
                                {share > 0 && (
                                    <>
                                        <View style={styles.separator} />
                                        <View style={styles.detailRow}>
                                            <Text style={styles.detailLabel}>Part de chacun</Text>
                                            <Text style={styles.detailValue}>{formatPoints(share)} pts</Text>
                                        </View>
                                    </>
                                )}
                            </View>

                            {/* Actions */}
                            <View style={styles.actions}>
                                <Pressable
                                    style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
                                    onPress={handleEdit}
                                    accessibilityRole="button"
                                >
                                    <Pencil size={18} color={colors.onInk} strokeWidth={2.25} />
                                    <Text style={styles.editButtonText}>Modifier</Text>
                                </Pressable>
                                {canDelete && (
                                    <Pressable
                                        style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                                        onPress={handleDelete}
                                        accessibilityRole="button"
                                    >
                                        <Trash2 size={18} color={colors.negative} strokeWidth={2.25} />
                                        <Text style={styles.deleteButtonText}>Supprimer</Text>
                                    </Pressable>
                                )}
                            </View>
                            {!canDelete && (
                                <Text style={styles.permissionNote}>
                                    La suppression est réservée à {task.doerNames.join(' & ')} et aux administrateurs de l’espace.
                                </Text>
                            )}
                        </>
                    )}
                </BottomSheetView>
            </BottomSheet>
        );
    },
);

TaskDetailsSheet.displayName = 'TaskDetailsSheet';
export default TaskDetailsSheet;

const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 20,
        paddingTop: 4,
        gap: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.surfaceMuted,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.label,
    },
    headerInfo: {
        flex: 1,
    },
    taskName: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.3,
    },
    doerName: {
        fontSize: 15,
        color: colors.secondaryLabel,
        marginTop: 2,
    },
    detailsCard: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        paddingHorizontal: 16,
        paddingVertical: 6,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 16,
        paddingVertical: 10,
    },
    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.disabled,
    },
    detailLabel: {
        fontSize: 15,
        color: colors.secondaryLabel,
    },
    detailValue: {
        flexShrink: 1,
        fontSize: 15,
        color: colors.label,
        textAlign: 'right',
        fontVariant: ['tabular-nums'],
    },
    detailValueBold: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.label,
        fontVariant: ['tabular-nums'],
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    editButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: colors.ink,
        borderRadius: radius.md,
        minHeight: 52,
    },
    editButtonPressed: {
        backgroundColor: colors.inkPressed,
    },
    editButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
    },
    deleteButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: colors.negativeSoft,
        borderRadius: radius.md,
        minHeight: 52,
    },
    deleteButtonPressed: {
        backgroundColor: colors.negativeSoftPressed,
    },
    permissionNote: {
        marginTop: -8,
        fontSize: 13,
        lineHeight: 18,
        color: colors.secondaryLabel,
        textAlign: 'center',
    },
    deleteButtonText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.negative,
    },
});
