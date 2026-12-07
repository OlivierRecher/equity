import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Circle } from 'lucide-react-native';
import { useAuth } from '../../src/context/AuthContext';
import FlowLayout, { flowText } from '../../src/components/ui/FlowLayout';
import PrimaryButton from '../../src/components/ui/PrimaryButton';
import FormField from '../../src/components/ui/FormField';
import { colors, HIT } from '../../src/theme';

// Mirrors server/src/interface/http/validation/schemas.ts
const PASSWORD_RULES = [
    { label: '8 caractères', test: (p: string) => p.length >= 8 },
    { label: '1 majuscule', test: (p: string) => /[A-Z]/.test(p) },
    { label: '1 chiffre', test: (p: string) => /[0-9]/.test(p) },
];

export default function RegisterScreen() {
    const router = useRouter();
    const { register } = useAuth();
    const emailRef = useRef<TextInput>(null);
    const passwordRef = useRef<TextInput>(null);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const goToLogin = () => {
        if (router.canGoBack()) router.back();
        else router.replace('/auth/login');
    };

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password) {
            setError('Remplis ton prénom, ton email et un mot de passe.');
            return;
        }

        const missing = PASSWORD_RULES.filter((r) => !r.test(password)).map((r) => r.label);
        if (missing.length > 0) {
            setError(`Le mot de passe doit contenir au moins : ${missing.join(', ')}.`);
            return;
        }

        setError('');
        setLoading(true);

        try {
            await register(name.trim(), email.trim().toLowerCase(), password);
        } catch (e) {
            setError((e as Error).message || 'Inscription impossible. Réessaie.');
        } finally {
            setLoading(false);
        }
    };

    const clearError = () => { if (error) setError(''); };

    return (
        <FlowLayout
            onBack={goToLogin}
            footer={
                <>
                    <PrimaryButton label="Créer mon compte" onPress={handleRegister} loading={loading} />
                    <Pressable style={styles.linkButton} onPress={goToLogin} accessibilityRole="link">
                        <Text style={styles.linkText}>
                            Déjà un compte ?{' '}
                            <Text style={styles.linkTextBold}>Se connecter</Text>
                        </Text>
                    </Pressable>
                </>
            }
        >
            <View style={styles.header}>
                <Text style={flowText.question} accessibilityRole="header">Créer un{'\n'}compte.</Text>
                <Text style={styles.subtitle}>
                    Rejoins ta coloc en quelques secondes.
                </Text>
            </View>

            <View style={styles.form}>
                <FormField
                    label="Prénom"
                    value={name}
                    onChangeText={(t) => { setName(t); clearError(); }}
                    placeholder="Alice"
                    autoCapitalize="words"
                    autoComplete="given-name"
                    textContentType="givenName"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    submitBehavior="submit"
                />
                <FormField
                    ref={emailRef}
                    label="Email"
                    value={email}
                    onChangeText={(t) => { setEmail(t); clearError(); }}
                    placeholder="alice@exemple.fr"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    submitBehavior="submit"
                />
                <View style={styles.passwordGroup}>
                    <FormField
                        ref={passwordRef}
                        label="Mot de passe"
                        value={password}
                        onChangeText={(t) => { setPassword(t); clearError(); }}
                        placeholder="8 caractères minimum"
                        secureTextEntry
                        autoComplete="new-password"
                        textContentType="newPassword"
                        returnKeyType="go"
                        onSubmitEditing={handleRegister}
                    />
                    <View style={styles.rules} accessibilityLabel="Règles du mot de passe">
                        {PASSWORD_RULES.map((rule) => {
                            const ok = rule.test(password);
                            return (
                                <View
                                    key={rule.label}
                                    style={styles.rule}
                                    accessible
                                    accessibilityLabel={`${rule.label} : ${ok ? 'respecté' : 'manquant'}`}
                                >
                                    {ok ? (
                                        <Check size={14} color={colors.positive} strokeWidth={3} />
                                    ) : (
                                        <Circle size={12} color={colors.tertiaryLabel} strokeWidth={2.5} />
                                    )}
                                    <Text style={[styles.hint, ok && styles.hintOk]}>{rule.label}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {error ? (
                    <Text style={flowText.error} accessibilityLiveRegion="polite">{error}</Text>
                ) : null}
            </View>
        </FlowLayout>
    );
}

const styles = StyleSheet.create({
    header: {
        gap: 8,
    },
    subtitle: {
        fontSize: 17,
        lineHeight: 24,
        color: colors.secondaryLabel,
    },
    form: {
        gap: 20,
    },
    passwordGroup: {
        gap: 6,
    },
    rules: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
        marginLeft: 4,
    },
    rule: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    hint: {
        fontSize: 13,
        color: colors.secondaryLabel,
    },
    hintOk: {
        color: colors.positive,
        fontWeight: '600',
    },
    linkButton: {
        minHeight: HIT,
        justifyContent: 'center',
        alignItems: 'center',
    },
    linkText: {
        fontSize: 15,
        color: colors.secondaryLabel,
    },
    linkTextBold: {
        fontWeight: '700',
        color: colors.label,
    },
});
