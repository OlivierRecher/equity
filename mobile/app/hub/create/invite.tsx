import React, { useState } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Share2, Copy, Check } from 'lucide-react-native';
import { shareText } from '../../../src/utils/dialog';
import FlowLayout, { flowText } from '../../../src/components/ui/FlowLayout';
import PrimaryButton from '../../../src/components/ui/PrimaryButton';
import { colors, radius } from '../../../src/theme';
import { haptics } from '../../../src/utils/haptics';

export default function CreateInviteScreen() {
    const router = useRouter();
    const { code, spaceName } = useLocalSearchParams<{ code: string; spaceName: string; spaceId: string }>();
    const [copied, setCopied] = useState(false);

    const handleShare = async () => {
        await shareText(`Rejoins « ${spaceName} » sur Equity avec le code : ${code}`);
    };

    const handleCopy = async () => {
        await Clipboard.setStringAsync(code ?? '');
        haptics.success();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDone = () => {
        // Navigate to dashboard (group already switched in previous step)
        router.replace('/(tabs)');
    };

    return (
        <FlowLayout
            step={{ current: 3, total: 3 }}
            footer={
                <>
                    <PrimaryButton
                        label="Partager le code"
                        onPress={handleShare}
                        icon={<Share2 size={20} color={colors.onInk} strokeWidth={2.25} />}
                    />
                    <PrimaryButton label="Aller à l’espace" onPress={handleDone} variant="secondary" />
                </>
            }
        >
            <Text style={flowText.question} accessibilityRole="header">
                {spaceName ? `« ${spaceName} »\nest prêt !` : 'Ton espace\nest prêt !'}
            </Text>
            <Text style={flowText.lead}>
                Partage ce code à tes colocataires ou ta famille pour qu’ils rejoignent l’espace.
            </Text>

            <Pressable
                style={({ pressed }) => [styles.codeCard, pressed && styles.codeCardPressed]}
                onPress={handleCopy}
                accessibilityRole="button"
                accessibilityLabel={`Code d’invitation ${(code ?? '').split('').join(' ')}. ${copied ? 'Copié' : 'Toucher pour copier'}`}
            >
                <Text style={styles.codeText} selectable>{code}</Text>
                <View style={styles.copyHint}>
                    {copied ? (
                        <Check size={16} color={colors.positive} strokeWidth={2.75} />
                    ) : (
                        <Copy size={16} color={colors.secondaryLabel} strokeWidth={2.25} />
                    )}
                    <Text style={[styles.copyHintText, copied && styles.copyHintTextDone]}>
                        {copied ? 'Copié' : 'Toucher pour copier'}
                    </Text>
                </View>
            </Pressable>
        </FlowLayout>
    );
}

const styles = StyleSheet.create({
    codeCard: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.xl,
        paddingVertical: 28,
        alignItems: 'center',
        gap: 12,
    },
    codeCardPressed: {
        backgroundColor: colors.surfacePressed,
    },
    codeText: {
        fontSize: 40,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: 8,
        fontVariant: ['tabular-nums'],
    },
    copyHint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    copyHintText: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.secondaryLabel,
    },
    copyHintTextDone: {
        color: colors.positive,
    },
});
