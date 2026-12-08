import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Sparkles, WifiOff } from 'lucide-react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { fetchGroupDashboard } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import BalanceChart from '../../src/components/dashboard/BalanceChart';
import ActivityFeed from '../../src/components/dashboard/ActivityFeed';
import FloatingControlBar from '../../src/components/dashboard/FloatingControlBar';
import AddTaskSheet from '../../src/components/dashboard/AddTaskSheet';
import type { EditTaskData } from '../../src/components/dashboard/AddTaskSheet';
import CatalogSheet from '../../src/components/dashboard/CatalogSheet';
import CatalogFormSheet from '../../src/components/dashboard/CatalogFormSheet';
import TaskDetailsSheet from '../../src/components/dashboard/TaskDetailsSheet';
import GroupSettingsSheet from '../../src/components/dashboard/GroupSettingsSheet';
import SpacePullDown from '../../src/components/dashboard/SpacePullDown';
import { useRouter } from 'expo-router';
import { colors, radius } from '../../src/theme';
import { formatPoints, initial } from '../../src/utils/format';
import type { UserBalanceDTO, CatalogItemDTO, TaskHistoryItemDTO } from '../../src/types/dashboard';


function BalanceListItem({ item, isMe, isLast }: Readonly<{ item: UserBalanceDTO; isMe: boolean; isLast: boolean }>) {
  const isPositive = item.balance >= 0;
  const generated = formatPoints(item.pointsGenerated);
  const consumed = formatPoints(item.pointsConsumed);
  const balance = formatPoints(item.balance, { signed: true });

  return (
    <View
      style={[styles.listItem, isLast && styles.listItemLast]}
      accessible
      accessibilityLabel={`${item.userName}${isMe ? ' (toi)' : ''}, solde ${balance} points. Généré ${generated}, consommé ${consumed}.`}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: isPositive ? colors.positiveSoft : colors.negativeSoft },
        ]}
      >
        <Text style={styles.avatarText}>{initial(item.userName)}</Text>
      </View>
      <View style={styles.listItemInfo}>
        <Text style={styles.listItemName} numberOfLines={1}>
          {item.userName}
          {isMe ? <Text style={styles.meTag}>  (toi)</Text> : null}
        </Text>
        <Text style={styles.listItemDetail}>
          Généré {generated} · Consommé {consumed}
        </Text>
      </View>
      <Text
        style={[
          styles.listItemBalance,
          isPositive ? styles.balancePositive : styles.balanceNegative,
        ]}
      >
        {balance}
      </Text>
    </View>
  );
}

/** Static placeholder shaped like the dashboard, shown on first load. */
function DashboardSkeleton() {
  return (
    <SafeAreaView style={styles.safeArea} accessibilityLabel="Chargement du tableau de bord">
      <View style={styles.skeletonWrap}>
        <View style={[styles.skeletonBlock, { width: '55%', height: 34 }]} />
        <View style={[styles.skeletonBlock, styles.skeletonCard, { height: 180 }]} />
        <View style={[styles.skeletonBlock, styles.skeletonCard, { height: 52 }]} />
        <View style={[styles.skeletonBlock, { width: '30%', height: 14, marginTop: 20 }]} />
        <View style={[styles.skeletonBlock, styles.skeletonCard, { height: 72 }]} />
        <View style={[styles.skeletonBlock, styles.skeletonCard, { height: 72 }]} />
      </View>
    </SafeAreaView>
  );
}

