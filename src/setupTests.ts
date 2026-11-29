// Minimal test setup for React Native environment.
import 'react-native-gesture-handler/jestSetup'

// Extend expect (added also via jest.config but harmless)
import '@testing-library/jest-native/extend-expect'

// Render children immediately so PersistGate never triggers async state updates in tests.
jest.mock('redux-persist/integration/react', () => ({
  PersistGate: ({ children }: { children: any }) => children,
}))

// Mock redux-persist so `persistReducer` doesn't require native storage at module load.
jest.mock('redux-persist', () => {
  const real = jest.requireActual('redux-persist')
  return {
    ...real,
    persistReducer: (config: any, reducers: any) => reducers,
    persistStore: (_store: any) => ({
      subscribe: () => {},
      getState: () => ({}),
      dispatch: () => {},
      purge: () => {},
      flush: async () => {},
    }),
  }
})

// Reanimated 4.7+ resolves initializers.native.ts under Jest, which calls
// setCSSEventHandler on the JS fallback module and throws. Stub it out.
jest.mock('react-native-reanimated/src/initializers', () => ({
  initializeReanimatedModule: () => {},
}))

// Mock only the modules we directly rely on that are problematic in Node.
jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'))

jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))

// Expo module mocks (enough for tests using sqlUtil etc.)
jest.mock('expo-asset', () => ({
  Asset: {
    fromModule: () => ({ uri: 'mock-asset-uri' }),
  },
}))

jest.mock('expo-constants', () => ({
  default: { expoConfig: {}, manifest: {}, appOwnership: 'standalone' },
}))

jest.mock('expo-file-system', () => {
  const mockFileConstructor: any = jest.fn().mockImplementation(uri => ({
    exists: true,
    uri: typeof uri === 'string' ? uri : '/mock-file/',
    text: jest.fn(async () => '{}'),
    write: jest.fn(),
    copy: jest.fn(),
    move: jest.fn(async () => {}),
    delete: jest.fn(),
  }))
  mockFileConstructor.downloadFileAsync = jest.fn(async (_url, destination) => ({
    uri: destination.uri || '/mock-downloaded-file/',
    exists: true,
  }))

  return {
    documentDirectory: '/data/',
    Paths: {
      cache: { uri: '/cache/' },
      document: { uri: '/data/' },
    },
    Directory: jest.fn().mockImplementation(() => ({
      exists: true,
      uri: '/mock-dir/',
      create: jest.fn(async () => {}),
      delete: jest.fn(),
    })),
    File: mockFileConstructor,
  }
})

// Mock the legacy entrypoint to avoid pulling in native expo-modules-core
// (which references EventEmitter) during Jest runs.
jest.mock('expo-file-system/legacy', () => ({
  copyAsync: jest.fn(async ({ _, to }: any) => ({ uri: to, exists: true })),
}))

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => ({
    getAllAsync: async () => [],
    closeAsync: () => {},
  })),
}))

// Mock vector icons (avoids loading expo-font/expo-modules-core in tests)
jest.mock('@expo/vector-icons', () => ({
  MaterialCommunityIcons: ({ _name, _size }: any) => null,
  Ionicons: ({ _name, _size }: any) => null,
  FontAwesome: ({ _name, _size }: any) => null,
}))

// Mock FlashList to avoid ESM/transform issues from the package in node/Jest
jest.mock('@shopify/flash-list', () => {
  const React = require('react')
  return {
    FlashList: ({ data = [], ListEmptyComponent, renderItem }: any) => {
      if (!data || data.length === 0) {
        return ListEmptyComponent ? ListEmptyComponent() : React.createElement(React.Fragment, null)
      }
      return React.createElement(
        React.Fragment,
        null,
        ...data.map((item: any, index: number) => renderItem({ item, index })),
      )
    },
  }
})

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(),
    setPlaybackRate: jest.fn(),
    setVolume: jest.fn(),
  })),
  setAudioModeAsync: jest.fn(async () => {}),
}))

jest.mock('react-native-pdf-renderer', () => 'PdfRendererView')
jest.mock('react-native-webview', () => 'WebView')
jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(async () => ({ assets: [] })),
  pickSingle: jest.fn(async () => ({})),
  isErrorWithCode: () => false,
  errorCodes: {},
}))

// Navigation helpers
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native')
  return {
    ...actual,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      setOptions: jest.fn(),
    }),
    useRoute: () => ({ params: {} }),
    useFocusEffect: jest.fn(),
  }
})

// Safe area context
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

// Suppress noisy warnings
const originalWarn = console.warn
const originalError = console.error
const originalLog = console.log

console.warn = (...args: any[]) => {
  const msg = args[0]
  if (
    typeof msg === 'string' &&
    (msg.includes('[Reanimated]') ||
      msg.includes('deprecated') ||
      msg.includes('Require cycle') ||
      msg.includes('EXNativeModulesProxy') ||
      msg.includes('expo-modules-core') ||
      msg.includes('process.env.EXPO_OS') ||
      msg.includes('babel-preset-expo'))
  ) {
    return
  }
  originalWarn(...args)
}

console.error = (...args: any[]) => {
  const msgStr = args.join(' ')
  if (
    msgStr.includes('Error checking backup reminder') ||
    msgStr.includes('this.props.persistor.subscribe is not a function') ||
    msgStr.includes('SafeAreaProviderCompat') ||
    msgStr.includes("Cannot read properties of undefined (reading 'Consumer')")
  ) {
    return
  }
  originalError(...args)
}

console.log = (...args: any[]) => {
  const msg = args[0]
  if (
    typeof msg === 'string' &&
    (msg.includes('persistConfig.version=') || msg.includes('Adding favorite tag'))
  ) {
    return
  }
  originalLog(...args)
}

// Debug-level logs are pure noise in test output (e.g. the DB update-flow progress
// logs and per-query search logging). Silence them; no test asserts on console.debug.
console.debug = () => {}
