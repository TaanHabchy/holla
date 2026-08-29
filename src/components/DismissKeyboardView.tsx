import type { ReactNode } from 'react';
import { Keyboard, Platform, TouchableWithoutFeedback, View, type ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
};

/**
 * Numeric keypads (phone-pad, number-pad) have no "Done" key on iOS, so
 * tapping outside is the only way to dismiss them — wrap screen content in
 * this to make that work.
 *
 * On native, RN's touch responder system lets a tapped TextInput claim the
 * touch before this wrapper ever sees it. On web, TouchableWithoutFeedback
 * is a plain DOM onClick, which always bubbles up from the TextInput
 * regardless — so without this guard, focusing any input immediately
 * dismissed (blurred) it again via Keyboard.dismiss().
 */
export function DismissKeyboardView({ children, style }: Props) {
  const handlePress = (e: { target?: unknown; currentTarget?: unknown }) => {
    if (Platform.OS === 'web' && e.target !== e.currentTarget) return;
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress} accessible={false}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </TouchableWithoutFeedback>
  );
}