export default function DashboardScreen() {
  const addSheetRef = useRef<BottomSheet>(null);
  const catalogSheetRef = useRef<BottomSheet>(null);
  const catalogFormRef = useRef<BottomSheet>(null);
  const taskDetailsRef = useRef<BottomSheet>(null);
  const settingsSheetRef = useRef<BottomSheet>(null);
  const router = useRouter();

  // Track which catalog item is being edited (null = create mode)
  const [editingCatalogItem, setEditingCatalogItem] = useState<CatalogItemDTO | null>(null);
  // Track which task is being viewed
  const [selectedTask, setSelectedTask] = useState<TaskHistoryItemDTO | null>(null);
  // Track task being edited in AddTaskSheet
  const [editingTask, setEditingTask] = useState<EditTaskData | null>(null);

  // ──── Auth Context ──────────────────────────────────────────
  const { user: authUser, groupId } = useAuth();
  const currentUserId = authUser?.id ?? '';

  // ──── Data ────────────────────────────────────────────────────
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard', groupId],
    queryFn: () => fetchGroupDashboard(groupId!),
    enabled: !!groupId,
  });

  const isAdmin = data?.role === 'ADMIN';

  const openSettingsSheet = useCallback(() => {
    settingsSheetRef.current?.snapToIndex(0);
  }, []);

  const onGroupDeleted = useCallback(() => {
    settingsSheetRef.current?.close();
    router.replace('/hub' as any);
  }, [router]);

  const openAddSheet = useCallback(() => {
    setEditingTask(null);
    addSheetRef.current?.snapToIndex(0);
  }, []);

  const closeAddSheet = useCallback(() => {
    addSheetRef.current?.close();
    setEditingTask(null);
  }, []);

  const openCatalogSheet = useCallback(() => {
    catalogSheetRef.current?.snapToIndex(0);
  }, []);

  // From the add sheet when the catalog is empty
  const openCatalogFromAdd = useCallback(() => {
    addSheetRef.current?.close();
    setEditingCatalogItem(null);
    setTimeout(() => catalogFormRef.current?.snapToIndex(0), 150);
  }, []);

  // Open form in CREATE mode
  const openCatalogFormCreate = useCallback(() => {
    setEditingCatalogItem(null);
    catalogSheetRef.current?.close();
    setTimeout(() => catalogFormRef.current?.snapToIndex(0), 150);
  }, []);

  // Open form in EDIT mode
  const openCatalogFormEdit = useCallback((item: CatalogItemDTO) => {
    setEditingCatalogItem(item);
    catalogSheetRef.current?.close();
    setTimeout(() => catalogFormRef.current?.snapToIndex(0), 150);
  }, []);

  // Close form → re-open list
  const closeCatalogForm = useCallback(() => {
    catalogFormRef.current?.close();
    setTimeout(() => catalogSheetRef.current?.snapToIndex(0), 150);
  }, []);

  // Open task details
  const openTaskDetails = useCallback((task: TaskHistoryItemDTO) => {
    setSelectedTask(task);
    taskDetailsRef.current?.snapToIndex(0);
  }, []);

  const closeTaskDetails = useCallback(() => {
    taskDetailsRef.current?.close();
    setSelectedTask(null);
  }, []);

  // Edit a task from the details sheet
  const editTaskFromDetails = useCallback((task: TaskHistoryItemDTO) => {
    setEditingTask({
      taskId: task.id,
      catalogId: task.catalogId,
      value: task.value,
      beneficiaryIds: task.beneficiaryIds,
      doerIds: task.doerIds,
    });
    addSheetRef.current?.snapToIndex(0);
  }, []);

  // ──── No group → handled by root _layout redirect ───────────────
  if (!groupId) {
    return null;
  }

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.centered}>
        <WifiOff size={36} color={colors.tertiaryLabel} strokeWidth={2} />
        <Text style={styles.errorTitle}>Impossible de charger l’espace</Text>
        <Text style={styles.errorText}>
          Vérifie ta connexion internet. Si l’espace a été supprimé ou que tu en as été retiré, choisis-en un autre.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
          onPress={() => refetch()}
          accessibilityRole="button"
        >
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.hubLink, pressed && styles.hubLinkPressed]}
          onPress={() => router.replace('/hub' as any)}
          accessibilityRole="button"
        >
          <Text style={styles.hubLinkText}>Voir mes espaces</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const suggested = data.suggestedNextDoer;
  const suggestedIsMe = suggested?.userId === currentUserId;

  const sheets = (
    <>
        {/* Bottom Sheets */}
        <AddTaskSheet
          ref={addSheetRef}
          groupId={groupId ?? ''}
          members={data.balances}
          catalog={data.catalog}
          currentUserId={currentUserId}
          editTask={editingTask}
          onClose={closeAddSheet}
          onCreateCatalogItem={openCatalogFromAdd}
        />

        <CatalogSheet
          ref={catalogSheetRef}
          catalog={data.catalog}
          groupId={groupId ?? ''}
          isAdmin={isAdmin}
          onAddPress={openCatalogFormCreate}
          onItemPress={openCatalogFormEdit}
        />

        <CatalogFormSheet
          ref={catalogFormRef}
          groupId={groupId ?? ''}
          editItem={editingCatalogItem}
          onClose={closeCatalogForm}
        />

        <TaskDetailsSheet
          ref={taskDetailsRef}
          groupId={groupId ?? ''}
          task={selectedTask}
          members={data.balances}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onClose={closeTaskDetails}
          onEdit={editTaskFromDetails}
        />

        <GroupSettingsSheet
          ref={settingsSheetRef}
          groupId={groupId ?? ''}
          groupName={data.groupName}
          groupCode={data.groupCode}
          members={data.members}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onDeleted={onGroupDeleted}
        />
    </>
  );

  return (
    <SpacePullDown
      groupName={data.groupName || 'Mon espace'}
      onSettingsPress={openSettingsSheet}
      overlay={sheets}
    >
      <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.tertiaryLabel} />
          }
        >
          {/* Balance Chart */}
          <BalanceChart balances={data.balances} />

          {/* Suggested Next Doer */}
          {suggested && (
            <View style={[styles.suggestionCard, suggestedIsMe && styles.suggestionCardMe]}>
              <Sparkles size={18} color={colors.tint} strokeWidth={2.5} />
              <Text style={styles.suggestionText}>
                {suggestedIsMe ? (
                  <>
                    <Text style={styles.suggestionName}>C’est ton tour</Text>
                    {' — tu as le solde le plus bas.'}
                  </>
                ) : (
                  <>
                    {'Prochaine tâche : '}
                    <Text style={styles.suggestionName}>{suggested.userName}</Text>
                    {', solde le plus bas.'}
                  </>
                )}
              </Text>
            </View>
          )}

          {/* Balance Details */}
          <Text style={styles.sectionTitle} accessibilityRole="header">Détail des soldes</Text>
          <View style={styles.list}>
            {data.balances.map((item, i) => (
              <BalanceListItem
                key={item.userId}
                item={item}
                isMe={item.userId === currentUserId}
                isLast={i === data.balances.length - 1}
              />
            ))}
          </View>

          {/* Activity Feed */}
          <Text style={styles.sectionTitle} accessibilityRole="header">Historique</Text>
          <ActivityFeed history={data.history} onTaskPress={openTaskDetails} onAddPress={openAddSheet} />
        </ScrollView>

        {/* Floating Control Bar */}
        <FloatingControlBar
          onAddPress={openAddSheet}
          onCatalogPress={openCatalogSheet}
        />

      </SafeAreaView>
    </SpacePullDown>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 140,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 32,
    gap: 8,
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: '700',
    color: colors.label,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 15,
    color: colors.secondaryLabel,
    textAlign: 'center',
    lineHeight: 21,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: colors.ink,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  retryButtonPressed: {
    backgroundColor: colors.inkPressed,
  },
  hubLink: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: radius.md,
  },
  hubLinkPressed: {
    backgroundColor: colors.surfacePressed,
  },
  hubLinkText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.tint,
  },
  retryText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onInk,
  },

  // Skeleton
  skeletonWrap: {
    padding: 20,
    paddingTop: 72,
    gap: 12,
  },
  skeletonBlock: {
    backgroundColor: colors.surfacePressed,
    borderRadius: 8,
  },
  skeletonCard: {
    width: '100%',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },

  // Suggestion card
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.tintSoft,
    borderRadius: radius.md,
    padding: 14,
    marginTop: 12,
    gap: 10,
  },
  suggestionCardMe: {
    borderWidth: 1,
    borderColor: '#B9D4FF',
  },
  suggestionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    color: '#1D3A66',
  },
  suggestionName: {
    fontWeight: '700',
    color: '#0055CC',
  },

  // Section
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.secondaryLabel,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 32,
    marginBottom: 8,
    marginLeft: 4,
  },

  // List items (grouped inset list)
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  listItemLast: {
    borderBottomWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.label,
  },
  listItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  listItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.label,
    marginBottom: 2,
  },
  meTag: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.secondaryLabel,
  },
  listItemDetail: {
    fontSize: 13,
    color: colors.secondaryLabel,
    fontVariant: ['tabular-nums'],
  },
  listItemBalance: {
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  balancePositive: {
    color: colors.positive,
  },
  balanceNegative: {
    color: colors.negative,
  },
});
