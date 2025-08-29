import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import React, { useState } from 'react';
import { View } from 'react-native';

export type ZoneFormValue = {
  id?: number;
  name: string;
  memo?: string | null;
};

type Props = {
  initial?: ZoneFormValue;
  onSubmit: (v: ZoneFormValue) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

export default function ZoneForm({ initial, onSubmit, onCancel, onDelete }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [memo, setMemo] = useState(initial?.memo ?? '');

  return (
    <View style={{ gap: 12 }}>
      <TextField label="창고 이름" value={name} onChangeText={setName} placeholder="이름" />
      <TextField label="메모" value={memo ?? ''} onChangeText={setMemo} placeholder="메모(선택)" />
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
        {initial?.id ? (
          <Button title="삭제" variant="outlined" style={{ outlineColor: 'red', borderColor: 'red', borderWidth: 1 }} onPress={onDelete} />
        ) : <View />}
        <Button title="취소" variant="outlined" onPress={onCancel} />
        <Button title="저장" onPress={() => onSubmit({ id: initial?.id, name, memo })} />
      </View>
    </View>
  );
}


