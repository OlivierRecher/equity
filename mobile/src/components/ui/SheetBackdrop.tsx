import React from 'react';
import { BottomSheetBackdrop, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';

/**
 * Dimmed backdrop for every bottom sheet: tapping outside closes the sheet,
 * and the dashboard behind is visually set aside (iOS sheet behavior).
 */
export function renderSheetBackdrop(props: BottomSheetBackdropProps) {
    return (
        <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.3}
            pressBehavior="close"
        />
    );
}
