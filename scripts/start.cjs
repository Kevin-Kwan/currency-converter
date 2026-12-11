'use strict';

process.env.NODE_ENV = 'development';
process.env.BABEL_ENV = 'development';
require('react-scripts/config/env');

const webpack = require('webpack');
const WebpackDevServer = require('webpack-dev-server');
const createWebpackConfig = require('react-scripts/config/webpack.config');
const getHttpsConfig = require('react-scripts/config/getHttpsConfig');
const paths = require('react-scripts/config/paths');

const tls = getHttpsConfig();
const compiler = webpack(createWebpackConfig('development'));
const server = new WebpackDevServer({
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT || 3000),
  server: tls ? { type: 'https', options: tls === true ? {} : tls } : 'http',
  allowedHosts: 'auto',
  static: { directory: paths.appPublic, publicPath: paths.publicUrlOrPath },
  devMiddleware: { publicPath: paths.publicUrlOrPath },
  historyApiFallback: { disableDotRule: true, index: paths.publicUrlOrPath },
  client: {
    overlay: { errors: true, warnings: false },
    webSocketURL: {
      hostname: process.env.WDS_SOCKET_HOST,
      port: process.env.WDS_SOCKET_PORT,
      pathname: process.env.WDS_SOCKET_PATH,
    },
  },
  open: process.env.BROWSER === 'none' ? false : {
    app: process.env.BROWSER ? { name: process.env.BROWSER } : undefined,
  },
}, compiler);

server.start().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
