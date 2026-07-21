# ---- 多阶段构建：部落冲突 3D 游戏 ----
# 阶段1：构建前端
FROM node:20-slim AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 阶段2：生产运行时
FROM node:20-slim AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY api ./api
COPY shared ./shared
COPY tsconfig.json ./
COPY --from=frontend-build /app/dist ./dist
EXPOSE 3001
CMD ["node", "--import", "tsx", "api/server.ts"]
