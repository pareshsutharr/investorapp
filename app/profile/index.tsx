import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { useAuthStore } from '../../src/store/authStore';

const MENU_ITEMS = [
  { label: 'PERSONAL INFORMATION', route: '/profile/personal-info' },
  { label: 'CONTACT INFORMATION', route: '/profile/contact-info' },
  { label: 'INVESTMENT ACCOUNT & UCC', route: '/profile/investment-account' },
  { label: 'RISK PROFILE', route: '/profile/risk-profile' },
  { label: 'RM DETAILS', route: '/profile/rm-details' },
  { label: 'FINANCE & REPORTS', route: '/profile/reports' },
  { label: 'DOCUMENTS', route: '/profile/documents' },
  { label: 'PREFERENCES', route: '/profile/language' },
  { label: 'SECURITY & PRIVACY', route: '/profile/change-password' },
  { label: 'ALL CALCULATORS', route: '/calculators' },
  { label: 'LOGOUT', route: null },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleMenuPress = (item: typeof MENU_ITEMS[0]) => {
    if (!item.route) {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
      ]);
    } else {
      router.push(item.route as any);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.backRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.initials || 'PS'}</Text>
            </View>
            <TouchableOpacity style={styles.editIcon}>
              <Ionicons name="pencil" size={12} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.name || 'Paresh Suthar'}</Text>
        </View>

        {/* Menu */}
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              onPress={() => handleMenuPress(item)}
            >
              <Text style={[styles.menuLabel, item.label === 'LOGOUT' && styles.logoutLabel]}>
                {item.label}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Image source={require('../../assets/images/icon.png')} style={styles.footerLogo} resizeMode="contain" />
          <Text style={styles.footerText}>Valuation as on date : 02-May-2026</Text>
          <Text style={styles.footerVersion}>App Version: 1.0.32</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  backRow: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: Colors.white },
  avatarSection: { alignItems: 'center', backgroundColor: Colors.white, paddingVertical: 24, marginBottom: 16 },
  avatarWrapper: { position: 'relative', marginBottom: 12 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 28, fontWeight: '700', color: Colors.white },
  editIcon: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.green, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  menuList: { backgroundColor: Colors.white, marginHorizontal: 0 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  menuLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, letterSpacing: 0.3 },
  logoutLabel: { color: Colors.red },
  footer: { alignItems: 'center', paddingVertical: 24 },
  footerLogo: { width: 60, height: 40, marginBottom: 8 },
  footerText: { fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  footerVersion: { fontSize: 11, color: Colors.textTertiary },
});
