import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { ChipGroup } from '@/components/ChipGroup';
import {
  CATEGORIES,
  LEVEL_COLORS,
  LEVELS,
  type Category,
  type Level,
} from '@/constants/hazards';
import { Colors } from '@/constants/theme';

// 表单内容。类别和等级为 null 表示还没选
export type HazardDraft = {
  category: Category | null;
  level: Level | null;
  evidence: string;
  suggestion: string;
};

type Props = {
  value: HazardDraft;
  onChange: (value: HazardDraft) => void;
};

// 隐患信息的四项内容。AI 填好的和手动填写的，用的是同一个表单
export function HazardForm({ value, onChange }: Props) {
  // 类别选项平时收起，点一下展开。还没选的时候直接展开，少点一次
  const [open, setOpen] = useState(value.category === null);

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text style={styles.label}>隐患类别</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          style={styles.select}>
          <Text style={value.category ? styles.selectText : styles.placeholder}>
            {value.category ?? '请选择'}
          </Text>
          <AppIcon name={open ? 'up' : 'down'} color={Colors.text} />
        </Pressable>
        {open && (
          <ChipGroup
            options={CATEGORIES}
            value={value.category}
            onChange={(category) => {
              onChange({ ...value, category });
              setOpen(false);
            }}
          />
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>风险等级</Text>
        <View style={styles.levels}>
          {LEVELS.map((level) => {
            const selected = level === value.level;
            const colors = LEVEL_COLORS[level];
            return (
              <Pressable
                key={level}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => onChange({ ...value, level })}
                style={[
                  styles.level,
                  selected && { borderColor: colors.bar, backgroundColor: colors.background },
                ]}>
                {selected && <AppIcon name="check" color={colors.text} size={18} />}
                <Text style={[styles.levelText, selected && { color: colors.text }]}>{level}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>判断依据</Text>
        <TextInput
          multiline
          accessibilityLabel="判断依据"
          placeholder="看到了什么问题"
          placeholderTextColor={Colors.outline}
          value={value.evidence}
          onChangeText={(evidence) => onChange({ ...value, evidence })}
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>整改建议</Text>
        <TextInput
          multiline
          accessibilityLabel="整改建议"
          placeholder="应该怎么处理"
          placeholderTextColor={Colors.outline}
          value={value.suggestion}
          onChangeText={(suggestion) => onChange({ ...value, suggestion })}
          style={styles.input}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 14,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  select: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  selectText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  placeholder: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  levels: {
    flexDirection: 'row',
    gap: 8,
  },
  level: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  levelText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  input: {
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    fontSize: 15,
    lineHeight: 22,
    textAlignVertical: 'top', // 安卓默认垂直居中，改成从顶部开始
    color: Colors.text,
    backgroundColor: Colors.card,
  },
});
