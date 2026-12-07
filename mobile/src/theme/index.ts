import { Platform } from 'react-native';

/**
 * Design tokens — single source of truth for the iOS-native look.
 * Values follow Apple system colors; secondary text is darkened to
 * reach WCAG AA (4.5:1) on white and #F2F2F7 surfaces.
 */
export const colors = {
    // Surfaces
    background: '#F2F2F7', // systemGroupedBackground
    surface: '#FFFFFF',
    surfaceMuted: '#F2F2F7',
    surfacePressed: '#E5E5EA',
    separator: '#E5E5EA',

    // Text
    label: '#1C1C1E',
    secondaryLabel: '#6C6C70', // 5.1:1 on white
    tertiaryLabel: '#8E8E93', // icons / large text only
    placeholder: '#8E8E93',

    // Ink (primary actions)
    ink: '#1C1C1E',
    inkPressed: '#3A3A3C',
    onInk: '#FFFFFF',
    disabled: '#C7C7CC',

    // Tint & semantic
    tint: '#007AFF',
    tintSoft: '#EAF2FF',
    positive: '#248A3D', // systemGreen (accessible text variant)
    positiveFill: '#34C759',
    positiveSoft: '#E8F9ED',
    negative: '#D70015', // systemRed (accessible text variant)
    negativeFill: '#FF3B30',
    negativeSoft: '#FFEDEC',
    negativeSoftPressed: '#FFDCDA',
} as const;

export const radius = {
    sm: 10,
    md: 14,
    lg: 16,
    xl: 20,
    sheet: 24,
} as const;

/** Minimum touch target (HIG) */
export const HIT = 44;

export const sheetStyles = {
    background: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
    },
    handleIndicator: {
        backgroundColor: '#C7C7CC',
        width: 36,
        height: 5,
    },
} as const;

/**
 * Keyboard handling for sheets that contain inputs. Native only: on web the
 * sheet is lifted for a keyboard it never sees close, and stays off-screen.
 */
export const sheetKeyboardProps =
    Platform.OS === 'web'
        ? {}
        : ({
              keyboardBehavior: 'interactive',
              keyboardBlurBehavior: 'restore',
              android_keyboardInputMode: 'adjustResize',
          } as const);
