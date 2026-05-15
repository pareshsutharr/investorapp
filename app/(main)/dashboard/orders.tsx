import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { getOrdersApi } from '../../../src/api/portfolio';

interface Order {
  schemeName: string;
  orderType: string;
  amount: number;
  status: string;
  orderDate?: string;
  folioNo?: string;
}

const STATUS_COLOR: Record<string, string> = {
  Initiated: Colors.orange ?? '#F97316',
  Processed: Colors.green,
  Rejected: Colors.red,
  Cancelled: Colors.red,
};

export default function AllOrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchOrders = useCallback(async (pageIndex: number, append = false) => {
    try {
      const res = await getOrdersApi({ pageIndex });
      const items: Order[] = res.data?.data || res.data?.Data || res.data?.Items || [];
      if (append) {
        setOrders((prev) => [...prev, ...items]);
      } else {
        setOrders(items);
      }
      setHasMore(items.length >= 20);
    } catch {
      if (!append) setOrders([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(1);
  }, [fetchOrders]);

  const loadMore = () => {
    if (!hasMore || loadingMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    setLoadingMore(true);
    fetchOrders(nextPage, true);
  };

  const renderOrder = ({ item }: { item: Order }) => {
    const statusColor = STATUS_COLOR[item.status] || Colors.textSecondary;
    return (
      <View style={styles.card}>
        <View style={styles.cardLeft}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{item.schemeName?.charAt(0) || 'F'}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.schemeName} numberOfLines={2}>{item.schemeName}</Text>
          <Text style={styles.orderType}>{item.orderType}</Text>
          {item.orderDate ? <Text style={styles.date}>{item.orderDate}</Text> : null}
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.amount}>₹{item.amount?.toLocaleString('en-IN')}</Text>
          <Text style={[styles.status, { color: statusColor }]}>{item.status}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Orders</Text>
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="receipt-outline" size={48} color={Colors.textTertiary} />
          <Text style={styles.emptyText}>No orders found</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 16 }} />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, color: Colors.textSecondary, marginTop: 12 },
  list: { padding: 12 },
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: Colors.white, borderRadius: 10, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  cardLeft: { marginRight: 12 },
  logo: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: Colors.white, fontWeight: '700', fontSize: 16 },
  cardBody: { flex: 1 },
  schemeName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4 },
  orderType: { fontSize: 12, color: Colors.textSecondary },
  date: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', minWidth: 80 },
  amount: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  status: { fontSize: 12, fontWeight: '600', marginTop: 4 },
});
