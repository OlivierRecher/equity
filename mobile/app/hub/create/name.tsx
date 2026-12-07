import React, { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import FlowLayout, { flowText } from '../../../src/components/ui/FlowLayout';
import PrimaryButton from '../../../src/components/ui/PrimaryButton';
import { colors } from '../../../src/theme';

export default function CreateNameScreen() {
    const router = useRouter();
    const [name, setName] = useState('');

    const handleBack = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/hub' as any);
    };

    const handleNext = () => {
        if (!name.trim()) return;
        router.push({
            pathname: '/hub/create/template',
            params: { name: name.trim() },
        });
    };

    return (
        <FlowLayout
            onBack={handleBack}
            step={{ current: 1, total: 3 }}
            footer={<PrimaryButton label="Continuer" onPress={handleNext} disabled={!name.trim()} />}
        >
            <Text style={flowText.question} accessibilityRole="header">
                Comment s’appelle{'\n'}cet espace ?
            </Text>
            <TextInput
                style={flowText.input}
                value={name}
                onChangeText={setName}
                placeholder="Ex. Coloc Rue de la Paix"
                placeholderTextColor={colors.placeholder}
                autoFocus
                autoCapitalize="words"
                returnKeyType="next"
                maxLength={40}
                onSubmitEditing={handleNext}
                accessibilityLabel="Nom de l’espace"
            />
        </FlowLayout>
    );
}
