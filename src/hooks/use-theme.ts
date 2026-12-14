import { useAppContext } from '@/context/app-context';

export function useTheme() {
  const { colors } = useAppContext();
  return colors;
}
