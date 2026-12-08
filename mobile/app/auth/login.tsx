import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import FlowLayout, { flowText } from '../../src/components/ui/FlowLayout';
import PrimaryButton from '../../src/components/ui/PrimaryButton';
import FormField from '../../src/components/ui/FormField';
import { colors, HIT } from '../../src/theme';

export default function LoginScreen() {
    const router = useRouter();
    const { login } = useAuth();
    const passwordRef = useRef<TextInput>(null);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            setError('Saisis ton email et ton mot de passe.');
            return;
        }

        setError('');
        setLoading(true);

        try {
            await login(email.trim().toLowerCase(), password);
        } catch (e) {
            setError((e as Error).message || 'Connexion impossible. Vérifie tes identifiants.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <FlowLayout
            footer={
                <>
                    <PrimaryButton label="Se connecter" onPress={handleLogin} loading={loading} />
                    <Pressable
                        style={styles.linkButton}
                        onPress={() => router.push('/auth/register')}
                        accessibilityRole="link"
                    >
                        <Text style={styles.linkText}>
                            Pas encore de compte ?{' '}
                            <Text style={styles.linkTextBold}>Créer un compte</Text>
                        </Text>
                    </Pressable>
                </>
            }
        >
            <View style={styles.header}>
                <Image
                    source={require('../../assets/brand/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                    accessibilityLabel="Equity"
                />
                <Text style={flowText.question} accessibilityRole="header">Bienvenue.</Text>
                <Text style={styles.subtitle}>
                    Connecte-toi pour retrouver tes espaces.
                </Text>
            </View>

            <View style={styles.form}>
                <FormField
                    label="Email"
                    value={email}
                    onChangeText={(t) => { setEmail(t); if (error) setError(''); }}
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
                <FormField
                    ref={passwordRef}
                    label="Mot de passe"
                    value={password}
                    onChangeText={(t) => { setPassword(t); if (error) setError(''); }}
                    placeholder="••••••••"
                    secureTextEntry
                    autoComplete="current-password"
                    textContentType="password"
                    returnKeyType="go"
                    onSubmitEditing={handleLogin}
                />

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
    logo: {
        width: 68,
        height: 48,
        marginBottom: 16,
        tintColor: colors.label,
    },
    subtitle: {
        fontSize: 17,
        lineHeight: 24,
        color: colors.secondaryLabel,
    },
    form: {
        gap: 20,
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
