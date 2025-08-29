import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

type ButtonProps = {
  title: string;
  onPress?: () => void | Promise<void>;
  variant?: 'filled' | 'outlined' | 'text';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'filled', disabled, loading, style }: ButtonProps) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  // 사용자 style이 마지막에 오도록 하여 variant 기본 스타일을 덮어쓸 수 있게 함

  const variants: Record<string, ViewStyle> = {
    filled: { backgroundColor: palette.tint, borderColor: 'transparent' },
    outlined: { backgroundColor: 'transparent', borderColor: palette.tint, borderWidth: 1 },
    text: { backgroundColor: 'transparent' },
  };

  const textColor = variant === 'filled' ? Colors[scheme ?? 'light'].background : palette.tint;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variants[variant],
        pressed && { opacity: 0.85 },
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default Button;


