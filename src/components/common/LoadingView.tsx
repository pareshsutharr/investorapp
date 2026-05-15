import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAppColors } from '../../theme/appTheme';

export default function LoadingView() {
  const colors = useAppColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.green} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
