import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withDelay,
    Easing,
    useReducedMotion,
} from 'react-native-reanimated';
import { colors, radius } from '../../theme';
import { formatPoints } from '../../utils/format';
import type { UserBalanceDTO } from '../../types/dashboard';

interface BalanceChartProps {
    balances: UserBalanceDTO[];
}

const BAR_HEIGHT = 32;
const BAR_GAP = 10;
const ANIMATION_DURATION = 600;

/**
 * Animated horizontal bar for a single user balance.
 */
function BalanceBar({
    item,
    maxAbsBalance,
    index,
}: {
    item: UserBalanceDTO;
    maxAbsBalance: number;
    index: number;
}) {
    const reduceMotion = useReducedMotion();
    const progress = useSharedValue(reduceMotion ? 1 : 0);

    useEffect(() => {
        if (reduceMotion) {
            progress.value = 1;
            return;
        }
        progress.value = withDelay(
            index * 80,
            withTiming(1, {
                duration: ANIMATION_DURATION,
                easing: Easing.out(Easing.cubic),
            }),
        );
    }, [index, progress, reduceMotion]);

    const isPositive = item.balance >= 0;
    const barWidthPercent =
        maxAbsBalance === 0 ? 0 : (Math.abs(item.balance) / maxAbsBalance) * 45;

    const animatedStyle = useAnimatedStyle(() => ({
        width: `${barWidthPercent * progress.value}%` as unknown as number,
        opacity: 0.3 + 0.7 * progress.value,
    }));

    const amount = formatPoints(item.balance, { signed: true });

    return (
        <View
            style={styles.rowContainer}
            accessible
            accessibilityLabel={`${item.userName} : ${amount} points`}
        >
            {/* Name label */}
            <Text style={styles.nameLabel} numberOfLines={1}>
                {item.userName}
            </Text>

            {/* Bar area */}
            <View style={styles.barArea}>
                {/* Zero line */}
                <View style={styles.zeroLine} />

                {/* Bar */}
                <Animated.View
                    style={[
                        styles.bar,
                        isPositive ? styles.barPositive : styles.barNegative,
                        isPositive ? { left: '50%' } : { right: '50%' },
                        animatedStyle,
                    ]}
                />
            </View>

            {/* Amount label */}
            <Text
                style={[
                    styles.amountLabel,
                    isPositive ? styles.amountPositive : styles.amountNegative,
                ]}
            >
                {amount}
            </Text>
        </View>
    );
}

/**
 * BalanceChart — diverging horizontal bar chart.
 *
 * - Green bars (credit) extend right from center
 * - Red bars (debt) extend left from center
 * - Animated entry with staggered delays
 */
export default function BalanceChart({ balances }: BalanceChartProps) {
    const maxAbsBalance = Math.max(
        ...balances.map((b) => Math.abs(b.balance)),
        1,
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title} accessibilityRole="header">Équilibre</Text>
            <View style={styles.chartContainer}>
                {balances.map((item, index) => (
                    <BalanceBar
                        key={item.userId}
                        item={item}
                        maxAbsBalance={maxAbsBalance}
                        index={index}
                    />
                ))}
            </View>
            <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                <Text style={styles.legendText}>← En retard</Text>
                <Text style={styles.legendText}>En avance →</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        padding: 20,
        paddingBottom: 14,
    },
    title: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginBottom: 16,
    },
    chartContainer: {
        gap: BAR_GAP,
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: BAR_HEIGHT,
    },
    nameLabel: {
        width: 76,
        fontSize: 14,
        fontWeight: '600',
        color: colors.label,
    },
    barArea: {
        flex: 1,
        height: BAR_HEIGHT,
        position: 'relative',
    },
    zeroLine: {
        position: 'absolute',
        left: '50%',
        top: -4,
        bottom: -4,
        width: StyleSheet.hairlineWidth * 2,
        backgroundColor: colors.disabled,
    },
    bar: {
        position: 'absolute',
        top: 5,
        bottom: 5,
        borderRadius: 6,
        minWidth: 4,
    },
    barPositive: {
        backgroundColor: colors.positiveFill,
    },
    barNegative: {
        backgroundColor: colors.negativeFill,
    },
    amountLabel: {
        width: 60,
        textAlign: 'right',
        fontSize: 15,
        fontWeight: '700',
        fontVariant: ['tabular-nums'],
    },
    amountPositive: {
        color: colors.positive,
    },
    amountNegative: {
        color: colors.negative,
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginLeft: 76,
        marginRight: 60,
        gap: 8,
    },
    legendText: {
        fontSize: 12,
        color: colors.secondaryLabel,
    },
});
