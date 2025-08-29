import { useColorScheme as useRNColorScheme } from 'react-native';

// Follow system color scheme (light/dark)
export function useColorScheme(): 'light' | 'dark' {
  return (useRNColorScheme() as 'light' | 'dark') ?? 'light';
}
