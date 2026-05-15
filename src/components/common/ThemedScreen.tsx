import { ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppColors } from '../../theme/appTheme';

interface ThemedScreenProps {
  children: ReactNode;
  /** 'white' for content screens, 'background' for list/feed screens. Defaults to 'white'. */
  bg?: 'white' | 'background';
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
}

/**
 * Drop-in replacement for SafeAreaView that auto-adapts to dark/light mode.
 * Usage: <ThemedScreen> ... </ThemedScreen>
 * Use bg="background" for screens with scrollable card lists.
 */
export default function ThemedScreen({ children, bg = 'white', style, edges }: ThemedScreenProps) {
  const colors = useAppColors();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors[bg] }, style]} edges={edges}>
      {children}
    </SafeAreaView>
  );
}
