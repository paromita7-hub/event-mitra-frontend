import { Platform, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/colors';
import { useResponsive } from './useResponsive';

const TAB_BAR_BASE_HEIGHT = 56;
const TAB_BAR_FLOATING_HEIGHT = 70;
const FLOATING_BOTTOM_OFFSET = 24;
const SCROLL_EXTRA_PADDING = 16;

/**
 * Shared safe-area + tab bar metrics for organizer tabs.
 * Keeps bottom nav above system gesture/home bars and scroll content clear of the tab bar.
 */
export function useOrganizerTabBarInsets() {
  const insets = useSafeAreaInsets();
  const { isMedium, isLarge } = useResponsive();
  const isFloating = isMedium || isLarge;

  const bottomInset = insets.bottom || (Platform.OS === 'ios' ? 20 : 8);

  const tabBarHeight = isFloating
    ? TAB_BAR_FLOATING_HEIGHT + bottomInset
    : TAB_BAR_BASE_HEIGHT + bottomInset;

  const scrollPaddingBottom = isFloating
    ? TAB_BAR_FLOATING_HEIGHT + FLOATING_BOTTOM_OFFSET + bottomInset + SCROLL_EXTRA_PADDING
    : TAB_BAR_BASE_HEIGHT + bottomInset + SCROLL_EXTRA_PADDING;

  const tabBarStyle: ViewStyle = {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.border,
    borderTopWidth: isFloating ? 0 : 1,
    height: tabBarHeight,
    paddingBottom: bottomInset,
    paddingTop: isFloating ? 10 : 8,
    elevation: isFloating ? 5 : 0,
    position: isFloating ? 'absolute' : 'relative',
    bottom: isFloating ? FLOATING_BOTTOM_OFFSET + bottomInset : 0,
    borderRadius: isFloating ? 35 : 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isFloating ? 0.3 : 0,
    shadowRadius: 10,
  };

  return {
    bottomInset,
    isFloating,
    scrollPaddingBottom,
    tabBarHeight,
    tabBarStyle,
  };
}

/** Bottom padding for organizer stack screens (no tab bar). */
export function useOrganizerStackScrollPadding(extra = 24) {
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom || (Platform.OS === 'ios' ? 20 : 8);
  return bottomInset + extra;
}

/** Sticky footer on create/edit forms — keeps actions above the system nav bar. */
export function useOrganizerFormFooterInsets() {
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom || (Platform.OS === 'ios' ? 20 : 8);
  const footerBarHeight = 56 + 16;

  return {
    footerPaddingBottom: bottomInset + 16,
    scrollPaddingBottom: footerBarHeight + bottomInset + 48,
  };
}
