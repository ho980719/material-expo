import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

type Props = {
  icon: string; // simple text icon for now
  color?: 'primary' | 'danger' | 'default';
  onPress?: () => void;
  style?: ViewStyle;
};

export function IconButton({ icon, color = 'default', onPress, style }: Props) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const border = color === 'danger' ? '#ef4444' : palette.tint;
  const fg = color === 'danger' ? '#ef4444' : palette.tint;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [
      styles.base,
      { borderColor: border },
      pressed && { opacity: 0.85 },
      style,
    ]}>
      <Text style={[styles.icon, { color: fg }]}>{icon}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  icon: { fontSize: 16, fontWeight: '700' },
});

export default IconButton;


