import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../../src/components/common/ScreenHeader';
import { useAppColors, AppColors } from '../../src/theme/appTheme';
import { getDocumentsApi, deleteDocumentApi } from '../../src/api/profile';

export default function DocumentsScreen() {
  const colors = useAppColors();
  const styles = makeStyles(colors);
  const [search, setSearch] = useState('');
  const [docs, setDocs] = useState<any[]>([]);

  useEffect(() => {
    getDocumentsApi()
      .then((res) => setDocs(res.data?.data || DEMO_DOCS))
      .catch(() => setDocs(DEMO_DOCS));
  }, []);

  const handleDelete = (id: string) => {
    Alert.alert('Delete', 'Delete this document?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteDocumentApi(id).catch(() => {});
        setDocs((d) => d.filter((x) => x.id !== id));
      }},
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenHeader title="Documents" />
      <View style={styles.iconCircle}><Text style={styles.icon}>📁</Text></View>

      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={16} color={colors.textTertiary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search fund house"
          placeholderTextColor={colors.textTertiary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <Text style={styles.countText}>{docs.length} Items</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {docs.map((doc) => (
          <View key={doc.id} style={styles.docRow}>
            <Ionicons name="document-text-outline" size={28} color={colors.textSecondary} style={{ marginRight: 12 }} />
            <View style={styles.docInfo}>
              <Text style={styles.docName} numberOfLines={1}>{doc.name}</Text>
              <Text style={styles.docDate}>Updated on: {doc.updatedDate}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(doc.id)} style={styles.docAction}>
              <Ionicons name="trash-outline" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.docAction} onPress={() => Alert.alert('Download', 'Downloading...')}>
              <Ionicons name="download-outline" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => Alert.alert('Upload', 'Select document to upload')}>
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const DEMO_DOCS = [
  { id: '1', name: 'RiskProfile_13_19022026143623.pdf', updatedDate: '19 Feb 2026' },
  { id: '2', name: 'RiskProfile_13_19022026143623.pdf', updatedDate: '19 Feb 2026' },
  { id: '3', name: 'RiskProfile_13_19022026143623.pdf', updatedDate: '19 Feb 2026' },
  { id: '4', name: 'RiskProfile_13_19022026143623.pdf', updatedDate: '19 Feb 2026' },
];

function makeStyles(colors: AppColors) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.white },
    iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.background, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 16 },
    icon: { fontSize: 32 },
    searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, backgroundColor: colors.background, borderRadius: 8, paddingHorizontal: 12, height: 44, marginBottom: 12 },
    searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary, marginLeft: 8 },
    countText: { textAlign: 'right', paddingHorizontal: 16, fontSize: 12, color: colors.textSecondary, marginBottom: 8 },
    list: { paddingHorizontal: 16, paddingBottom: 80 },
    docRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 8, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    docInfo: { flex: 1 },
    docName: { fontSize: 13, fontWeight: '500', color: colors.textPrimary },
    docDate: { fontSize: 11, color: colors.textTertiary, marginTop: 2 },
    docAction: { padding: 8 },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  });
}
