# 基础镜像
FROM node:18-alpine AS builder

# 设置工作目录
WORKDIR /app

# 安装构建依赖
RUN apk add --no-cache python3 make g++

# 启用 corepack 并设置 yarn 版本
RUN corepack enable && corepack prepare yarn@1.22.21 --activate

# 复制依赖文件
COPY package.json yarn.lock ./

# 安装依赖（允许更新 lock 文件，忽略 engines 检查）
RUN yarn install --ignore-engines

# 复制源代码
COPY . .

# 构建项目（使用 Docker 专用配置，跳过 ESLint）
RUN npx webpack --config ./webpack/webpack.docker.config.js --mode production

# ============ 生产镜像 ============
FROM node:18-alpine

WORKDIR /app

# 启用 corepack
RUN corepack enable && corepack prepare yarn@1.22.21 --activate

# 安装生产依赖
COPY package.json yarn.lock ./
RUN yarn install --production --ignore-engines && yarn cache clean

# 从构建阶段复制构建产物
COPY --from=builder /app/dist ./dist

# 复制服务器文件和静态资源
COPY server.js ./
COPY public ./public

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# 启动服务
CMD ["node", "server.js"]
