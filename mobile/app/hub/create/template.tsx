import React, { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';
import { Home, Users, Sparkles, Check, type LucideIcon } from 'lucide-react-native';
import { showAlert } from '../../../src/utils/dialog';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { createSpace } from '../../../src/services/api';
import { useAuth } from '../../../src/context/AuthContext';
import FlowLayout, { flowText } from '../../../src/components/ui/FlowLayout';
import PrimaryButton from '../../../src/components/ui/PrimaryButton';
import { colors, radius } from '../../../src/theme';
import { haptics } from '../../../src/utils/haptics';

type TemplateOption = 'coloc' | 'family' | 'custom';

const TEMPLATES: { key: TemplateOption; Icon: LucideIcon; label: string; desc: string }[] = [
    { key: 'coloc', Icon: Home, label: 'Colocation', desc: 'Vaisselle, ménage, poubelles…' },
    { key: 'family', Icon: Users, label: 'Famille', desc: 'Repas, courses, jardinage…' },
    { key: 'custom', Icon: Sparkles, label: 'Vide', desc: 'Tu ajouteras tes tâches toi-même' },
];

export default function CreateTemplateScreen() {
    const router = useRouter();
    const { name } = useLocalSearchParams<{ name: string }>();
    const { switchGroup } = useAuth();

    const [selected, setSelected] = useState<TemplateOption | null>(null);
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!selected || !name) return;
        setLoading(true);
        try {
            const result = await createSpace({
                name,
                template: selected,
            });
            await switchGroup(result.id);
            haptics.success();
            router.replace({
                pathname: '/hub/create/invite',
                params: { code: result.code, spaceName: result.name, spaceId: result.id },
            });
        } catch (e) {
            showAlert('Création impossible', (e as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <FlowLayout
            onBack={() => router.back()}
            step={{ current: 2, total: 3 }}
            footer={
                <PrimaryButton
                    label="Créer l’espace"
                    onPress={handleCreate}
                    disabled={!selected}
                    loading={loading}
                />
            }
        >
            <Text style={flowText.question} accessibilityRole="header">
                Par quoi{'\n'}commencer ?
            </Text>
            <Text style={flowText.lead}>
                Un modèle pré-remplit le catalogue. Tu pourras tout modifier ensuite.
            </Text>

            <View style={styles.options} accessibilityRole="radiogroup">
                {TEMPLATES.map(({ key, Icon, label, desc }) => {
                    const isSelected = selected === key;
                    return (
                        <Pressable
                            key={key}
                            style={({ pressed }) => [
                                styles.option,
                                pressed && !isSelected && styles.optionPressed,
                                isSelected && styles.optionSelected,
                            ]}
                            onPress={() => {
                                haptics.selection();
                                setSelected(key);
                            }}
                            accessibilityRole="radio"
                            aria-checked={isSelected}
                            accessibilityLabel={`${label}. ${desc}`}
                        >
                            <View style={[styles.optionIcon, isSelected && styles.optionIconSelected]}>
                                <Icon size={24} color={isSelected ? colors.onInk : colors.label} strokeWidth={2} />
                            </View>
                            <View style={styles.optionInfo}>
                                <Text style={styles.optionLabel}>{label}</Text>
                                <Text style={styles.optionDesc}>{desc}</Text>
                            </View>
                            <View style={[styles.radio, isSelected && styles.radioSelected]}>
                                {isSelected && <Check size={14} color={colors.onInk} strokeWidth={3.5} />}
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </FlowLayout>
    );
}

const styles = StyleSheet.create({
    options: {
        gap: 12,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: radius.lg,
        backgroundColor: colors.surfaceMuted,
        borderWidth: 2,
        borderColor: 'transparent',
        gap: 14,
    },
    optionPressed: {
        backgroundColor: colors.surfacePressed,
    },
    optionSelected: {
        backgroundColor: colors.surface,
        borderColor: colors.ink,
    },
    optionIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionIconSelected: {
        backgroundColor: colors.ink,
    },
    optionInfo: {
        flex: 1,
        gap: 2,
    },
    optionLabel: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.label,
    },
    optionDesc: {
        fontSize: 14,
        color: colors.secondaryLabel,
    },
    radio: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: colors.disabled,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioSelected: {
        backgroundColor: colors.ink,
        borderColor: colors.ink,
    },
});
