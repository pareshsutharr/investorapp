import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../constants/Colors';
import { useAppColors } from '../../theme/appTheme';

interface FundListItemProps {
  name: string;
  category: string;
  rating?: number;
  returns?: number;
  returnPeriod?: string;
  logoUrl?: string;
  onPress?: () => void;
  showRemove?: boolean;
  onRemove?: () => void;
}

export default function FundListItem({
  name,
  category,
  rating,
  returns,
  returnPeriod = '3Y',
  logoUrl,
  onPress,
  showRemove = false,
  onRemove,
}: FundListItemProps) {
  const colors = useAppColors();
  const isPositive = returns !== undefined && returns >= 0;

  return (
    <TouchableOpacity style={[styles.container, { borderBottomColor: colors.divider }]} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.logo}>
        {logoUrl ? (
          <Image source={{ uri: logoUrl }} style={styles.logoImg} resizeMode="contain" />
        ) : (
          <View style={[styles.logoPlaceholder, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>{name.charAt(0)}</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>{name}</Text>
        <View style={styles.meta}>
          <Text style={[styles.category, { color: colors.textSecondary }]}>{category}</Text>
          {rating !== undefined && (
            <Ionicons name="star" size={12} color={Colors.orange} style={{ marginLeft: 4 }} />
          )}
        </View>
      </View>

      {returns !== undefined && (
        <View style={styles.returns}>
          <Text style={[styles.returnValue, { color: isPositive ? colors.green : colors.red }]}>
            {isPositive ? '+' : ''}{returns.toFixed(2)}%
          </Text>
          <Text style={[styles.returnPeriod, { color: colors.textTertiary }]}>{returnPeriod}</Text>
        </View>
      )}

      {showRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
          <Ionicons name="close-circle-outline" size={22} color={colors.textTertiary} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  logo: { width: 40, height: 40, marginRight: 12 },
  logoImg: { width: 40, height: 40, borderRadius: 20 },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  info: { flex: 1, marginRight: 8 },
  name: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  category: { fontSize: 12 },
  returns: { alignItems: 'flex-end' },
  returnValue: { fontSize: 14, fontWeight: '700' },
  returnPeriod: { fontSize: 11, marginTop: 2 },
  positive: { color: Colors.green },
  negative: { color: Colors.red },
  removeBtn: { padding: 4, marginLeft: 8 },
});
