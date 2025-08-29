import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

type Props = TextInputProps & {
  label?: string;
  helperText?: string;
  error?: boolean;
};

export function TextField({ label, helperText, error, style, ...rest }: Props) {
  const scheme = useColorScheme();
  const palette = Colors[scheme ?? 'light'];
  const border = error ? '#d32f2f' : palette.icon;

  return (
    <View style={styles.container}>
      {label ? <Text style={[styles.label, { color: palette.icon }]}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={palette.icon}
        style={[styles.input, { borderColor: border, color: palette.text }, style]}
        {...rest}
      />
      {helperText ? (
        <Text style={[styles.helper, { color: error ? '#d32f2f' : palette.icon }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6, width: '100%' },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  helper: { fontSize: 12 },
});

export default TextField;


