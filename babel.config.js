module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins : [
    'react-native-reanimated/plugin',
    [
      "module-resolver",
      {
        alias: {
          '@components': './src/components',
          '@assets': './src/assets',
          '@utils': './src/utils',
          '@services': './src/services',
          '@screens': './src/screens',
          '@mock': './src/mock',
          '@context': './src/context',
          '@store': './src/store',
          '@hooks': './src/hooks',
          '@types': './src/types/index.d.ts',
        }
      }
    ]
  ],
  env: {
    production: {
      plugins: ["transform-remove-console"]
    }
  }
};
