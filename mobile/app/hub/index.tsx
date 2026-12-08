import React, { useCallback, useRef } from 'react';
import {
    View,
    Text,
    FlatList,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import BottomSheet from '@gorhom/bottom-sheet';
import { Home } from 'lucide-react-native';
import { fetchUserSpaces } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import ProfileSheet from '../../src/components/ProfileSheet';
import SpaceCard from '../../src/components/ui/SpaceCard';
import HubLayout from '../../src/components/ui/HubLayout';
import { colors, radius, HIT } from '../../src/theme';
import type { SpaceDTO } from '../../src/types/dashboard';

export default function HubScreen() {
    const router = useRouter();
    const { user, switchGroup, groupId } = useAuth();
    const profileSheetRef = useRef<BottomSheet>(null);

    const { data: spaces, isLoading, isError, refetch, isRefetching } = useQuery({
        queryKey: ['userSpaces'],
        queryFn: fetchUserSpaces,
    });

    const handleSelectSpace = useCallback(
        async (space: SpaceDTO) => {
            await switchGroup(space.id);
            router.replace('/(tabs)');
        },
        [switchGroup, router],
    );

    const renderSpace = ({ item }: { item: SpaceDTO }) => (
        <SpaceCard space={item} isCurrent={item.id === groupId} onPress={() => handleSelectSpace(item)} />
    );

    let listBody: React.ReactNode;
    if (isLoading) {
        listBody = (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.label} />
            </View>
        );
    } else if (isError) {
        listBody = (
            <View style={styles.centered}>
                <Text style={styles.emptyTitle}>Impossible de charger tes espaces</Text>
                <Text style={styles.emptyText}>Vérifie ta connexion internet.</Text>
                <Pressable
                    style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
                    onPress={() => refetch()}
                    accessibilityRole="button"
                >
                    <Text style={styles.retryText}>Réessayer</Text>
                </Pressable>
            </View>
        );
    } else {
        listBody = (
            <FlatList
                data={spaces ?? []}
                keyExtractor={(item) => item.id}
                renderItem={renderSpace}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.tertiaryLabel} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIcon}>
                            <Home size={30} color={colors.label} strokeWidth={2} />
                        </View>
                        <Text style={styles.emptyTitle}>Aucun espace pour l’instant</Text>
                        <Text style={styles.emptyText}>
                            Crée un espace pour ton foyer, ou rejoins celui d’un proche avec son code d’invitation.
                        </Text>
                    </View>
                }
            />
        );
    }

    return (
        <>
            <HubLayout
                userName={user?.name}
                onProfilePress={() => profileSheetRef.current?.snapToIndex(0)}
                onCreatePress={() => router.push('/hub/create/name')}
                onJoinPress={() => router.push('/hub/join')}
            >
                {listBody}
            </HubLayout>

            <ProfileSheet ref={profileSheetRef} />
        </>
    );
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    list: {
        gap: 12,
        paddingBottom: 16,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 48,
        paddingHorizontal: 12,
        gap: 6,
    },
    emptyIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.surfaceMuted,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.label,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 15,
        color: colors.secondaryLabel,
        textAlign: 'center',
        lineHeight: 21,
    },
    retry: {
        marginTop: 12,
        minHeight: HIT,
        paddingHorizontal: 20,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceMuted,
        justifyContent: 'center',
    },
    retryPressed: {
        backgroundColor: colors.surfacePressed,
    },
    retryText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.label,
    },
});
