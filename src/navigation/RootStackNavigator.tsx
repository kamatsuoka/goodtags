import CreateLabel from '@app/components/CreateLabel'
import NavHeader from '@app/components/NavHeader'
import TagLabels from '@app/components/TagLabels'
import VideoView from '@app/components/VideoView'
import { useAppSelector, useStatusBarScreenOptions } from '@app/hooks'
import { MainTheme, SansSerifTheme } from '@app/lib/theme'
import AboutScreen from '@app/screens/AboutScreen'
import { FavoritesScreen } from '@app/screens/FavoritesScreen'
import LogsScreen from '@app/screens/LogsScreen'
import RandomScreen from '@app/screens/RandomScreen'
import TagScreen from '@app/screens/TagScreen'
import WelcomeScreen from '@app/screens/WelcomeScreen'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { NavigationContainer, Theme as NavigationTheme } from '@react-navigation/native'
import {
  NativeStackNavigationOptions,
  createNativeStackNavigator,
} from '@react-navigation/native-stack'
import { Provider as PaperProvider } from 'react-native-paper'
import TabNavigator from './TabNavigator'
import { RootStackParamList } from './navigationParams'

const noHorizontalPadding = {
  paddingLeft: 0,
  paddingRight: 0,
}

/**
 * Navigator stack.
 */
export default function RootStackNavigator() {
  const Stack = createNativeStackNavigator<RootStackParamList>()
  const lastVisited = useAppSelector(state => state.visit.lastVisited)
  const serifs = useAppSelector(state => state.options.serifs)
  const homeOrientation: NativeStackNavigationOptions = {
    orientation: 'all',
  }

  const tagOrientation: NativeStackNavigationOptions = {
    orientation: 'all',
  }

  /**
   * Notes: setting animation: none combined with freezeOnBlur
   * on tab navigator leads to wrong renders on the lists.
   */
  const statusBarOptions = useStatusBarScreenOptions()
  const screenOptions: NativeStackNavigationOptions = {
    freezeOnBlur: true,
    headerShown: false,
    animation: 'fade',
    ...statusBarOptions,
  }

  const theme = serifs ? MainTheme : SansSerifTheme

  return (
    <PaperProvider theme={theme}>
      <BottomSheetModalProvider>
        <NavigationContainer theme={theme as unknown as NavigationTheme}>
          <Stack.Navigator
            initialRouteName={lastVisited ? 'Tabs' : 'Welcome'}
            screenOptions={screenOptions}
          >
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Tabs" component={TabNavigator} options={homeOrientation} />
            <Stack.Screen name="Tag" component={TagScreen} options={tagOrientation} />
            <Stack.Screen name="Favorites" component={FavoritesScreen} options={homeOrientation} />
            <Stack.Screen name="Random" component={RandomScreen} options={tagOrientation} />
            <Stack.Group
              screenOptions={{
                headerShown: true,
                headerBackVisible: false,
                headerStyle: {
                  backgroundColor: theme.colors.inversePrimary,
                },
                headerTitleStyle: {
                  fontFamily: theme.fonts.titleSmall.fontFamily,
                },
                contentStyle: noHorizontalPadding,
                headerTitleAlign: 'center',
              }}
            >
              <Stack.Screen
                name="About"
                component={AboutScreen}
                options={{
                  headerShown: false,
                  ...homeOrientation,
                }}
              />
              <Stack.Screen
                name="TagLabels"
                component={TagLabels}
                options={{
                  title: 'labels',
                  header: NavHeader,
                  ...tagOrientation,
                }}
              />
              <Stack.Screen
                name="TagVideos"
                component={VideoView}
                options={{
                  title: 'videos',
                  header: NavHeader,
                  ...tagOrientation,
                }}
              />
              <Stack.Screen
                name="CreateLabel"
                component={CreateLabel}
                options={{
                  title: 'new label',
                  headerBackTitle: 'cancel',
                  header: NavHeader,
                  orientation: 'all',
                }}
              />
              <Stack.Screen
                name="Logs"
                component={LogsScreen}
                options={{
                  title: 'logs',
                  header: NavHeader,
                  orientation: 'portrait',
                }}
              />
            </Stack.Group>
          </Stack.Navigator>
        </NavigationContainer>
      </BottomSheetModalProvider>
    </PaperProvider>
  )
}
