import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppColors } from '../../theme/appTheme';

interface ScreenHeaderProps {
  title: string;
  rightLabel?: string;
  onRightPress?: () => void;
  color?: string;
  rightElement?: React.ReactNode;
}

export default function ScreenHeader({ title, rightLabel, onRightPress, color, rightElement }: ScreenHeaderProps) {
  const router = useRouter();
  const colors = useAppColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.white }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
      </TouchableOpacity>
      <Text style={[styles.title, { color: color || colors.textPrimary }]}>{title}</Text>
      {rightElement ? (
        rightElement
      ) : rightLabel ? (
        <TouchableOpacity onPress={onRightPress} style={styles.rightBtn}>
          <Text style={[styles.rightLabel, { color: colors.red }]}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: { padding: 4 },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  rightBtn: { padding: 4 },
  rightLabel: { fontSize: 14, fontWeight: '500' },
  placeholder: { width: 30 },
});
