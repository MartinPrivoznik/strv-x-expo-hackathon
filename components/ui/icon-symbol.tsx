// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  'chevron.down': 'expand-more',
  'chevron.up': 'expand-less',
  'info.circle': 'info-outline',
  'arrow.uturn.backward': 'undo',
  'arrow.left': 'arrow-back',
  xmark: 'close',
  checkmark: 'check',
  'checkmark.circle.fill': 'check-circle',
  'exclamationmark.triangle': 'warning',
  'person.crop.circle': 'person',
  bell: 'notifications-none',
  'bell.fill': 'notifications',
  flame: 'whatshot',
  leaf: 'eco',
  'cup.and.saucer': 'local-cafe',
  'thermometer.medium': 'thermostat',
  trash: 'delete-outline',
  'arrow.right.circle.fill': 'arrow-circle-right',
} as unknown as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
