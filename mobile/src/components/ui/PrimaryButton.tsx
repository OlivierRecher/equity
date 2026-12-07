import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, radius } from '../../theme';

interface PrimaryButtonProps {
    label: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    variant?: 'primary' | 'secondary';
    icon?: React.ReactNode;
}

/** Full-width action button shared by auth and onboarding flows. */
export default function PrimaryButton({
    label,
    onPress,
    disabled = false,
    loading = false,
    variant = 'primary',
    icon,
}: Readonly<PrimaryButtonProps>) {
    const isPrimary = variant === 'primary';
    const inactive = disabled || loading;

    return (
        <Pressable
            style={({ pressed }) => [
                styles.base,
                isPrimary ? styles.primary : styles.secondary,
                pressed && !inactive && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
                disabled && !loading && styles.disabled,
            ]}
            onPress={onPress}
            disabled={inactive}
            accessibilityRole="button"
            accessibilityLabel={label}
            aria-disabled={inactive} aria-busy={loading}
        >
            {loading ? (
                <ActivityIndicator color={isPrimary ? colors.onInk : colors.label} size="small" />
            ) : (
                <View style={styles.row}>
                    {icon}
                    <Text
                        style={[
                            styles.text,
                            isPrimary ? styles.primaryText : styles.secondaryText,
                            disabled && styles.disabledText,
                        ]}
                    >
                        {label}
                    </Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    base: {
        width: '100%',
        minHeight: 56,
        borderRadius: radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    primary: {
        backgroundColor: colors.ink,
    },
    primaryPressed: {
        backgroundColor: colors.inkPressed,
    },
    secondary: {
        backgroundColor: colors.surfaceMuted,
    },
    secondaryPressed: {
        backgroundColor: colors.surfacePressed,
    },
    disabled: {
        backgroundColor: colors.surfacePressed,
    },
    text: {
        fontSize: 17,
    },
    primaryText: {
        fontWeight: '700',
        color: colors.onInk,
    },
    secondaryText: {
        fontWeight: '600',
        color: colors.label,
    },
    disabledText: {
        color: colors.tertiaryLabel,
    },
});
