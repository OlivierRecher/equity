import React from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus } from 'lucide-react-native';
import { colors, radius, HIT } from '../../theme';
import { initial } from '../../utils/format';

interface HubLayoutProps {
    userName?: string;
    onProfilePress: () => void;
    onCreatePress: () => void;
    onJoinPress: () => void;
    /** The spaces list (fills the space between the header and the actions) */
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
}

/**
 * "Mes espaces" shell, shared by the hub screen and the preview revealed behind
 * the dashboard when its header is pulled down. One layout for both guarantees
 * the preview lines up pixel-for-pixel with the screen it hands over to.
 */
export default function HubLayout({
    userName,
    onProfilePress,
    onCreatePress,
    onJoinPress,
    children,
    style,
}: Readonly<HubLayoutProps>) {
    return (
        <SafeAreaView style={[styles.container, style]}>
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title} accessibilityRole="header">Mes espaces</Text>
                    <Pressable
                        onPress={onProfilePress}
                        style={styles.avatarButton}
                        accessibilityRole="button"
                        accessibilityLabel="Mon profil"
                    >
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarInitial}>{initial(userName)}</Text>
                        </View>
                    </Pressable>
                </View>

                <View style={styles.listWrap}>{children}</View>

                <View style={styles.actions}>
                    <Pressable
                        style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
                        onPress={onCreatePress}
                        accessibilityRole="button"
                    >
                        <Plus size={20} color={colors.onInk} strokeWidth={2.75} />
                        <Text style={styles.primaryButtonText}>Nouvel espace</Text>
                    </Pressable>

                    <Pressable
                        style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
                        onPress={onJoinPress}
                        accessibilityRole="button"
                    >
                        <Text style={styles.secondaryButtonText}>Rejoindre via un code</Text>
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surface,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.5,
        flex: 1,
    },
    avatarButton: {
        width: HIT,
        height: HIT,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.ink,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarInitial: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
    },
    listWrap: {
        flex: 1,
    },
    actions: {
        gap: 12,
        paddingTop: 8,
    },
    primaryButton: {
        flexDirection: 'row',
        gap: 8,
        backgroundColor: colors.ink,
        borderRadius: radius.lg,
        paddingVertical: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryPressed: {
        backgroundColor: colors.inkPressed,
    },
    primaryButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
    },
    secondaryButton: {
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.lg,
        paddingVertical: 17,
        alignItems: 'center',
    },
    secondaryPressed: {
        backgroundColor: colors.surfacePressed,
    },
    secondaryButtonText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.label,
    },
});
