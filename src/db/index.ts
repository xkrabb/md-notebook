import Dexie, { type Table } from "dexie";
import { type Note } from "../types";

export class NotesDB extends Dexie {
  notes!: Table<Note>;

  constructor() {
    super("NotesDB");
    this.version(1).stores({
      notes: "id, title, content, parentId, createdAt, updatedAt",
    });
  }
  
  // 获取所有笔记
  async getAllNotes(): Promise<Note[]> {
    return await this.notes.orderBy('updatedAt').reverse().toArray();
  }
  
  // 根据ID获取笔记
  async getNoteById(id: string): Promise<Note | undefined> {
    return await this.notes.get(id);
  }
  
  // 创建笔记
  async createNote(note: Omit<Note, 'id'>): Promise<Note> {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const newNote: Note = {
      ...note,
      id,
      createdAt: note.createdAt || new Date(),
      updatedAt: note.updatedAt || new Date(),
    };
    
    await this.notes.add(newNote);
    return newNote;
  }
  
  // 更新笔记
  async updateNote(id: string, note: Partial<Note>): Promise<boolean> {
    const count = await this.notes.update(id, { ...note, updatedAt: new Date() });
    return count > 0;
  }
  
  // 删除笔记
  async deleteNote(id: string): Promise<boolean> {
    const count = await this.notes.delete(id);
    return count > 0;
  }
}

export const db = new NotesDB();