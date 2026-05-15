import { useWindowDimensions } from 'react-native';

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const isSmall = width < 600;
  const isMedium = width >= 600 && width < 1024;
  const isLarge = width >= 1024;

  const contentMaxWidth = 1200;
  const containerPadding = isLarge ? (width - contentMaxWidth) / 2 : 0;

  return {
    width,
    height,
    isSmall,
    isMedium,
    isLarge,
    contentMaxWidth,
    containerPadding,
  };
};
