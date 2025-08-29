import React, { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Surface from './Surface';

type Props = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  maxWidth?: number;
}>;

export function ModalCard({ visible, onClose, children, maxWidth = 560 }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.center} pointerEvents="box-none">
          <Surface style={[styles.card, { maxWidth }]}>{children}</Surface>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    padding: 16,
  },
});

export default ModalCard;


