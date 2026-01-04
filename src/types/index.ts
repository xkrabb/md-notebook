export interface Note {
  id: string;
  title: string;
  content: string;
  parentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteTree extends Note {
  children?: NoteTree[];
}
