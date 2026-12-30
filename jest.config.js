const preset = require('jest-expo/jest-preset');

// MSW (with its dependencies) and FlashList ship only as ES modules, so Jest has to convert them.
const ESM =
  '@shopify/flash-list|msw|@msw|@mswjs|rettime|until-async|headers-polyfill|outvariant|strict-event-emitter|tough-cookie|cookie|@open-draft|is-node-process';
const [packages, ...otherIgnores] = preset.transformIgnorePatterns;

module.exports = {
  preset: 'jest-expo',
  testEnvironment: '<rootDir>/src/test/environment.js',
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  testMatch: ['<rootDir>/{src,scripts}/**/*.test.{ts,tsx}'],
  transform: { ...preset.transform, '\\.mjs$': 'babel-jest' },
  transformIgnorePatterns: [packages.replace('(?!(', `(?!(${ESM}|`), ...otherIgnores],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@handoff/(.*)$': '<rootDir>/app-handoff/$1',
    '\\.css$': '<rootDir>/src/test/empty.js',
  },
};
