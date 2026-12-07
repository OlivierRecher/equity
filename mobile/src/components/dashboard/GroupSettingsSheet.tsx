import React, { forwardRef, useState, useCallback } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { confirmDestructive, shareText, showAlert } from '../../utils/dialog';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Copy, Trash2, Check, Share2, UserMinus } from 'lucide-react-native';
import { useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import {
    updateGroupName,
    removeGroupMember,
    deleteGroup,
} from '../../services/api';
import { renderSheetBackdrop } from '../ui/SheetBackdrop';
import SheetTextInput from '../ui/SheetTextInput';
import { colors, radius, sheetStyles, sheetKeyboardProps, HIT } from '../../theme';
import { initial } from '../../utils/format';
import { haptics } from '../../utils/haptics';
import type { GroupMemberDTO } from '../../types/dashboard';

interface GroupSettingsSheetProps {
    groupId: string;
    groupName: string;
    groupCode: string;
    members: GroupMemberDTO[];
    currentUserId: string;
    isAdmin: boolean;
    onDeleted: () => void;
}

const GroupSettingsSheet = forwardRef<BottomSheet, GroupSettingsSheetProps>(
    ({ groupId, groupName, groupCode, members, currentUserId, isAdmin, onDeleted }, ref) => {
        const queryClient = useQueryClient();
        const [name, setName] = useState(groupName);
        const [isSavingName, setIsSavingName] = useState(false);
        const [nameSaved, setNameSaved] = useState(false);
        const [codeCopied, setCodeCopied] = useState(false);

        // Sync name when groupName prop changes
        React.useEffect(() => { setName(groupName); }, [groupName]);

        const handleSaveName = useCallback(async () => {
            const trimmed = name.trim();
            if (!trimmed) {
                setName(groupName);
                return;
            }
            if (trimmed === groupName) return;
            setIsSavingName(true);
            try {
                await updateGroupName(groupId, trimmed);
                queryClient.invalidateQueries({ queryKey: ['userSpaces'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                setNameSaved(true);
                setTimeout(() => setNameSaved(false), 2000);
            } catch (e) {
                setName(groupName);
                showAlert('Renommage impossible', (e as Error).message);
            } finally {
                setIsSavingName(false);
            }
        }, [name, groupId, groupName, queryClient]);

        const handleCopyCode = useCallback(async () => {
            await Clipboard.setStringAsync(groupCode);
            haptics.success();
            setCodeCopied(true);
            setTimeout(() => setCodeCopied(false), 2000);
        }, [groupCode]);

        const handleShareCode = useCallback(() => {
            void shareText(`Rejoins « ${groupName} » sur Equity avec le code : ${groupCode}`);
        }, [groupName, groupCode]);

        const handleRemoveMember = useCallback((member: GroupMemberDTO) => {
            confirmDestructive({
                title: `Retirer ${member.userName} ?`,
                message: 'Cette personne n’aura plus accès à l’espace. Son historique de tâches est conservé.',
                confirmText: 'Retirer',
                onConfirm: async () => {
                    try {
                        await removeGroupMember(groupId, member.userId);
                        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                        queryClient.invalidateQueries({ queryKey: ['userSpaces'] });
                    } catch (e) {
                        showAlert('Action impossible', (e as Error).message);
                    }
                },
            });
        }, [groupId, queryClient]);

        const handleDeleteGroup = useCallback(() => {
            confirmDestructive({
                title: `Supprimer « ${groupName} » ?`,
                message: 'L’espace, son catalogue et tout l’historique seront définitivement supprimés pour tous les membres.',
                confirmText: 'Supprimer définitivement',
                onConfirm: async () => {
                    try {
                        await deleteGroup(groupId);
                        queryClient.invalidateQueries({ queryKey: ['userSpaces'] });
                        onDeleted();
                    } catch (e) {
                        showAlert('Suppression impossible', (e as Error).message);
                    }
                },
            });
        }, [groupId, groupName, queryClient, onDeleted]);

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={['80%', '95%']}
                enableDynamicSizing={false}
                enablePanDownToClose
                {...sheetKeyboardProps}
                backdropComponent={renderSheetBackdrop}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
            >
                <BottomSheetScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title} accessibilityRole="header">Réglages de l’espace</Text>

                    {/* Group Name */}
                    <Text style={styles.sectionLabel}>Nom</Text>
                    {isAdmin ? (
                        <View style={styles.nameRow}>
                            <SheetTextInput
                                style={styles.nameInput}
                                value={name}
                                onChangeText={setName}
                                onBlur={handleSaveName}
                                onSubmitEditing={handleSaveName}
                                returnKeyType="done"
                                maxLength={40}
                                accessibilityLabel="Nom de l’espace"
                            />
                            <View style={styles.nameStatus}>
                                {isSavingName && <ActivityIndicator size="small" color={colors.secondaryLabel} />}
                                {!isSavingName && nameSaved && <Check size={20} color={colors.positive} strokeWidth={2.75} />}
                            </View>
                        </View>
                    ) : (
                        <View style={styles.readonlyField}>
                            <Text style={styles.readonlyText}>{groupName}</Text>
                        </View>
                    )}

                    {/* Invite Code */}
                    <Text style={styles.sectionLabel}>Inviter quelqu’un</Text>
                    <View style={styles.codeCard}>
                        <Text style={styles.codeText} selectable accessibilityLabel={`Code d’invitation ${groupCode.split('').join(' ')}`}>
                            {groupCode}
                        </Text>
                        <View style={styles.codeActions}>
                            <Pressable
                                style={({ pressed }) => [styles.codeAction, pressed && styles.codeActionPressed]}
                                onPress={handleCopyCode}
                                accessibilityRole="button"
                                accessibilityLabel={codeCopied ? 'Code copié' : 'Copier le code'}
                            >
                                {codeCopied ? (
                                    <Check size={20} color={colors.positive} strokeWidth={2.75} />
                                ) : (
                                    <Copy size={20} color={colors.label} strokeWidth={2.25} />
                                )}
                            </Pressable>
                            <Pressable
                                style={({ pressed }) => [styles.codeAction, pressed && styles.codeActionPressed]}
                                onPress={handleShareCode}
                                accessibilityRole="button"
                                accessibilityLabel="Partager le code"
                            >
                                <Share2 size={20} color={colors.label} strokeWidth={2.25} />
                            </Pressable>
                        </View>
                    </View>

                    {/* Members */}
                    <Text style={styles.sectionLabel}>Membres · {members.length}</Text>
                    <View style={styles.membersList}>
                        {members.map((member, index) => {
                            const isMe = member.userId === currentUserId;
                            return (
                                <View
                                    key={member.userId}
                                    style={[styles.memberRow, index < members.length - 1 && styles.memberDivider]}
                                >
                                    <View style={styles.memberAvatar}>
                                        <Text style={styles.memberAvatarText}>{initial(member.userName)}</Text>
                                    </View>
                                    <View style={styles.memberInfo}>
                                        <Text style={styles.memberName} numberOfLines={1}>
                                            {member.userName}
                                            {isMe ? <Text style={styles.memberMe}>  (toi)</Text> : null}
                                        </Text>
                                        <Text style={styles.memberRole}>
                                            {member.role === 'ADMIN' ? 'Admin' : 'Membre'}
                                        </Text>
                                    </View>
                                    {isAdmin && !isMe && (
                                        <Pressable
                                            onPress={() => handleRemoveMember(member)}
                                            style={({ pressed }) => [styles.removeButton, pressed && styles.removeButtonPressed]}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Retirer ${member.userName} de l’espace`}
                                        >
                                            <UserMinus size={20} color={colors.negative} strokeWidth={2.25} />
                                        </Pressable>
                                    )}
                                </View>
                            );
                        })}
                    </View>

                    {/* Delete Group */}
                    {isAdmin && (
                        <Pressable
                            style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
                            onPress={handleDeleteGroup}
                            accessibilityRole="button"
                        >
                            <Trash2 size={18} color={colors.negative} strokeWidth={2.25} />
                            <Text style={styles.deleteButtonText}>Supprimer l’espace</Text>
                        </Pressable>
                    )}
                </BottomSheetScrollView>
            </BottomSheet>
        );
    },
);

GroupSettingsSheet.displayName = 'GroupSettingsSheet';
export default GroupSettingsSheet;

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 60,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.3,
        marginBottom: 4,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginTop: 24,
        marginBottom: 8,
        marginLeft: 4,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        paddingRight: 12,
    },
    nameInput: {
        flex: 1,
        fontSize: 17,
        fontWeight: '600',
        color: colors.label,
        paddingHorizontal: 16,
        height: 52,
    },
    nameStatus: {
        width: 24,
        alignItems: 'center',
    },
    readonlyField: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        paddingHorizontal: 16,
        minHeight: 52,
        justifyContent: 'center',
    },
    readonlyText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.label,
    },
    codeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        paddingLeft: 16,
        paddingRight: 6,
        paddingVertical: 6,
    },
    codeText: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: 4,
        fontVariant: ['tabular-nums'],
    },
    codeActions: {
        flexDirection: 'row',
        gap: 4,
    },
    codeAction: {
        width: HIT,
        height: HIT,
        borderRadius: HIT / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    codeActionPressed: {
        backgroundColor: colors.surfacePressed,
    },
    membersList: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        overflow: 'hidden',
    },
    memberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingLeft: 14,
        paddingRight: 6,
        gap: 12,
        minHeight: 60,
    },
    memberDivider: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.disabled,
    },
    memberAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memberAvatarText: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.label,
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
    },
    memberMe: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.secondaryLabel,
    },
    memberRole: {
        fontSize: 13,
        color: colors.secondaryLabel,
    },
    removeButton: {
        width: HIT,
        height: HIT,
        borderRadius: HIT / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeButtonPressed: {
        backgroundColor: colors.negativeSoft,
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 36,
        backgroundColor: colors.negativeSoft,
        borderRadius: radius.md,
        minHeight: 52,
    },
    deleteButtonPressed: {
        backgroundColor: colors.negativeSoftPressed,
    },
    deleteButtonText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.negative,
    },
});
