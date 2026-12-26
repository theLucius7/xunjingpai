import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { PageBody } from '@/components/PageBody';
import { CHECK_ITEMS } from '@/constants/check-items';
import type { Category } from '@/constants/hazards';
import { cardStyle, Colors } from '@/constants/theme';

const RESULTS = ['正常', '异常'] as const;

type Result = (typeof RESULTS)[number];

// 逐项检查的表单。一开始哪一项都不选，也没有“全部正常”，这样每一项都得真的看一眼
export function CheckForm({ onSubmit }: { onSubmit: (abnormal: Category[]) => void }) {
  // 每一项选了什么，没选的没有
  const [results, setResults] = useState<Partial<Record<Category, Result>>>({});

  const left = CHECK_ITEMS.filter(({ category }) => !results[category]).length;

  function submit() {
    const abnormal = CHECK_ITEMS.filter(({ category }) => results[category] === '异常');
    onSubmit(abnormal.map(({ category }) => category));
  }

  return (
    <PageBody
      footer={
        // 没查完不能提交，按钮上写明还差几项
        <AppButton
          title={left > 0 ? `还有 ${left} 项没有检查` : '提交检查'}
          disabled={left > 0}
          onPress={submit}
        />
      }>
      {CHECK_ITEMS.map(({ category, title, standard }) => (
        <View key={category} style={styles.card}>
          <View style={styles.text}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.standard}>{standard}</Text>
          </View>
          <View style={styles.options}>
            {RESULTS.map((result) => {
              const selected = results[category] === result;
              const abnormal = result === '异常';
              const color = abnormal ? Colors.card : Colors.text;
              return (
                <Pressable
                  key={result}
                  accessibilityRole="button"
                  accessibilityLabel={`${title}${result}`}
                  accessibilityState={{ selected }}
                  onPress={() => setResults({ ...results, [category]: result })}
                  style={[
                    styles.option,
                    // 异常用深色底，一眼就能和正常分开
                    selected && (abnormal ? styles.abnormal : styles.normal),
                  ]}>
                  {selected && (
                    <AppIcon name={abnormal ? 'warning' : 'check'} color={color} size={16} />
                  )}
                  <Text style={[styles.optionText, selected && [styles.selected, { color }]]}>
                    {result}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </PageBody>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    flexDirection: 'row',
    flexWrap: 'wrap', // 系统字号调大后一行放不下，两个按钮就一起换到下一行
    alignItems: 'center',
    gap: 8,
    padding: 12,
  },
  text: {
    flex: 1,
    minWidth: 120,
    gap: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  standard: {
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  options: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    minWidth: 72,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  normal: {
    borderColor: Colors.text,
    backgroundColor: Colors.fill,
  },
  abnormal: {
    borderColor: Colors.text,
    backgroundColor: Colors.text,
  },
  optionText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  selected: {
    fontWeight: '700',
  },
});
