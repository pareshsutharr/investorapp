import { StyleSheet } from 'react-native';
import { Colors } from './Colors';

export const Typography = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', color: Colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  h3: { fontSize: 18, fontWeight: '600', color: Colors.textPrimary },
  h4: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400', color: Colors.textPrimary },
  bodySmall: { fontSize: 12, fontWeight: '400', color: Colors.textSecondary },
  caption: { fontSize: 11, fontWeight: '400', color: Colors.textTertiary },
  label: { fontSize: 13, fontWeight: '500', color: Colors.textSecondary },
  buttonText: { fontSize: 14, fontWeight: '700', letterSpacing: 0.5 },
  amount: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  amountLarge: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  positive: { fontSize: 14, fontWeight: '600', color: Colors.green },
  negative: { fontSize: 14, fontWeight: '600', color: Colors.red },
  link: { fontSize: 14, fontWeight: '500', color: Colors.primary, textDecorationLine: 'underline' },
});
