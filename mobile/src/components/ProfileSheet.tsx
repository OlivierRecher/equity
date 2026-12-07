import React, { forwardRef, useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { confirmDestructive } from '../utils/dialog';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { renderSheetBackdrop } from './ui/SheetBackdrop';
import SheetTextInput from './ui/SheetTextInput';
import { colors, radius, sheetStyles, sheetKeyboardProps } from '../theme';
import { initial } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const ProfileSheet = forwardRef<BottomSheet>(
    (_props, ref) => {
        const { user, logout, updateProfile } = useAuth();

        const [name, setName] = useState(user?.name ?? '');
        const [email, setEmail] = useState(user?.email ?? '');
        const [currentPassword, setCurrentPassword] = useState('');
        const [newPassword, setNewPassword] = useState('');
        const [confirmPassword, setConfirmPassword] = useState('');
        const [saving, setSaving] = useState(false);
        const [error, setError] = useState('');
        const [success, setSuccess] = useState('');

        useEffect(() => {
            setName(user?.name ?? '');
            setEmail(user?.email ?? '');
        }, [user?.name, user?.email]);

        const handleSaveProfile = useCallback(async () => {
            setError('');
            setSuccess('');

            const trimmedName = name.trim();
            const trimmedEmail = email.trim().toLowerCase();

            if (!trimmedName || !trimmedEmail) {
                setError('Le nom et l\'email sont requis');
                return;
            }

            if (newPassword && newPassword !== confirmPassword) {
                setError('Les mots de passe ne correspondent pas');
                return;
            }

            if (newPassword && !currentPassword) {
                setError('Le mot de passe actuel est requis');
                return;
            }

            const hasNameChange = trimmedName !== user?.name;
            const hasEmailChange = trimmedEmail !== user?.email;
            const hasPasswordChange = !!newPassword;

            if (!hasNameChange && !hasEmailChange && !hasPasswordChange) {
                return;
            }

            setSaving(true);
            try {
                await updateProfile({
                    ...(hasNameChange ? { name: trimmedName } : {}),
                    ...(hasEmailChange ? { email: trimmedEmail } : {}),
                    ...(hasPasswordChange ? { currentPassword, newPassword } : {}),
                });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setSuccess('Profil mis à jour');
                setTimeout(() => setSuccess(''), 3000);
            } catch (e) {
                setError((e as Error).message || 'Erreur lors de la mise à jour');
            } finally {
                setSaving(false);
            }
        }, [name, email, currentPassword, newPassword, confirmPassword, user, updateProfile]);

        const isDirty =
            name.trim() !== (user?.name ?? '') ||
            email.trim().toLowerCase() !== (user?.email ?? '') ||
            newPassword.length > 0;

        const handleLogout = useCallback(() => {
            confirmDestructive({
                title: 'Se déconnecter ?',
                message: 'Tu devras saisir ton email et ton mot de passe pour revenir.',
                confirmText: 'Se déconnecter',
                onConfirm: logout,
            });
        }, [logout]);

        return (
            <BottomSheet
                ref={ref}
                index={-1}
                snapPoints={['85%', '95%']}
                enableDynamicSizing={false}
                enablePanDownToClose
                {...sheetKeyboardProps}
                backdropComponent={renderSheetBackdrop}
                backgroundStyle={sheetStyles.background}
                handleIndicatorStyle={sheetStyles.handleIndicator}
            >
                <BottomSheetScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    {/* Identity */}
                    <View style={styles.identity}>
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarInitial}>{initial(user?.name)}</Text>
                        </View>
                        <Text style={styles.identityName} accessibilityRole="header">{user?.name}</Text>
                        <Text style={styles.identityEmail}>{user?.email}</Text>
                    </View>

                    {/* Name */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Nom</Text>
                        <SheetTextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="Ton nom"
                            placeholderTextColor={colors.placeholder}
                            autoCapitalize="words"
                            autoCorrect={false}
                            textContentType="name"
                            accessibilityLabel="Nom"
                        />
                    </View>

                    {/* Email */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <SheetTextInput
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="ton@email.com"
                            placeholderTextColor={colors.placeholder}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            textContentType="emailAddress"
                            autoComplete="email"
                            accessibilityLabel="Email"
                        />
                    </View>

                    {/* Password section */}
                    <View style={styles.separator} />
                    <Text style={styles.sectionTitle}>Changer le mot de passe</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Mot de passe actuel</Text>
                        <SheetTextInput
                            style={styles.input}
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            placeholder="••••••••"
                            placeholderTextColor={colors.placeholder}
                            secureTextEntry
                            textContentType="password"
                            autoComplete="current-password"
                            accessibilityLabel="Mot de passe actuel"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
                        <SheetTextInput
                            style={styles.input}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="8 car., 1 majuscule, 1 chiffre"
                            placeholderTextColor={colors.placeholder}
                            secureTextEntry
                            textContentType="newPassword"
                            autoComplete="new-password"
                            accessibilityLabel="Nouveau mot de passe"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Confirmer le nouveau</Text>
                        <SheetTextInput
                            style={styles.input}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="••••••••"
                            placeholderTextColor={colors.placeholder}
                            secureTextEntry
                            textContentType="newPassword"
                            accessibilityLabel="Confirmer le nouveau mot de passe"
                        />
                    </View>

                    {/* Feedback */}
                    {error ? <Text style={styles.errorText} accessibilityLiveRegion="polite">{error}</Text> : null}
                    {success ? <Text style={styles.successText} accessibilityLiveRegion="polite">{success}</Text> : null}

                    {/* Save button */}
                    <Pressable
                        style={({ pressed }) => [styles.saveButton, pressed && styles.buttonPressed, (saving || !isDirty) && styles.buttonDisabled]}
                        onPress={handleSaveProfile}
                        disabled={saving || !isDirty}
                        accessibilityRole="button"
                        aria-disabled={saving || !isDirty} aria-busy={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color={colors.onInk} size="small" />
                        ) : (
                            <Text style={[styles.saveButtonText, !isDirty && styles.saveButtonTextDisabled]}>
                                Enregistrer les modifications
                            </Text>
                        )}
                    </Pressable>

                    {/* Logout */}
                    <Pressable
                        style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutPressed]}
                        onPress={handleLogout}
                        accessibilityRole="button"
                    >
                        <Text style={styles.logoutText}>Se déconnecter</Text>
                    </Pressable>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    },
);

