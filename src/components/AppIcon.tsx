import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { ColorValue } from 'react-native';

// iOS 用系统的 SF Symbols，安卓和网页用 Material Symbols，同一个图标两边名字不同。
// 在这里对应一次，页面里只写我们自己起的名字。
function pair(ios: SFSymbol, android: AndroidSymbol) {
  return { ios, android, web: android };
}

const ICONS = {
  list: pair('list.bullet', 'format_list_bulleted'),
  chart: pair('chart.bar', 'bar_chart'),
  camera: pair('camera', 'photo_camera'),
  photo: pair('photo', 'image'),
  check: pair('checkmark', 'check'),
  retry: pair('arrow.clockwise', 'refresh'),
  info: pair('info.circle', 'info'),
  up: pair('chevron.up', 'keyboard_arrow_up'),
  down: pair('chevron.down', 'keyboard_arrow_down'),
  // 下面八个对应八种隐患类别
  leak: pair('drop', 'water_drop'),
  guard: pair('shield', 'shield'),
  gauge: pair('gauge', 'speed'),
  fire: pair('flame', 'fire_extinguisher'),
  worker: pair('person', 'engineering'),
  warning: pair('exclamationmark.triangle', 'warning'),
  electric: pair('bolt', 'bolt'),
  other: pair('ellipsis.circle', 'more_horiz'),
};

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  color: ColorValue;
  size?: number;
};

export function AppIcon({ name, color, size = 22 }: Props) {
  return <SymbolView name={ICONS[name]} tintColor={color} size={size} />;
}
