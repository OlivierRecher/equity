import React, { forwardRef, useCallback, useMemo, useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createCatalogItem, updateCatalogItem } from '../../services/api';
import { renderSheetBackdrop } from '../ui/SheetBackdrop';
import SheetTextInput from '../ui/SheetTextInput';
import { colors, radius, sheetStyles, sheetKeyboardProps, HIT } from '../../theme';
import { haptics } from '../../utils/haptics';
import type { CatalogItemDTO } from '../../types/dashboard';
import { Minus, Plus } from 'lucide-react-native';

/** Predefined icons for MVP icon picker */
const ICON_OPTIONS = [
    '🧹', '🗑️', '🍽️', '🛒', '🧽', '🍳', '🌿', '🧺', '🚿', '🐕',
    '🧼', '🛏️', '🪣', '🚗', '📦', '✂️', '🧲', '💡', '🔧', '🪴',
];

const STEP = 5;
const MIN_POINTS = 5;
const MAX_POINTS = 995;

interface CatalogFormSheetProps {
    groupId: string;
    /** If set → edit mode; null → create mode */
    editItem: CatalogItemDTO | null;
    onClose: () => void;
}

const CatalogFormSheet = forwardRef<BottomSheet, CatalogFormSheetProps>(
    ({ groupId, editItem, onClose }, ref) => {
        const queryClient = useQueryClient();
        const isEditMode = editItem !== null;

        const [name, setName] = useState('');
        const [points, setPoints] = useState(10);
        const [icon, setIcon] = useState('🧹');
        const [showIconPicker, setShowIconPicker] = useState(false);

        // Reset form when editItem changes
        useEffect(() => {
            if (editItem) {
                setName(editItem.name);
                setPoints(editItem.defaultValue);
                setIcon(editItem.icon);
            } else {
                setName('');
                setPoints(10);
                setIcon(ICON_OPTIONS[0]);
            }
            setShowIconPicker(false);
        }, [editItem]);

        const snapPoints = useMemo(() => ['75%', '95%'], []);

        const onSuccess = () => {
            haptics.success();
            queryClient.invalidateQueries({ queryKey: ['dashboard', groupId] });
            onClose();
        };

        const createMutation = useMutation({
            mutationFn: () =>
                createCatalogItem(groupId, { name: name.trim(), defaultValue: points, icon }),
            onSuccess,
        });

        const updateMutation = useMutation({
            mutationFn: () => {
                if (!editItem) throw new Error('Aucune tâche à modifier');
                return updateCatalogItem(groupId, editItem.id, {
                    name: name.trim(),
                    defaultValue: points,
                    icon,
                });
            },
            onSuccess,
        });

        const mutation = isEditMode ? updateMutation : createMutation;
        const canSubmit = name.trim().length > 0 && points > 0 && !mutation.isPending;

        const incrementPoints = useCallback(() => {
            haptics.selection();
            setPoints((p) => Math.min(MAX_POINTS, p + STEP));
        }, []);
        const decrementPoints = useCallback(() => {
            haptics.selection();
            setPoints((p) => Math.max(MIN_POINTS, p - STEP));
        }, []);

        const selectIcon = useCallback((emoji: string) => {
            haptics.selection();
            setIcon(emoji);
            setShowIconPicker(false);
        }, []);

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={snapPoints}
                enableDynamicSizing={false}
                enablePanDownToClose
                {...sheetKeyboardProps}
                backdropComponent={renderSheetBackdrop}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
            >
                <BottomSheetScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    {/* Title */}
                    <Text style={styles.title} accessibilityRole="header">
                        {isEditMode ? 'Modifier la tâche' : 'Nouvelle tâche'}
                    </Text>

                    {/* Name row: emoji button + text input */}
                    <Text style={styles.label} nativeID="catalog-name-label">Nom</Text>
                    <View style={styles.nameRow}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.iconButton,
                                (pressed || showIconPicker) && styles.iconButtonActive,
                            ]}
                            onPress={() => setShowIconPicker((v) => !v)}
                            accessibilityRole="button"
                            accessibilityLabel={`Icône ${icon}. Changer l’icône`}
                            aria-expanded={showIconPicker}
                        >
                            <Text style={styles.iconButtonEmoji}>{icon}</Text>
                        </Pressable>
                        <SheetTextInput
                            style={styles.nameInput}
                            value={name}
                            onChangeText={setName}
                            placeholder="Ex. Jardinage"
                            placeholderTextColor={colors.placeholder}
                            autoCapitalize="sentences"
                            returnKeyType="done"
                            maxLength={40}
                            accessibilityLabelledBy="catalog-name-label"
                            accessibilityLabel="Nom de la tâche"
                        />
                    </View>

                    {/* Inline icon picker */}
                    {showIconPicker && (
                        <View style={styles.pickerGrid} accessibilityRole="radiogroup" accessibilityLabel="Choisir une icône">
                            {ICON_OPTIONS.map((emoji) => {
                                const isSelected = icon === emoji;
                                return (
                                    <Pressable
                                        key={emoji}
                                        style={({ pressed }) => [
                                            styles.pickerItem,
                                            pressed && styles.pickerItemPressed,
                                            isSelected && styles.pickerItemSelected,
                                        ]}
                                        onPress={() => selectIcon(emoji)}
                                        accessibilityRole="radio"
                                        aria-checked={isSelected}
                                        accessibilityLabel={emoji}
                                    >
                                        <Text style={styles.pickerEmoji}>{emoji}</Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    )}

                    {/* Points Stepper */}
                    <Text style={styles.label}>Valeur</Text>
                    <View
                        style={styles.stepperContainer}
                        accessible
                        accessibilityRole="adjustable"
                        accessibilityLabel="Points"
                        accessibilityValue={{ text: `${points} points` }}
                        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
                        onAccessibilityAction={(e) => {
                            if (e.nativeEvent.actionName === 'increment') incrementPoints();
                            if (e.nativeEvent.actionName === 'decrement') decrementPoints();
                        }}
                    >
                        <Pressable
                            style={({ pressed }) => [styles.stepperButton, pressed && styles.stepperPressed]}
                            onPress={decrementPoints}
                            disabled={points <= MIN_POINTS}
                            accessibilityLabel="Moins 5 points"
                        >
                            <Minus size={22} color={points <= MIN_POINTS ? colors.disabled : colors.label} strokeWidth={2.75} />
                        </Pressable>

                        <View style={styles.stepperValue}>
                            <Text style={styles.stepperValueText}>{points}</Text>
                            <Text style={styles.stepperSuffix}>pts</Text>
                        </View>

                        <Pressable
                            style={({ pressed }) => [styles.stepperButton, pressed && styles.stepperPressed]}
                            onPress={incrementPoints}
                            disabled={points >= MAX_POINTS}
                            accessibilityLabel="Plus 5 points"
                        >
                            <Plus size={22} color={points >= MAX_POINTS ? colors.disabled : colors.label} strokeWidth={2.75} />
                        </Pressable>
                    </View>
                    <Text style={styles.helper}>
                        Plus une tâche est longue ou pénible, plus elle vaut de points.
                    </Text>

                    {/* Submit Button */}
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
                                {isEditMode ? 'Enregistrer' : 'Ajouter au catalogue'}
                            </Text>
                        )}
                    </Pressable>

                    {mutation.isError && (
                        <Text style={styles.errorText} accessibilityLiveRegion="polite">
                            {mutation.error?.message || 'Une erreur est survenue. Réessaie.'}
                        </Text>
                    )}
                </BottomSheetScrollView>
            </BottomSheet>
        );
    },
);

