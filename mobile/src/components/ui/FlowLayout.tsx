import React from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackButton from './BackButton';
import { colors } from '../../theme';

interface FlowLayoutProps {
    onBack?: () => void;
    /** e.g. { current: 1, total: 3 } */
    step?: { current: number; total: number };
    children: React.ReactNode;
    footer: React.ReactNode;
}

/**
 * Shared shell for single-question screens (auth, space creation, join):
 * safe-area aware, keyboard aware, CTA pinned to the bottom.
 */
export default function FlowLayout({ onBack, step, children, footer }: Readonly<FlowLayoutProps>) {
    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.header}>
                    {onBack ? <BackButton onPress={onBack} /> : <View />}
                    {step && (
                        <View
                            style={styles.step}
                            accessible
                            accessibilityLabel={`Étape ${step.current} sur ${step.total}`}
                        >
                            <View style={styles.stepBars}>
                                {Array.from({ length: step.total }, (_, i) => (
                                    <View key={i} style={[styles.stepBar, i < step.current && styles.stepBarDone]} />
                                ))}
                            </View>
                            <Text style={styles.stepText}>
                                {step.current}/{step.total}
                            </Text>
                        </View>
                    )}
                </View>

                <ScrollView
                    style={styles.flex}
                    contentContainerStyle={styles.body}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    {children}
                </ScrollView>

                <View style={styles.footer}>{footer}</View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surface,
    },
    flex: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        minHeight: 52,
    },
    step: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    stepBars: {
        flexDirection: 'row',
        gap: 4,
    },
    stepBar: {
        width: 18,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.surfacePressed,
    },
    stepBarDone: {
        backgroundColor: colors.ink,
    },
    stepText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        fontVariant: ['tabular-nums'],
    },
    body: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 24,
        gap: 28,
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 12,
        paddingTop: 8,
        gap: 12,
    },
});

export const flowText = StyleSheet.create({
    question: {
        fontSize: 32,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.6,
        lineHeight: 38,
    },
    lead: {
        fontSize: 17,
        lineHeight: 24,
        color: colors.secondaryLabel,
        marginTop: -16,
    },
    input: {
        fontSize: 22,
        fontWeight: '500',
        color: colors.label,
        borderBottomWidth: 2,
        borderBottomColor: colors.ink,
        paddingVertical: 12,
    },
    error: {
        fontSize: 15,
        color: colors.negative,
        lineHeight: 21,
    },
});
