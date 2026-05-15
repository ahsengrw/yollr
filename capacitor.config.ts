import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yollrapp.feed',
  appName: 'yollr-app',
  webDir: 'out',
  server: {
    androidScheme: 'https', // <-- Fixes absolute path resolution & CORS on Android
    iosScheme: 'https',     // <-- Fixes absolute path resolution on iOS
    cleartext: true
  }
};

export default config;