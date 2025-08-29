import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { PropsWithChildren } from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type SurfaceProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  elevation?: number;
}>;

export function Surface({ children, style, elevation = 2 }: SurfaceProps) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: palette.background },
        shadowStyle(elevation, scheme === 'dark'),
        style,
      ]}
    >
      {children}
    </View>
  );
}

function shadowStyle(elevation: number, isDark?: boolean): ViewStyle {
  if (Platform.OS === 'android') {
    return { elevation };
  }
  const opacity = Math.min(0.15 + elevation * 0.02, 0.35);
  return {
    shadowColor: '#000',
    shadowOpacity: isDark ? opacity * 0.8 : opacity,
    shadowRadius: 4 + elevation,
    shadowOffset: { width: 0, height: Math.max(1, Math.floor(elevation / 2)) },
  } as ViewStyle;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    padding: 12,
  },
});

export default Surface;


