import React from 'react';
import { Platform, TextInput, type TextInputProps } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';

/**
 * Text input for use inside bottom sheets.
 * Native: BottomSheetTextInput so the sheet follows the keyboard.
 * Web: plain TextInput — @gorhom/bottom-sheet 5.2.8's web findNodeHandle
 * dereferences a null ref on blur/unmount ("reading '_scrollRef'") and crashes.
 */
export default function SheetTextInput(props: TextInputProps) {
    if (Platform.OS === 'web') return <TextInput {...props} />;
    return <BottomSheetTextInput {...props} />;
}
