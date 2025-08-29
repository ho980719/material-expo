import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

type Props = {
  icon?: string;
  label?: string;
  onPress?: () => void;
  style?: ViewStyle;
};

export function FAB({ label = '＋', onPress, style }: Props) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  return (
    <View style={[styles.container, style]}>
      <Pressable onPress={onPress} style={[styles.fab, { backgroundColor: palette.tint }]}>
        <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', right: 20, bottom: 50 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 24, fontWeight: '700' },
});

export default FAB;


