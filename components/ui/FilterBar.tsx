import React, { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

type Props = PropsWithChildren<{
  right?: React.ReactNode;
  style?: ViewStyle;
  isTablet?: boolean;
}>;

export default function FilterBar({ children, right, style, isTablet }: Props) {
  return (
    <View style={[styles.root, isTablet ? styles.row : styles.col, style]}>
      <View style={[styles.left, isTablet ? styles.row : styles.col]}>{children}</View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12, width: '100%', alignItems: 'stretch', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  col: { flexDirection: 'column', width: '100%' },
  left: { gap: 8, alignItems: 'stretch', flexWrap: 'wrap', flex: 1 },
  right: { alignItems: 'center', justifyContent: 'center' },
});


