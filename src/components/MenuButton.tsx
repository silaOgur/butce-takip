import { Pressable, StyleSheet, View } from 'react-native';

type MenuButtonProps = {
  onPress: () => void;
};

export function MenuButton({ onPress }: MenuButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Menüyü aç"
      accessibilityHint="Üç sayfa arasında geçiş yapabileceğiniz menüyü açar"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View accessible={false} style={styles.icon}>
        <View style={styles.line} />
        <View style={styles.line} />
        <View style={styles.line} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    marginLeft: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  pressed: { backgroundColor: '#E8F0EC' },
  icon: { gap: 4 },
  line: { width: 22, height: 2, borderRadius: 1, backgroundColor: '#182D27' },
});
