import type { Note, NoteTree } from "../types";

// 将扁平的笔记列表转换为树形结构
export const convertToTree = (notes: Note[]): NoteTree[] => {
  const map: Record<string, NoteTree> = {};
  const result: NoteTree[] = [];

  // 首先创建所有节点的映射
  notes.forEach((note) => {
    map[note.id] = { ...note, children: [] };
  });

  // 然后构建树形结构
  notes.forEach((note) => {
    if (note.parentId) {
      if (map[note.parentId]) {
        map[note.parentId].children?.push(map[note.id]);
      }
    } else {
      result.push(map[note.id]);
    }
  });

  return result;
};

// 生成唯一ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

// 导出笔记为Markdown文件
export const exportNoteToMarkdown = (note: Note): void => {
  const element = document.createElement("a");
  const file = new Blob([note.content], { type: "text/markdown" });
  element.href = URL.createObjectURL(file);
  element.download = `${note.title.replace(/[<>:"/\\|?*]/g, '_')}.md`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};

// 导出所有笔记为ZIP文件（占位实现，后续可扩展）
export const exportAllNotes = async (notes: Note[]): Promise<void> => {
  // 这里可以实现导出所有笔记为ZIP的功能
  // 目前先简单提示用户
  alert(`即将导出 ${notes.length} 条笔记，请稍候...`);
};

// 导入Markdown文件
export const importMarkdownFile = (
  file: File
): Promise<{ title: string; content: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const title = file.name.replace(/\.(md|markdown)$/, "");
      resolve({ title, content });
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

// 拷贝文本到剪贴板
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error("Failed to copy text: ", err);
    return false;
  }
};

// 数据访问接口抽象
export interface NoteDataAccess {
  getAllNotes(): Promise<Note[]>;
  getNoteById(id: string): Promise<Note | undefined>;
  createNote(note: Omit<Note, 'id'>): Promise<Note>;
  updateNote(id: string, note: Partial<Note>): Promise<boolean>;
  deleteNote(id: string): Promise<boolean>;
  bulkImport(notes: Note[]): Promise<boolean>;
}

// 本地IndexedDB实现
export class LocalNoteDataAccess implements NoteDataAccess {
  async getAllNotes(): Promise<Note[]> {
    // 在实际实现中，这里会从IndexedDB获取数据
    // 暂时返回空数组，实际逻辑在组件中处理
    return [];
  }

  async getNoteById(id: string): Promise<Note | undefined> {
    // 在实际实现中，这里会从IndexedDB获取数据
    return undefined;
  }

  async createNote(note: Omit<Note, 'id'>): Promise<Note> {
    // 在实际实现中，这里会保存到IndexedDB
    return {
      ...note,
      id: generateId(),
      createdAt: note.createdAt || new Date(),
      updatedAt: note.updatedAt || new Date(),
    } as Note;
  }

  async updateNote(id: string, note: Partial<Note>): Promise<boolean> {
    // 在实际实现中，这里会更新IndexedDB
    return true;
  }

  async deleteNote(id: string): Promise<boolean> {
    // 在实际实现中，这里会从IndexedDB删除
    return true;
  }

  async bulkImport(notes: Note[]): Promise<boolean> {
    // 在实际实现中，这里会批量导入到IndexedDB
    return true;
  }
}

// 服务器实现（占位）
export class ServerNoteDataAccess implements NoteDataAccess {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async getAllNotes(): Promise<Note[]> {
    // 服务器实现
    return [];
  }

  async getNoteById(id: string): Promise<Note | undefined> {
    // 服务器实现
    return undefined;
  }

  async createNote(note: Omit<Note, 'id'>): Promise<Note> {
    // 服务器实现
    return {
      ...note,
      id: generateId(), // 实际应该由服务器生成
      createdAt: note.createdAt || new Date(),
      updatedAt: note.updatedAt || new Date(),
    } as Note;
  }

  async updateNote(id: string, note: Partial<Note>): Promise<boolean> {
    // 服务器实现
    return true;
  }

  async deleteNote(id: string): Promise<boolean> {
    // 服务器实现
    return true;
  }

  async bulkImport(notes: Note[]): Promise<boolean> {
    // 服务器实现
    return true;
  }
}