import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { type PropsWithChildren, useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, BackHandler, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius } from '@/theme/tokens';

import { Text, type TextRef } from './text';

const Backdrop = (props: BottomSheetBackdropProps) => (
  <BottomSheetBackdrop
    {...props}
    appearsOnIndex={0}
    disappearsOnIndex={-1}
    opacity={0.55}
    pressBehavior="close"
    accessibilityLabel="Close"
    style={[props.style, { backgroundColor: colors.bg }]}
  />
);

type SheetProps = PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  /** Read out when the sheet opens. */
  title: string;
}>;

/** As tall as its content, up to 90% of the screen; after that it scrolls. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const modal = useRef<BottomSheetModal>(null);
  const heading = useRef<TextRef>(null);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const wanted = useRef(open);
  const closing = useRef(false);
  const shown = useRef(false);

  useEffect(() => {
    wanted.current = open;
    if (open && !shown.current) {
      shown.current = true;
      modal.current?.present();
    } else if (!open && shown.current && !closing.current) {
      closing.current = true;
      modal.current?.dismiss();
    }
  }, [open]);

  const onDismiss = useCallback(() => {
    const closedByApp = closing.current;
    closing.current = false;
    shown.current = false;
    if (!closedByApp) {
      onClose();
    } else if (wanted.current) {
      // Opened again while it was still sliding away. The library ignores present() until now.
      shown.current = true;
      modal.current?.present();
    }
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [open, onClose]);

  return (
    <BottomSheetModal
      ref={modal}
      // Otherwise the whole sheet is one element and nothing inside it can be reached.
      accessible={false}
      backdropComponent={Backdrop}
      backgroundStyle={{ backgroundColor: colors.surface, borderRadius: radius['sheet-lg'] }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40, height: 4 }}
      maxDynamicContentSize={height * 0.9}
      onChange={(index) => {
        if (index >= 0 && heading.current) {
          AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus');
        }
      }}
      onDismiss={onDismiss}
    >
      <BottomSheetScrollView
        accessibilityViewIsModal
        contentContainerStyle={{ gap: 12, padding: 24, paddingBottom: insets.bottom + 24 }}
      >
        <Text ref={heading} accessibilityRole="header" variant="display-md" className="text-center">
          {title}
        </Text>
        {children}
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}
