const { getSentryExpoConfig } = require('@sentry/react-native/metro');
const { withNativeWind } = require('nativewind/metro');

const config = getSentryExpoConfig(__dirname);

// Leaves the component gallery and its sample pictures out of production builds.
if (process.env.APP_ENV === 'production') {
  config.resolver.blockList = [config.resolver.blockList ?? [], /\/src\/(app\/)?dev\/.*/].flat();
}

module.exports = withNativeWind(config, { input: './src/global.css' });
