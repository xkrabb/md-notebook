# MD Notebook

MD Notebook 是一个基于 Markdown 的本地化笔记应用，具有树形结构、实时编辑预览和数据导入导出功能。

## 功能特性

- **树形菜单结构**：支持创建父/子笔记，形成层级结构
- **实时 Markdown 编辑**：支持语法高亮的 Markdown 编辑器
- **编辑/预览切换**：可随时在编辑模式和预览模式间切换
- **代码块复制**：预览模式下支持一键复制代码块内容
- **数据导入导出**：支持导入/导出 Markdown 文件
- **本地数据存储**：使用 IndexedDB 存储数据，数据本地保存
- **扩展性设计**：预留了服务端存储接口，便于后续扩展

## 技术栈

- React 19.2.0
- TypeScript ~5.9.3
- Vite v7.2.4
- Ant Design v6.1.3
- @uiw/react-markdown-editor v6.1.4
- react-markdown v10.1.0
- Dexie.js v4.2.1 (IndexedDB 封装)

## 快速开始

1. 安装依赖：
   ```bash
   pnpm install
   ```

2. 启动开发服务器：
   ```bash
   pnpm run dev
   ```

3. 构建生产版本：
   ```bash
   pnpm run build
   ```

## 使用说明

### 创建笔记
- 点击侧边栏的"新建"按钮创建顶级笔记
- 在树形菜单中右键点击某笔记，选择"新建子笔记"创建子笔记

### 编辑笔记
- 在侧边栏点击笔记标题选中笔记
- 在右侧编辑区域编辑内容
- 点击"编辑/预览"按钮切换模式
- 点击"保存"按钮保存更改

### 管理笔记
- 右键点击笔记可删除笔记
- 支持导入 Markdown 文件
- 支持导出当前笔记为 Markdown 文件

### 代码块复制
- 在预览模式下，每个代码块都有"拷贝"按钮
- 点击按钮即可将代码块内容复制到剪贴板

## 数据存储

- 所有数据均存储在浏览器的 IndexedDB 中
- 数据只保存在本地，不会上传到任何服务器
- 提供了抽象的数据访问层，便于后续扩展到服务器存储

## 扩展性

项目设计了数据访问接口抽象（NoteDataAccess），可通过实现该接口来支持服务器存储：

```typescript
interface NoteDataAccess {
  getAllNotes(): Promise<Note[]>;
  getNoteById(id: string): Promise<Note | undefined>;
  createNote(note: Omit<Note, 'id'>): Promise<Note>;
  updateNote(id: string, note: Partial<Note>): Promise<boolean>;
  deleteNote(id: string): Promise<boolean>;
  bulkImport(notes: Note[]): Promise<boolean>;
}
```

## 项目结构

```
src/
├── components/      # React 组件
│   ├── CodeBlock.tsx
│   ├── Editor.tsx
│   └── Sidebar.tsx
├── db/              # 数据库相关
│   └── index.ts
├── types/           # 类型定义
│   └── index.ts
├── utils/           # 工具函数
│   └── index.ts
├── App.tsx          # 应用主组件
└── main.tsx         # 应用入口
```
