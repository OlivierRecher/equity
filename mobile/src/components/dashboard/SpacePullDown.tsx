import React, { useCallback } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    interpolate,
    runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Settings } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { fetchUserSpaces } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { SpaceDTO } from '../../types/dashboard';
import type BottomSheet from '@gorhom/bottom-sheet';
import ProfileSheet from '../ProfileSheet';
import SpaceCard from '../ui/SpaceCard';
import HubLayout from '../ui/HubLayout';
import { useStandaloneTopExtra } from '../../utils/standalone';
import { colors, HIT } from '../../theme';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const PULL_THRESHOLD = 80;
const EXIT_SPRING = { damping: 30, stiffness: 120, mass: 0.9 };
const SNAP_BACK_SPRING = { damping: 22, stiffness: 200, mass: 0.7 };

interface SpacePullDownProps {
    children: React.ReactNode;
    groupName: string;
    onSettingsPress?: () => void;
    /** Bottom sheets: rendered over the whole dashboard, header included */
    overlay?: React.ReactNode;
}

export default function SpacePullDown({ children, groupName, onSettingsPress, overlay }: Readonly<SpacePullDownProps>) {
    const translateY = useSharedValue(0);
    const startY = useSharedValue(0);
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, switchGroup, groupId } = useAuth();
    const profileSheetRef = React.useRef<BottomSheet>(null);
    const insets = useSafeAreaInsets();
    const standaloneTopExtra = useStandaloneTopExtra();

    const { data: spaces, isLoading } = useQuery({
        queryKey: ['userSpaces'],
        queryFn: fetchUserSpaces,
    });

    const navigateToHub = useCallback(() => {
        // Let the spring animation finish, then navigate
        setTimeout(() => {
            router.replace('/hub' as any);
            // Reset for when user comes back
            setTimeout(() => { translateY.value = 0; }, 200);
        }, 400);
    }, [router, translateY]);

    const handleSelectGroup = useCallback(
        async (space: SpaceDTO) => {
            if (space.id !== groupId) {
                await switchGroup(space.id);
                queryClient.invalidateQueries({ queryKey: ['dashboard'] });
            }
            translateY.value = withSpring(0, SNAP_BACK_SPRING);
        },
        [groupId, switchGroup, queryClient, translateY],
    );

    const toggleOverlay = useCallback(() => {
        translateY.value = withSpring(SCREEN_HEIGHT, EXIT_SPRING);
        navigateToHub();
    }, [translateY, navigateToHub]);

    // Pan gesture — attached only to the header zone
    const panGesture = Gesture.Pan()
        .onStart(() => {
            startY.value = translateY.value;
        })
        .onUpdate((e) => {
            const nextY = startY.value + e.translationY;
            // Only prevent going above 0, no max limit
            translateY.value = Math.max(0, nextY);
        })
        .onEnd((e) => {
            if (e.translationY > PULL_THRESHOLD || e.velocityY > 400) {
                // Pulled down enough → smooth exit then navigate
                translateY.value = withSpring(SCREEN_HEIGHT, EXIT_SPRING);
                runOnJS(navigateToHub)();
            } else {
                // Not enough → snap back
                translateY.value = withSpring(0, SNAP_BACK_SPRING);
            }
        });

    // Dashboard slides down + subtle scale
    const dashboardStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: translateY.value },
            { scale: interpolate(translateY.value, [0, SCREEN_HEIGHT * 0.5], [1, 0.95], 'clamp') },
        ],
        borderRadius: interpolate(translateY.value, [0, 80], [0, 14], 'clamp'),
    }));

    // Chevron rotates
    const chevronStyle = useAnimatedStyle(() => ({
        transform: [{
            rotate: `${interpolate(translateY.value, [0, SCREEN_HEIGHT * 0.3], [0, 180], 'clamp')}deg`,
        }],
    }));

    return (
        <View style={styles.container}>
            {/* ── Background: Hub preview (same layout as the real hub) ───── */}
            <HubLayout
                style={StyleSheet.absoluteFill}
                userName={user?.name}
                onProfilePress={() => profileSheetRef.current?.snapToIndex(0)}
                onCreatePress={() => router.replace('/hub/create/name' as any)}
                onJoinPress={() => router.replace('/hub/join' as any)}
            >
                {isLoading ? (
                    <View style={styles.hubLoading}>
                        <ActivityIndicator size="small" color={colors.label} />
                    </View>
                ) : (
                    <View style={styles.hubList}>
                        {(spaces ?? []).map((space) => (
                            <SpaceCard
                                key={space.id}
                                space={space}
                                isCurrent={space.id === groupId}
                                onPress={() => handleSelectGroup(space)}
                            />
                        ))}
                    </View>
                )}
            </HubLayout>

            <ProfileSheet ref={profileSheetRef} />

            {/* ── Foreground: Dashboard ────────────────────────────── */}
            <Animated.View style={[styles.dashboard, dashboardStyle]}>
                {/* Draggable header zone */}
                <GestureDetector gesture={panGesture}>
                    <Animated.View>
                        <View style={[styles.headerTap, { paddingTop: insets.top + 8 + standaloneTopExtra }]}>
                            <Pressable
                                style={styles.headerLeft}
                                onPress={toggleOverlay}
                                accessibilityRole="button"
                                accessibilityLabel={`${groupName}. Changer d’espace`}
                                accessibilityHint="Ouvre la liste de tes espaces"
                            >
                                <Text style={styles.groupNameHeader} numberOfLines={1}>
                                    {groupName}
                                </Text>
                                <Animated.View style={[styles.chevron, chevronStyle]}>
                                    <ChevronDown size={24} color={colors.secondaryLabel} strokeWidth={3} />
                                </Animated.View>
                            </Pressable>
                            {onSettingsPress && (
                                <Pressable
                                    onPress={onSettingsPress}
                                    style={({ pressed }) => [styles.headerSettingsIcon, pressed && styles.iconPressed]}
                                    accessibilityRole="button"
                                    accessibilityLabel="Réglages de l’espace"
                                >
                                    <Settings size={22} color={colors.secondaryLabel} strokeWidth={2.25} />
                                </Pressable>
                            )}
                        </View>
                    </Animated.View>
                </GestureDetector>

                {/* Dashboard content */}
                {children}

                {overlay ? (
                    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
                        {overlay}
                    </View>
                ) : null}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.surface,
    },
    // ── Hub preview (behind dashboard) ──
    hubLoading: {
        paddingVertical: 40,
        alignItems: 'center',
    },
    hubList: {
        gap: 12,
    },
    iconPressed: {
        opacity: 0.5,
    },
    // ── Foreground dashboard ──
    dashboard: {
        flex: 1,
        backgroundColor: colors.background,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 6,
    },
    headerTap: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 8,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        flexShrink: 1,
        minHeight: HIT,
    },
    // The chevron belongs to the title, not to the toolbar: no container, so it
    // never reads as a sibling of the settings disc. marginTop puts it on the
    // title's optical centre (the line box carries descender space).
    chevron: {
        marginTop: 3,
    },
    headerSettingsIcon: {
        width: HIT,
        height: HIT,
        borderRadius: HIT / 2,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.surface,
        marginLeft: 16,
    },
    groupNameHeader: {
        fontSize: 30,
        fontWeight: '800',
        color: colors.label,
        letterSpacing: -0.4,
        flexShrink: 1,
    },
});
