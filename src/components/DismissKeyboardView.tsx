import type { ReactNode } from 'react';
import { Keyboard, TouchableWithoutFeedback, View, type ViewStyle } from 'react-native';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
};

/**
 * Numeric keypads (phone-pad, number-pad) have no "Done" key on iOS, so
 * tapping outside is the only way to dismiss them — wrap screen content in
 * this to make that work.
 */
export function DismissKeyboardView({ children, style }: Props) {
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[{ flex: 1 }, style]}>{children}</View>
    </TouchableWithoutFeedback>
  );
}
