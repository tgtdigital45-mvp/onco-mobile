const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Workaround para o NativeWind v4 e problemas de resolução no Windows (como o datetimepicker)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-reanimated') {
    return {
      type: 'sourceFile',
      filePath: require.resolve('react-native-reanimated/lib/module/index.js'),
    };
  }

  // No Windows, caminhos relativos dentro de node_modules às vezes falham com resolvers customizados
  if (moduleName.startsWith('./') || moduleName.startsWith('../')) {
    return context.resolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./global.css" });
