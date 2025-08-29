import { Button } from '@/components/ui/Button';
import Select, { Option } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import React, { useState } from 'react';
import { View } from 'react-native';

export type MaterialFormValue = {
  id?: number;
  name: string;
  quantity: number;
  zone_id: number;
};

type Props = {
  initial?: MaterialFormValue;
  zones?: Option[];
  onSubmit: (v: MaterialFormValue) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

export default function MaterialForm({ initial, zones = [], onSubmit, onCancel, onDelete }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? '0'));
  
  const [zoneId, setZoneId] = useState<string | number>(initial?.zone_id ?? '');

  // 전체 옵션을 제외한 실제 창고만 필터
  const zoneOptions = zones.filter(z => z.value !== '');

  return (
    <View style={{ gap: 12 }}>
      <TextField label="자재 이름" value={name} onChangeText={setName} placeholder="이름" />
      <TextField label="수량" value={quantity} onChangeText={setQuantity} placeholder="숫자" keyboardType="numeric" />
      <Select 
        label="창고" 
        value={zoneId} 
        onChange={setZoneId} 
        options={zoneOptions} 
        placeholder="창고를 선택하세요"
        searchable={zoneOptions.length > 5}
        searchPlaceholder="창고 검색..."
      />
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
        {initial?.id ? (
          <Button title="삭제" variant="outlined" style={{ outlineColor: 'red', borderColor: 'red', borderWidth: 1 }} onPress={onDelete} />
        ) : <View />}
        <Button title="취소" variant="outlined" onPress={onCancel} />
        <Button 
          title="저장" 
          onPress={() => onSubmit({ 
            id: initial?.id, 
            name, 
            quantity: Number(quantity), 
            zone_id: Number(zoneId) 
          })} 
        />
      </View>
    </View>
  );
}


