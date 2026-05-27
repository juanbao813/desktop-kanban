# 桌面看板 (Desktop Kanban)

一个基于 Electron + React 的桌面任务悬浮看板，支持拖拽、番茄钟、子任务等功能。

## 功能特性

- **看板管理** — 自定义分栏，支持任务拖拽排序和跨列移动
- **任务管理** — 创建、编辑、删除任务，支持标签、颜色标记、截止日期
- **子任务** — 无限嵌套子任务，支持折叠展开
- **番茄钟** — 25分钟专注计时，可暂停、加时、折叠为迷你模式
- **已完成回收站** — 已完成任务进入回收站，支持还原
- **Markdown 描述** — 任务描述支持 Markdown 渲染（GFM）
- **悬浮窗口** — 无边框、半透明、始终置顶，可调节透明度
- **系统托盘** — 最小化到托盘，托盘右键菜单快速操作
- **全局快捷键** — `Ctrl+Shift+Space` 快速显示/隐藏窗口
- **本地持久化** — 使用 electron-store 自动保存数据

## 技术栈

| 类型 | 技术 |
|------|------|
| 框架 | Electron 42 + React 19 |
| 构建 | Vite 8 + TypeScript 6 |
| 样式 | Tailwind CSS 3 |
| 拖拽 | @dnd-kit/core |
| 存储 | electron-store |
| Markdown | react-markdown + remark-gfm |

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 启动开发环境

```bash
npm run dev
```

或直接双击运行 `启动开发.bat`。

开发模式下 Vite 会在 `localhost:5173` 启动渲染进程，Electron 窗口会自动加载该地址，支持热更新。

### 构建生产版本

```bash
npm run build
```

### 打包为安装程序

```bash
npm run package
```

打包输出在 `release/` 目录，生成 NSIS 安装程序（Windows）。

## 项目结构

```
desktop-kanban/
├── electron/           # Electron 主进程
│   ├── main.ts         # 窗口管理、托盘、IPC
│   ├── preload.ts      # 预加载脚本
│   └── store.ts        # 数据持久化
├── src/                # 渲染进程 (React)
│   ├── components/
│   │   ├── KanbanBoard.tsx      # 看板主组件
│   │   ├── Column.tsx           # 分栏组件
│   │   ├── TaskCard.tsx         # 任务卡片
│   │   ├── TaskForm.tsx         # 任务编辑表单
│   │   ├── AddItemForm.tsx      # 新增输入组件
│   │   ├── SubTaskList.tsx      # 子任务列表
│   │   ├── PomodoroTimer.tsx    # 番茄钟计时器
│   │   └── RecycleBin.tsx       # 已完成回收站
│   ├── types/kanban.ts          # TypeScript 类型定义
│   ├── App.tsx                  # 根组件
│   └── main.tsx                 # 入口
├── assets/              # 静态资源
├── package.json
└── vite.config.ts
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Shift+Space` | 全局显示/隐藏窗口 |

## License

MIT
