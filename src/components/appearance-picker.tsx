import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useSettings, type Appearance } from '@/store/settings';

const OPTIONS: { label: string; value: Appearance }[] = [
  { label: 'System default', value: 'system' },
  { label: 'Light mode', value: 'light' },
  { label: 'Dark mode', value: 'dark' },
];

/** Settings rows for following the device's light or dark mode, or keeping one. */
export function AppearancePicker() {
  const appearance = useSettings((s) => s.appearance);
  const setAppearance = useSettings((s) => s.setAppearance);
  const accent = useSettings((s) => s.color);
  return (
    <View accessibilityRole="radiogroup">
      {OPTIONS.map((o) => {
        const active = o.value === appearance;
        return (
          <Pressable
            key={o.value}
            onPress={() => setAppearance(o.value)}
            accessibilityRole="radio"
            aria-checked={active}
            accessibilityLabel={o.label}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <ThemedText>{o.label}</ThemedText>
            {active && <Check size={22} strokeWidth={3} color={accent} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    gap: Spacing.three,
  },
  pressed: { opacity: 0.6 },
});
