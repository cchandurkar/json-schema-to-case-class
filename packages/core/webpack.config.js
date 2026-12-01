const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;
const webpack = require('webpack');

module.exports = {
  mode: 'production',
  entry: ['./lib/index.js'],
  devtool: 'source-map',
  module: {
    rules: [
      {
        test: /\.(js|jsx|tsx|ts)$/,
        loader: 'babel-loader',
        exclude: [
          /node_modules/
        ]
      }
    ]
  },
  plugins: [
    new BundleAnalyzerPlugin({ openAnalyzer: false, analyzerMode: 'disabled' }),
    // Keep the prebuilt bundle a single self-contained file: ref-parser's dynamic imports
    // (Node-only code paths) must not be split into extra chunks.
    new webpack.optimize.LimitChunkCountPlugin({ maxChunks: 1 }),
    new webpack.ProvidePlugin({
      process: 'process/browser.js',
      Buffer: ['buffer', 'Buffer']
    })
  ],
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    fallback: {
      http: require.resolve('http-browserify'),
      https: require.resolve('https-browserify'),
      stream: require.resolve('stream-browserify')
    }
  },
  output: {
    filename: 'js2cc.min.js',
    path: path.resolve(__dirname, 'dist')
  },
  // json-schema-to-case-class's ref-parser is ESM and uses dynamic imports for Node-only
  // code paths; webpack warns about them and its module concatenation chokes on them.
  ignoreWarnings: [/Critical dependency: the request of a dependency is an expression/],
  optimization: {
    concatenateModules: false,
    minimize: true,
    minimizer: [new TerserPlugin()]
  }
};
