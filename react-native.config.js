const path = require('path');

module.exports = {
  dependencies: {
    'onnxruntime-react-native': {
      root: path.join(__dirname, 'node_modules/onnxruntime-react-native'),
      platforms: {
        android: {
          packageImportPath: 'import ai.onnxruntime.reactnative.OnnxruntimePackage;',
          packageInstance: 'new OnnxruntimePackage()',
          cmakeListsPath: null,
        },
      },
    },
  },
};
