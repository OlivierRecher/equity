import React, { forwardRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
} from 'react-native';
import { confirmDestructive, showAlert } from '../../utils/dialog';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Plus, ChevronRight, Trash2 } from 'lucide-react-native';
import { useQueryClient } from '@tanstack/react-query';
import { softDeleteCatalogItem } from '../../services/api';
import { renderSheetBackdrop } from '../ui/SheetBackdrop';
import { colors, radius, sheetStyles, HIT } from '../../theme';
import { formatPoints } from '../../utils/format';
import type { CatalogItemDTO } from '../../types/dashboard';

interface CatalogSheetProps {
    catalog: CatalogItemDTO[];
    groupId: string;
    isAdmin: boolean;
    onAddPress: () => void;
    onItemPress: (item: CatalogItemDTO) => void;
}

const CatalogSheet = forwardRef<BottomSheet, CatalogSheetProps>(
    ({ catalog, groupId, isAdmin, onAddPress, onItemPress }, ref) => {
        const queryClient = useQueryClient();

        const handleDelete = useCallback((item: CatalogItemDTO) => {
            confirmDestructive({
                title: `Retirer « ${item.name} » ?`,
                message: 'Elle disparaîtra du catalogue. Les tâches déjà enregistrées et les soldes ne changent pas.',
                confirmText: 'Retirer',
                onConfirm: async () => {
                    try {
                        await softDeleteCatalogItem(groupId, item.id);
                        queryClient.invalidateQueries({ queryKey: ['dashboard'] });
                    } catch (e) {
                        showAlert('Suppression impossible', (e as Error).message);
                    }
                },
            });
        }, [groupId, queryClient]);

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={['60%', '90%']}
                enableDynamicSizing={false}
                enablePanDownToClose
                backdropComponent={renderSheetBackdrop}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
            >
                <BottomSheetScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.title} accessibilityRole="header">Catalogue</Text>
                    <Text style={styles.subtitle}>
                        Les tâches types de l’espace et leur valeur par défaut.
                    </Text>

                    {catalog.length > 0 && (
                        <View style={styles.group}>
                            {catalog.map((item, index) => (
                                <View
                                    key={item.id}
                                    style={[styles.rowContainer, index < catalog.length - 1 && styles.rowDivider]}
                                >
                                    <Pressable
                                        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                                        onPress={() => onItemPress(item)}
                                        accessibilityRole="button"
                                        accessibilityLabel={`${item.name}, ${formatPoints(item.defaultValue)} points`}
                                        accessibilityHint="Modifier"
                                    >
                                        <Text style={styles.icon}>{item.icon}</Text>
                                        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                                        <Text style={styles.value}>{formatPoints(item.defaultValue)} pts</Text>
                                        <ChevronRight size={18} color={colors.disabled} strokeWidth={2.5} />
                                    </Pressable>
                                    {isAdmin && (
                                        <Pressable
                                            style={({ pressed }) => [styles.deleteIcon, pressed && styles.deleteIconPressed]}
                                            onPress={() => handleDelete(item)}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Retirer ${item.name} du catalogue`}
                                        >
                                            <Trash2 size={18} color={colors.negative} strokeWidth={2.25} />
                                        </Pressable>
                                    )}
                                </View>
                            ))}
                        </View>
                    )}

                    {catalog.length === 0 && (
                        <Text style={styles.emptyText}>
                            Aucune tâche pour l’instant. Ajoute les tâches récurrentes de ton foyer pour les enregistrer en un geste.
                        </Text>
                    )}

                    <Pressable
                        style={({ pressed }) => [styles.addRow, pressed && styles.addRowPressed]}
                        onPress={onAddPress}
                        accessibilityRole="button"
                    >
                        <Plus size={20} color={colors.tint} strokeWidth={2.5} />
                        <Text style={styles.addRowText}>Nouvelle tâche</Text>
                    </Pressable>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    },
);

CatalogSheet.displayName = 'CatalogSheet';
export default CatalogSheet;

const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 48,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.3,
    },
    subtitle: {
        fontSize: 15,
        color: colors.secondaryLabel,
        marginTop: 4,
        marginBottom: 20,
    },
    group: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        overflow: 'hidden',
        marginBottom: 12,
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rowDivider: {
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.disabled,
    },
    row: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingLeft: 16,
        paddingRight: 10,
        gap: 12,
        minHeight: 56,
    },
    rowPressed: {
        backgroundColor: colors.surfacePressed,
    },
    deleteIcon: {
        width: HIT,
        height: HIT,
        marginRight: 4,
        borderRadius: HIT / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteIconPressed: {
        backgroundColor: colors.negativeSoft,
    },
    icon: {
        fontSize: 24,
    },
    name: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
    },
    value: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.secondaryLabel,
        fontVariant: ['tabular-nums'],
    },
    emptyText: {
        fontSize: 15,
        lineHeight: 21,
        color: colors.secondaryLabel,
        marginBottom: 16,
    },
    addRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.md,
        minHeight: 52,
        gap: 8,
        backgroundColor: colors.tintSoft,
    },
    addRowPressed: {
        opacity: 0.7,
    },
    addRowText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.tint,
    },
});
