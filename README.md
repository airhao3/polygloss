# Polygloss - AI-Powered Video Language Learning

> 基于 YouTube 和 Cloudflare AI 的智能视频语言学习平台

## 🎯 项目概览

Polygloss 是一个创新的语言学习平台，通过集成 YouTube API 和 AI 语言分析功能，为用户提供沉浸式的视频语言学习体验。

### 核心功能
- 🔍 **YouTube 视频搜索** - 搜索和加载 YouTube 教学视频
- 📺 **智能播放器** - 集成 YouTube 播放器与字幕同步
- 📝 **实时字幕** - 多语言字幕显示和翻译
- 🤖 **AI 语言分析** - 语法分析、词汇解析、智能翻译

## 🚀 当前状态

### ✅ 已完成 (Milestone 1, 2 & 3)
- **前端基础框架** - React 18 + TypeScript + Vite
- **UI 组件库** - 基于 Tailwind CSS 的现代化设计
- **响应式布局** - 适配桌面端和移动端
- **部署配置** - Cloudflare Pages + Wrangler
- **YouTube API 集成** - 完整的视频搜索和播放功能
- **后端服务架构** - API 错误处理、缓存、安全管理
- **环境配置** - Google Cloud API 密钥和 OAuth 配置
- **字幕系统架构** - 完整的字幕检测、显示和同步功能
- **智能源语言检测** - 自动识别视频源语言并优选字幕轨道
- **多重字幕获取策略** - CORS代理、多格式支持、回退机制

### 🟡 进行中 (Milestone 4)
- **Cloudflare AI 配置** - 语言分析服务集成

### ⏳ 待开发
- **AI 分析** - Cloudflare AI Workers 语言处理
- **OAuth 认证** - 完整字幕内容下载支持
- **用户体验优化** - 性能和交互改进

## 🛠 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 7.1.2
- **样式**: Tailwind CSS 3.4.17
- **状态管理**: React Hooks
- **HTTP 客户端**: Axios

### 后端服务
- **视频 API**: YouTube Data API v3
- **AI 服务**: Cloudflare AI Workers
- **部署平台**: Cloudflare Pages

## 📁 项目结构

```
polygloss/
├── polygloss-frontend/          # 前端应用
│   ├── src/
│   │   ├── components/          # React 组件
│   │   ├── types/              # TypeScript 类型
│   │   ├── services/           # API 服务
│   │   └── utils/              # 工具函数
│   ├── public/                 # 静态资源
│   └── dist/                   # 构建输出
├── PROJECT_PLAN.md             # 项目规划
├── TECH_ARCHITECTURE.md        # 技术架构
├── DEVELOPMENT_ROADMAP.md      # 开发路线图
├── DEVELOPMENT_STATUS.md       # 开发状态
└── API_INTEGRATION_GUIDE.md    # API 集成指南
```

## 🏃‍♂️ 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn
- Git

### 安装和运行

```bash
# 克隆项目
git clone <repository-url>
cd polygloss/polygloss-frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

### 部署到 Cloudflare Pages

```bash
# 安装 Wrangler CLI
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 部署到 Cloudflare Pages
wrangler pages deploy dist
```

## 🎬 字幕功能详解

### ✅ 已实现功能
- **智能轨道检测** - 使用 YouTube Data API v3 自动检测可用字幕轨道
- **源语言识别** - 基于视频内容和轨道信息智能识别源语言
- **多格式支持** - 支持 SRT、VTT、SRV3 等多种字幕格式
- **实时同步显示** - 字幕与视频播放完美同步
- **CORS代理尝试** - 多重获取策略突破跨域限制

### 🔧 技术实现
```typescript
// 字幕轨道检测示例
const captionTracks = await youtubeAPI.getCaptionTracks(videoId);
// 返回: [{ id, language: "ja", isAutomatic: true, ... }]

// 智能源语言检测
const sourceLanguage = detectSourceLanguage(videoId, captionTracks);
// 对于 YOASOBI - Idol: 返回 "ja"
```

### ⚠️ 当前限制
- **内容下载限制** - YouTube字幕内容下载需要OAuth 2.0认证
- **CORS限制** - 浏览器安全策略限制直接API访问
- **代理限制** - 公开CORS代理服务有使用限制

### 🎯 测试视频
- **日语测试**: `https://www.youtube.com/watch?v=RzXTe-QfWTw` (YOASOBI - Idol)
- **英语测试**: `https://www.youtube.com/watch?v=dQw4w9WgXcQ` (Rick Roll)

## 📊 开发进度

| 功能模块 | 状态 | 完成度 | 完成日期 |
|---------|------|--------|----------|
| 前端基础框架 | ✅ 完成 | 100% | 2025-08-15 |
| YouTube API 集成 | ✅ 完成 | 100% | 2025-08-15 |
| 后端服务架构 | ✅ 完成 | 100% | 2025-08-15 |
| 字幕检测与显示 | ✅ 完成 | 100% | 2025-08-15 |
| 源语言智能识别 | ✅ 完成 | 100% | 2025-08-15 |
| 字幕轨道获取 | ✅ 完成 | 100% | 2025-08-15 |
| 字幕内容下载 | ⚠️ 受限 | 80% | OAuth 认证待实现 |
| AI 分析功能 | 🟡 框架就绪 | 30% | 预计 2025-08-22 |
| 用户体验优化 | ⏳ 待开发 | 0% | 预计 2025-08-25 |

**总体进度**: 65% 完成

## 🎯 下一步计划

### 短期目标 (1-2周)
1. **OAuth 认证集成**
   - 实现 Google OAuth 2.0 流程
   - 完整字幕内容下载支持
   - 用户授权管理

2. **Cloudflare AI 集成**
   - Workers 配置和部署
   - 语法分析服务
   - 词汇解析功能

### 中期目标 (3-4周)
3. **AI 语言分析**
   - 实时字幕语法分析
   - 词汇难度评估
   - 智能翻译功能

4. **用户体验优化**
   - 字幕跳转功能
   - 学习进度跟踪
   - 移动端优化

## 📖 文档

- [项目规划](./PROJECT_PLAN.md) - 详细的功能规划和架构设计
- [技术架构](./TECH_ARCHITECTURE.md) - 技术选型和架构文档
- [开发路线图](./DEVELOPMENT_ROADMAP.md) - 开发计划和时间安排
- [API 集成指南](./API_INTEGRATION_GUIDE.md) - API 集成详细说明
- [字幕系统指南](./SUBTITLE_SYSTEM_GUIDE.md) - 字幕功能详细文档
- [API 测试报告](./API_TEST_REPORT.md) - 完整的API测试和验证报告

## 🤝 贡献

欢迎贡献代码和建议！请查看我们的开发文档了解更多信息。

## 📄 许可证

本项目采用 MIT 许可证。

---

**最后更新**: 2025-08-15  
**版本**: v0.2.0-alpha  
**状态**: 字幕系统完成，AI集成开发中