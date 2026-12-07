import React, { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import BottomSheet, {
    BottomSheetScrollView,
    BottomSheetFooter,
    type BottomSheetFooterProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Plus } from 'lucide-react-native';
import { createTask, updateTask } from '../../services/api';
import { renderSheetBackdrop } from '../ui/SheetBackdrop';
import { colors, radius, sheetStyles } from '../../theme';
import { formatPoints, initial } from '../../utils/format';
import { haptics } from '../../utils/haptics';
import type { UserBalanceDTO, CatalogItemDTO } from '../../types/dashboard';

interface SelectedTask {
    id: string;
    icon: string;
    label: string;
    value: number;
}

export interface EditTaskData {
    taskId: string;
    catalogId?: string;
    value: number;
    beneficiaryIds?: string[];
    doerIds?: string[];
}

interface AddTaskSheetProps {
    groupId: string;
    members: UserBalanceDTO[];
    catalog: CatalogItemDTO[];
    currentUserId: string;
    editTask?: EditTaskData | null;
    onClose: () => void;
    /** Called when the catalog is empty and the user wants to create a task type */
    onCreateCatalogItem?: () => void;
}

interface MemberChipProps {
    member: UserBalanceDTO;
    active: boolean;
    isMe: boolean;
    onPress: () => void;
    a11yLabel: string;
}

function MemberChip({ member, active, isMe, onPress, a11yLabel }: Readonly<MemberChipProps>) {
    return (
        <Pressable
            style={({ pressed }) => [styles.memberChip, pressed && styles.memberChipPressed]}
            onPress={onPress}
            accessibilityRole="checkbox"
            aria-checked={active}
            accessibilityLabel={a11yLabel}
            hitSlop={4}
        >
            <View style={[styles.memberAvatar, !active && styles.memberAvatarOff]}>
                <Text style={[styles.memberAvatarText, !active && styles.memberAvatarTextOff]}>
                    {initial(member.userName)}
                </Text>
                {active && (
                    <View style={styles.memberCheck}>
                        <Check size={11} color={colors.onInk} strokeWidth={3.5} />
                    </View>
                )}
            </View>
            <Text style={[styles.memberName, !active && styles.memberNameOff]} numberOfLines={1}>
                {isMe ? 'Moi' : member.userName}
            </Text>
        </Pressable>
    );
}

const AddTaskSheet = forwardRef<BottomSheet, AddTaskSheetProps>(
    ({ groupId, members, catalog, currentUserId, editTask, onClose, onCreateCatalogItem }, ref) => {
        const queryClient = useQueryClient();
        const insets = useSafeAreaInsets();

        const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);
        const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
        const [selectedDoerIds, setSelectedDoerIds] = useState<Set<string>>(new Set([currentUserId]));

        const snapPoints = useMemo(() => ['88%'], []);

        const isEditing = !!editTask;

        const resetForm = useCallback(() => {
            setSelectedTask(null);
            setExcludedIds(new Set());
            setSelectedDoerIds(new Set([currentUserId]));
        }, [currentUserId]);

        // Pre-fill form when editTask changes; reset when leaving edit mode
        useEffect(() => {
            if (!editTask) {
                resetForm();
                return;
            }
            const catalogItem = catalog.find((c) => c.id === editTask.catalogId);
            setSelectedTask(
                catalogItem
                    ? { id: catalogItem.id, icon: catalogItem.icon, label: catalogItem.name, value: editTask.value }
                    : null,
            );

            // Pre-fill excluded members based on beneficiaryIds
            if (editTask.beneficiaryIds) {
                const beneficiarySet = new Set(editTask.beneficiaryIds);
                setExcludedIds(new Set(members.map((m) => m.userId).filter((id) => !beneficiarySet.has(id))));
            } else {
                setExcludedIds(new Set());
            }

            // Pre-fill doers
            setSelectedDoerIds(new Set(editTask.doerIds?.length ? editTask.doerIds : [currentUserId]));
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [editTask]);

        const mutation = useMutation({
            mutationFn: async () => {
                if (!selectedTask) throw new Error('Choisis une tâche');

                const beneficiaryIds = members
                    .map((m) => m.userId)
                    .filter((id) => !excludedIds.has(id));

                const taskInput = {
                    catalogId: selectedTask.id,
                    value: selectedTask.value,
                    beneficiaryIds,
                    doerIds: Array.from(selectedDoerIds),
                };

                if (isEditing && editTask) {
                    await updateTask(groupId, editTask.taskId, taskInput);
                } else {
                    await createTask(groupId, taskInput);
                }
            },
            onSuccess: () => {
                haptics.success();
                queryClient.invalidateQueries({ queryKey: ['dashboard', groupId] });
                resetForm();
                onClose();
            },
        });

        const toggleIn = (setter: React.Dispatch<React.SetStateAction<Set<string>>>) => (userId: string) => {
            haptics.selection();
            setter((prev) => {
                const next = new Set(prev);
                if (next.has(userId)) next.delete(userId);
                else next.add(userId);
                return next;
            });
        };
        const toggleMember = toggleIn(setExcludedIds);
        const toggleDoer = toggleIn(setSelectedDoerIds);

        const selectTask = (item: CatalogItemDTO) => {
            haptics.selection();
            setSelectedTask({ id: item.id, icon: item.icon, label: item.name, value: item.defaultValue });
        };

        const activeBeneficiaryCount = members.length - excludedIds.size;
        const canSubmit = selectedTask !== null && activeBeneficiaryCount >= 1 && selectedDoerIds.size >= 1 && !mutation.isPending;

        let submitHint = '';
        if (!selectedTask) submitHint = 'Choisis une tâche';
        else if (selectedDoerIds.size === 0) submitHint = 'Choisis au moins une personne qui l’a faite';
        else if (activeBeneficiaryCount === 0) submitHint = 'Au moins une personne doit en profiter';

        const shareText =
            selectedTask && activeBeneficiaryCount > 0
                ? `Partagé entre ${activeBeneficiaryCount} personne${activeBeneficiaryCount > 1 ? 's' : ''} · ${formatPoints(selectedTask.value / activeBeneficiaryCount)} pts chacun`
                : 'Touche une personne absente pour l’exclure';

        const submitLabel = `${isEditing ? 'Enregistrer' : 'Valider'}${selectedTask ? ` · ${formatPoints(selectedTask.value)} pts` : ''}`;

        const renderFooter = useCallback(
            (props: BottomSheetFooterProps) => (
                <BottomSheetFooter {...props} bottomInset={0}>
                    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                        {mutation.isError ? (
                            <Text style={styles.errorText} accessibilityLiveRegion="polite">
                                {mutation.error?.message || 'Une erreur est survenue. Réessaie.'}
                            </Text>
                        ) : submitHint && catalog.length > 0 ? (
                            <Text style={styles.footerHint}>{submitHint}</Text>
                        ) : null}
                        <Pressable
                            style={({ pressed }) => [
                                styles.submitButton,
                                pressed && canSubmit && styles.submitButtonPressed,
                                !canSubmit && styles.submitButtonDisabled,
                            ]}
                            onPress={() => mutation.mutate()}
                            disabled={!canSubmit}
                            accessibilityRole="button"
                            aria-disabled={!canSubmit} aria-busy={mutation.isPending}
                        >
                            {mutation.isPending ? (
                                <ActivityIndicator color={colors.onInk} size="small" />
                            ) : (
                                <Text style={[styles.submitText, !canSubmit && styles.submitTextDisabled]}>
                                    {submitLabel}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </BottomSheetFooter>
            ),
            [insets.bottom, mutation, submitHint, catalog.length, canSubmit, submitLabel],
        );

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={snapPoints}
                enableDynamicSizing={false}
                enablePanDownToClose
                onClose={onClose}
                backdropComponent={renderSheetBackdrop}
                footerComponent={renderFooter}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
                accessibilityLabel={isEditing ? 'Modifier la tâche' : 'Ajouter une tâche'}
            >
                <BottomSheetScrollView contentContainerStyle={styles.content}>
                    {/* Title */}
                    <Text style={styles.title} accessibilityRole="header">
                        {isEditing ? 'Modifier la tâche' : 'Qu’as-tu fait ?'}
                    </Text>

                    {/* Task Grid */}
                    <Text style={styles.sectionLabel}>Tâche</Text>
                    {catalog.length === 0 ? (
                        <View style={styles.emptyCatalog}>
                            <Text style={styles.emptyCatalogText}>
                                Ton catalogue est vide. Crée d’abord une tâche type (ex. Vaisselle, 10 pts).
                            </Text>
                            {onCreateCatalogItem && (
                                <Pressable
                                    style={({ pressed }) => [styles.emptyCatalogButton, pressed && styles.emptyCatalogButtonPressed]}
                                    onPress={onCreateCatalogItem}
                                    accessibilityRole="button"
                                >
                                    <Plus size={18} color={colors.tint} strokeWidth={2.75} />
                                    <Text style={styles.emptyCatalogButtonText}>Créer une tâche</Text>
                                </Pressable>
                            )}
                        </View>
                    ) : (
                        <View style={styles.taskGrid}>
                            {catalog.map((item) => {
                                const isSelected = selectedTask?.id === item.id;
                                return (
                                    <Pressable
                                        key={item.id}
                                        style={({ pressed }) => [
                                            styles.taskCard,
                                            pressed && !isSelected && styles.taskCardPressed,
                                            isSelected && styles.taskCardSelected,
                                        ]}
                                        onPress={() => selectTask(item)}
                                        accessibilityRole="radio"
                                        aria-checked={isSelected}
                                        accessibilityLabel={`${item.name}, ${formatPoints(item.defaultValue)} points`}
                                    >
                                        <Text style={styles.taskEmoji}>{item.icon}</Text>
                                        <Text
                                            style={[styles.taskLabel, isSelected && styles.taskLabelSelected]}
                                            numberOfLines={2}
                                        >
                                            {item.name}
                                        </Text>
                                        <Text style={[styles.taskValue, isSelected && styles.taskValueSelected]}>
                                            {formatPoints(item.defaultValue)} pts
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}

                    {/* Doers */}
                    <Text style={styles.sectionLabel}>Faite par</Text>
                    <View style={styles.membersRow}>
                        {members.map((member) => {
                            const active = selectedDoerIds.has(member.userId);
                            return (
                                <MemberChip
                                    key={`doer-${member.userId}`}
                                    member={member}
                                    active={active}
                                    isMe={member.userId === currentUserId}
                                    onPress={() => toggleDoer(member.userId)}
                                    a11yLabel={`${member.userName} a fait la tâche`}
                                />
                            );
                        })}
                    </View>

                    {/* Members (Beneficiaries) */}
                    <Text style={styles.sectionLabel}>Pour qui</Text>
                    <Text style={styles.sectionHint}>{shareText}</Text>
                    <View style={styles.membersRow}>
                        {members.map((member) => {
                            const active = !excludedIds.has(member.userId);
                            return (
                                <MemberChip
                                    key={member.userId}
                                    member={member}
                                    active={active}
                                    isMe={member.userId === currentUserId}
                                    onPress={() => toggleMember(member.userId)}
                                    a11yLabel={`${member.userName} en profite`}
                                />
                            );
                        })}
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    },
);

AddTaskSheet.displayName = 'AddTaskSheet';
export default AddTaskSheet;

const styles = StyleSheet.create({
    content: {
        padding: 20,
        paddingTop: 4,
        paddingBottom: 140,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.3,
        marginBottom: 20,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginBottom: 10,
    },
    sectionHint: {
        fontSize: 13,
        color: colors.secondaryLabel,
        marginTop: -4,
        marginBottom: 12,
    },

    // Empty catalog
    emptyCatalog: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        padding: 16,
        gap: 8,
        marginBottom: 28,
    },
    emptyCatalogText: {
        fontSize: 15,
        lineHeight: 21,
        color: colors.label,
    },
    emptyCatalogButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        minHeight: 44,
        paddingHorizontal: 4,
    },
    emptyCatalogButtonPressed: {
        opacity: 0.5,
    },
    emptyCatalogButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.tint,
    },

    // Task grid
    taskGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 28,
    },
    taskCard: {
        flexBasis: '30%',
        flexGrow: 0,
        flexShrink: 1,
        minWidth: 96,
        alignItems: 'center',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        paddingVertical: 14,
        paddingHorizontal: 8,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    taskCardPressed: {
        backgroundColor: colors.surfacePressed,
    },
    taskCardSelected: {
        backgroundColor: colors.tintSoft,
        borderColor: colors.tint,
    },
    taskEmoji: {
        fontSize: 28,
        marginBottom: 6,
    },
    taskLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.label,
        marginBottom: 2,
        textAlign: 'center',
    },
    taskLabelSelected: {
        color: '#0055CC',
    },
    taskValue: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.secondaryLabel,
        fontVariant: ['tabular-nums'],
    },
    taskValueSelected: {
        color: '#0055CC',
    },

    // Members
    membersRow: {
        flexDirection: 'row',
        gap: 14,
        marginBottom: 28,
        flexWrap: 'wrap',
    },
    memberChip: {
        alignItems: 'center',
        gap: 6,
        width: 60,
    },
    memberChipPressed: {
        opacity: 0.6,
    },
    memberAvatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colors.positiveSoft,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.positiveFill,
    },
    memberAvatarOff: {
        backgroundColor: colors.surfaceMuted,
        borderColor: colors.separator,
        borderStyle: 'dashed',
    },
    memberAvatarText: {
        fontSize: 19,
        fontWeight: '700',
        color: colors.label,
    },
    memberAvatarTextOff: {
        color: colors.tertiaryLabel,
    },
    memberCheck: {
        position: 'absolute',
        right: -3,
        bottom: -3,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.positiveFill,
        borderWidth: 2,
        borderColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memberName: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.label,
    },
    memberNameOff: {
        color: colors.secondaryLabel,
        textDecorationLine: 'line-through',
    },

    // Footer
    footer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: colors.surface,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: colors.separator,
        gap: 8,
    },
    footerHint: {
        fontSize: 13,
        color: colors.secondaryLabel,
        textAlign: 'center',
    },
    submitButton: {
        backgroundColor: colors.ink,
        borderRadius: radius.md,
        minHeight: 52,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButtonPressed: {
        backgroundColor: colors.inkPressed,
    },
    submitButtonDisabled: {
        backgroundColor: colors.surfacePressed,
    },
    submitText: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
        fontVariant: ['tabular-nums'],
    },
    submitTextDisabled: {
        color: colors.tertiaryLabel,
    },
    errorText: {
        fontSize: 14,
        color: colors.negative,
        textAlign: 'center',
    },
});