CatalogFormSheet.displayName = 'CatalogFormSheet';
export default CatalogFormSheet;

const styles = StyleSheet.create({
    content: {
        padding: 20,
        paddingTop: 4,
        paddingBottom: 48,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.3,
        marginBottom: 24,
    },

    // Labels
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginBottom: 10,
    },

    // Name row (emoji button + input on same line)
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    iconButton: {
        width: 54,
        height: 54,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceMuted,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    iconButtonActive: {
        borderColor: colors.tint,
        backgroundColor: colors.tintSoft,
    },
    iconButtonEmoji: {
        fontSize: 26,
    },
    nameInput: {
        flex: 1,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        paddingHorizontal: 16,
        height: 54,
        fontSize: 17,
        fontWeight: '500',
        color: colors.label,
    },

    // Picker
    pickerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        padding: 12,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        marginBottom: 12,
    },
    pickerItem: {
        width: HIT + 4,
        height: HIT + 4,
        borderRadius: 12,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    pickerItemPressed: {
        backgroundColor: colors.surfacePressed,
    },
    pickerItemSelected: {
        backgroundColor: colors.tintSoft,
        borderColor: colors.tint,
    },
    pickerEmoji: {
        fontSize: 24,
    },

    // Stepper
    stepperContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        padding: 8,
        marginTop: 12,
    },
    stepperButton: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepperPressed: {
        backgroundColor: colors.surfacePressed,
    },
    stepperValue: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
    },
    stepperValueText: {
        fontSize: 40,
        fontWeight: '800',
        color: colors.label,
        fontVariant: ['tabular-nums'],
    },
    stepperSuffix: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.secondaryLabel,
    },
    helper: {
        fontSize: 13,
        color: colors.secondaryLabel,
        marginTop: 8,
        marginBottom: 32,
        marginLeft: 4,
    },

    // Submit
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
    },
    submitTextDisabled: {
        color: colors.tertiaryLabel,
    },
    errorText: {
        fontSize: 14,
        color: colors.negative,
        textAlign: 'center',
        marginTop: 12,
    },
});
