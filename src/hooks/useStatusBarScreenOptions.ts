import { NativeStackNavigationOptions } from '@react-navigation/native-stack'
import { Platform } from 'react-native'
import { useAppSelector } from './useAppDispatch'

/**
 * Status bar options for native-stack screens on iOS.
 *
 * With UIViewControllerBasedStatusBarAppearance = YES (required by the iOS 27 SDK),
 * react-native-screens' view controllers own the status bar style and visibility,
 * overriding RN's <StatusBar>. Every native stack must set these explicitly.
 * Android is handled by StatusBarModule in App.tsx.
 */
export function useStatusBarScreenOptions(): NativeStackNavigationOptions {
  const showStatusBar = useAppSelector(state => state.options.showStatusBar)
  if (Platform.OS !== 'ios') {
    return {}
  }
  return { statusBarStyle: 'light', statusBarHidden: !showStatusBar }
}