ProfileSheet.displayName = 'ProfileSheet';
export default ProfileSheet;

const styles = StyleSheet.create({
    content: {
        paddingHorizontal: 20,
        paddingTop: 4,
        paddingBottom: 48,
        gap: 16,
    },
    identity: {
        alignItems: 'center',
        gap: 2,
        marginBottom: 8,
    },
    avatarCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.ink,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    avatarInitial: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.onInk,
    },
    identityName: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.label,
    },
    identityEmail: {
        fontSize: 15,
        color: colors.secondaryLabel,
    },
    inputGroup: {
        gap: 6,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.secondaryLabel,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        marginLeft: 4,
    },
    input: {
        fontSize: 17,
        fontWeight: '400',
        color: colors.label,
        backgroundColor: colors.surfaceMuted,
        borderRadius: radius.md,
        height: 50,
        paddingHorizontal: 14,
    },
    separator: {
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.disabled,
        marginVertical: 8,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.label,
    },
    errorText: {
        fontSize: 14,
        color: colors.negative,
        textAlign: 'center',
    },
    successText: {
        fontSize: 14,
        color: colors.positive,
        textAlign: 'center',
    },
    saveButton: {
        backgroundColor: colors.ink,
        borderRadius: radius.md,
        minHeight: 52,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
    },
    saveButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.onInk,
    },
    saveButtonTextDisabled: {
        color: colors.tertiaryLabel,
    },
    buttonPressed: {
        opacity: 0.85,
    },
    buttonDisabled: {
        backgroundColor: colors.surfacePressed,
    },
    logoutButton: {
        backgroundColor: colors.negativeSoft,
        borderRadius: radius.md,
        minHeight: 52,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutPressed: {
        backgroundColor: colors.negativeSoftPressed,
    },
    logoutText: {
        fontSize: 17,
        fontWeight: '600',
        color: colors.negative,
    },
});
