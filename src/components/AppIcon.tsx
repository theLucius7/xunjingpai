import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import { Platform, StyleSheet, useWindowDimensions, type ColorValue } from 'react-native';

// iOS 用系统的 SF Symbols，安卓和网页用 Material Symbols，同一个图标两边名字不同。
// 在这里对应一次，页面里只写我们自己起的名字。
function pair(ios: SFSymbol, android: AndroidSymbol) {
  return { ios, android, web: android };
}

const ICONS = {
  task: pair('checklist', 'checklist'),
  list: pair('list.bullet', 'format_list_bulleted'),
  chart: pair('chart.bar', 'bar_chart'),
  camera: pair('camera', 'photo_camera'),
  photo: pair('photo', 'image'),
  scan: pair('qrcode.viewfinder', 'qr_code_scanner'),
  clock: pair('clock', 'schedule'),
  check: pair('checkmark', 'check'),
  retry: pair('arrow.clockwise', 'refresh'),
  info: pair('info.circle', 'info'),
  settings: pair('gearshape', 'settings'),
  up: pair('chevron.up', 'keyboard_arrow_up'),
  down: pair('chevron.down', 'keyboard_arrow_down'),
  forward: pair('chevron.right', 'chevron_right'),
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
  const { fontScale } = useWindowDimensions(); // 系统设置里的字号倍数，标准字号是 1

  // 安卓上的图标是用字体画的，会跟着系统字号变大，超出方框的部分就被裁掉。
  // 所以先按倍数缩小，变大之后就装得下了。iOS 的图标不受字号影响
  const drawSize = Platform.OS === 'android' ? size / fontScale : size;

  return (
    <SymbolView
      name={ICONS[name]}
      tintColor={color}
      size={drawSize}
      style={[styles.box, { width: size, height: size }]}
    />
  );
}

const styles = StyleSheet.create({
  // 安卓 14 起，大图标放大得少一些，会比方框小，所以居中放
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
