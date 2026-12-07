import React, { useState } from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { joinSpace } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import FlowLayout, { flowText } from '../../src/components/ui/FlowLayout';
import PrimaryButton from '../../src/components/ui/PrimaryButton';
import { colors } from '../../src/theme';
import { haptics } from '../../src/utils/haptics';

const CODE_LENGTH = 6;

export default function JoinScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { switchGroup } = useAuth();

    const [joinCode, setJoinCode] = useState('');
    const [joinLoading, setJoinLoading] = useState(false);
    const [error, setError] = useState('');

    const code = joinCode.trim().toUpperCase();
    const isComplete = code.length === CODE_LENGTH;

    const handleBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/hub' as any);
    };

    const handleJoin = async () => {
        if (!isComplete || joinLoading) return;
        setError('');
        setJoinLoading(true);
        try {
            const result = await joinSpace({ code });
            await switchGroup(result.groupId);
            haptics.success();
            queryClient.invalidateQueries({ queryKey: ['userSpaces'] });
            router.replace('/(tabs)');
        } catch (e) {
            haptics.warning();
            const message = (e as Error).message ?? '';
            // EntityNotFoundError comes back in English from the API
            setError(
                !message || /not found/i.test(message)
                    ? 'Aucun espace ne correspond à ce code. Vérifie-le auprès de la personne qui t’a invité.'
                    : message,
            );
        } finally {
            setJoinLoading(false);
        }
    };

    return (
        <FlowLayout
            onBack={handleBack}
            footer={
                <PrimaryButton
                    label="Rejoindre l’espace"
                    onPress={handleJoin}
                    disabled={!isComplete}
                    loading={joinLoading}
                />
            }
        >
            <Text style={flowText.question} accessibilityRole="header">
                Quel est le code{'\n'}d’invitation ?
            </Text>
            <Text style={flowText.lead}>
                Demande-le à un membre de l’espace : il le trouve dans les réglages.
            </Text>
            <TextInput
                style={[flowText.input, styles.codeInput, error ? styles.codeInputError : null]}
                value={joinCode}
                onChangeText={(t) => {
                    setJoinCode(t.toUpperCase());
                    if (error) setError('');
                }}
                placeholder="ABC123"
                placeholderTextColor={colors.disabled}
                autoFocus
                autoCapitalize="characters"
                autoCorrect={false}
                autoComplete="off"
                maxLength={CODE_LENGTH}
                returnKeyType="join"
                onSubmitEditing={handleJoin}
                accessibilityLabel="Code d’invitation à 6 caractères"
            />
            {error ? (
                <Text style={flowText.error} accessibilityLiveRegion="polite">{error}</Text>
            ) : null}
        </FlowLayout>
    );
}

const styles = StyleSheet.create({
    codeInput: {
        fontSize: 28,
        fontWeight: '700',
        letterSpacing: 8,
        textAlign: 'center',
        fontVariant: ['tabular-nums'],
    },
    codeInputError: {
        borderBottomColor: colors.negative,
    },
});
