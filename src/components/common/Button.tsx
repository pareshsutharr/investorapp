import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { useAppColors, useIsDarkMode } from '../../theme/appTheme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'green' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const colors = useAppColors();
  const isDarkMode = useIsDarkMode();
  const outlineColor = isDarkMode ? colors.textPrimary : colors.primary;
  const variantStyles = {
    primary: { backgroundColor: colors.primary },
    secondary: { backgroundColor: colors.green },
    green: { backgroundColor: colors.green },
    outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: outlineColor },
  };
  const textStyles = {
    primary: { color: '#FFFFFF' },
    secondary: { color: '#FFFFFF' },
    green: { color: '#FFFFFF' },
    outline: { color: outlineColor },
  };

  return (
    <TouchableOpacity
      style={[
        styles.base,
        variantStyles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? outlineColor : '#FFFFFF'} />
      ) : (
        <Text style={[styles.text, textStyles[variant], textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  disabled: { opacity: 0.5 },
  text: { fontSize: 14, fontWeight: '700', letterSpacing: 0.5 },
});
