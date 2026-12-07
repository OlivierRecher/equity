import React, { forwardRef } from 'react';
import { View, Text, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { colors, radius } from '../../theme';

interface FormFieldProps extends TextInputProps {
    label: string;
}

/** Labeled text field used by the auth screens. */
const FormField = forwardRef<TextInput, FormFieldProps>(({ label, style, ...inputProps }, ref) => (
    <View style={styles.group}>
        <Text style={styles.label}>{label}</Text>
        <TextInput
            ref={ref}
            style={[styles.input, style]}
            placeholderTextColor={colors.placeholder}
            accessibilityLabel={label}
            {...inputProps}
        />
    </View>
));

FormField.displayName = 'FormField';
export default FormField;

const styles = StyleSheet.create({
    group: {
        gap: 8,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginLeft: 4,
    },
    input: {
        fontSize: 17,
        color: colors.label,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        height: 52,
        paddingHorizontal: 16,
    },
});
