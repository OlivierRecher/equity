import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { colors, HIT } from '../../theme';

export default function BackButton({ onPress, label = 'Retour' }: Readonly<{ onPress: () => void; label?: string }>) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={label}
            hitSlop={8}
        >
            <ChevronLeft size={24} color={colors.label} strokeWidth={2.5} />
            <Text style={styles.text}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: HIT,
        marginLeft: -8,
        paddingRight: 8,
    },
    pressed: {
        opacity: 0.5,
    },
    text: {
        fontSize: 17,
        fontWeight: '500',
        color: colors.label,
    },
});
