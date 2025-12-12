'use strict';

const path = require('path');

const nodeExternals = require('webpack-node-externals');
const webpack = require('webpack');
const ForkTsCheckerWebpackPlugin = require('fork-ts-checker-webpack-plugin');
const packageJson = require('pjson');

const WebpackUtils = require('./utils/WebpackUtils').WebpackUtils;

// Docker 构建专用配置 - 禁用 ESLint 和 Notifier
module.exports = {
    context: path.resolve(__dirname, '..'),
    devtool: false, // 生产环境禁用 source-map 减少体积
    entry: {
        'index': './index.ts'
    },
    target: 'node',
    externals: [nodeExternals()],
    module: {
        exprContextCritical: false,
        rules: [
            {
                test: /\.ts$/,
                loader: 'ts-loader',
                options: {
                    transpileOnly: true
                }
            }
        ]
    },
    resolve: {
        extensions: ['.ts']
    },
    plugins: [
        new webpack.BannerPlugin(
            {
                banner: WebpackUtils.getBannerText(
                    WebpackUtils.getLicenseText(),
                    WebpackUtils.getSourceMapSupportImport()
                ),
                raw: true,
                entryOnly: false
            }
        ),
        new webpack.EnvironmentPlugin({
            VERSION: packageJson.version,
            BUILD_TIMESTAMP: Date.now()
        }),
        new ForkTsCheckerWebpackPlugin({
            typescript: {
                configFile: 'src/tsconfig.node.json'
            }
        })
        // 禁用 ESLintPlugin 和 ForkTsCheckerNotifierWebpackPlugin 以加速 Docker 构建
    ],
    output: {
        libraryTarget: 'commonjs2'
    },
    stats: {
        excludeModules: true
    }
};
