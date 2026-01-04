import { type FC, useState, useEffect } from "react";
import { Button, message, Input } from "antd";
import { EditOutlined, EyeOutlined, SaveOutlined } from "@ant-design/icons";
import MDEditor from "@uiw/react-markdown-editor";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { useParams } from "react-router-dom";
import { type Note } from "../types";
import { db } from "../db";
import CodeBlock from "./CodeBlock";

interface EditorProps {
  notes: Note[];
}

type PropsFromRouter = {
  id: string;
};

const Editor: FC<EditorProps> = ({ notes }) => {
  const params = useParams<PropsFromRouter>();
  const id = params.id;
  const [note, setNote] = useState<Note | null>(null);
  const [isEditing, setIsEditing] = useState(false); // 默认为预览模式
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");

  // 添加键盘事件监听，支持Ctrl+E切换编辑/预览模式和Ctrl+S保存
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 检查是否按下Ctrl+E切换编辑/预览模式
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "e" &&
        !["input", "textarea"].includes(
          document.activeElement?.tagName.toLowerCase() as string
        )
      ) {
        e.preventDefault(); // 阻止浏览器默认的查找行为
        setIsEditing((prev) => !prev);
      }

      // 检查是否按下Ctrl+S或Cmd+S（macOS）保存
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault(); // 阻止浏览器默认的保存行为
        handleSave();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [title, content, note, isEditing]); // 添加依赖项

  // 根据路由参数加载笔记
  useEffect(() => {
    if (id) {
      const currentNote = notes.find((n) => n.id === id);
      if (currentNote) {
        setNote(currentNote);
        setTitle(currentNote.title);
        setContent(currentNote.content);
      }
    }
  }, [id, notes]);

  const handleContentChange = (value: string | undefined) => {
    if (value !== undefined) {
      setContent(value);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleSave = async () => {
    if (!note) return;

    const updatedNote: Note = {
      ...note,
      title,
      content,
      updatedAt: new Date(),
    };

    const success = await db.updateNote(note.id, updatedNote);
    if (success) {
      setNote(updatedNote);
      message.success("笔记保存成功");
    } else {
      message.error("笔记保存失败");
    }
  };

  if (!note) {
    return <div className="editor-empty">找不到指定的笔记</div>;
  }

  // 定义ReactMarkdown组件的渲染器
  const components: Components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      return !inline && match ? (
        <CodeBlock language={match[1]} {...props}>
          {String(children).replace(/\n$/, "")}
        </CodeBlock>
      ) : (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  };

  return (
    <div className="editor">
      <div className="editor-header">
        {isEditing ? (
          <Input
            type="text"
            className="editor-title !border-none !outline-none"
            value={title}
            onChange={handleTitleChange}
            placeholder="笔记标题"
            size="large"
            bordered={false}
          />
        ) : (
          <h1 className="editor-title">{title}</h1>
        )}
        <div className="editor-actions">
          <Button
            type={isEditing ? "default" : "primary"}
            icon={isEditing ? <EyeOutlined /> : <EditOutlined />}
            onClick={() => setIsEditing(!isEditing)}
            size="middle"
          >
            {isEditing ? "预览" : "编辑"} (Ctrl+E)
          </Button>
          {isEditing && (
            <Button
              type="primary"
              onClick={handleSave}
              icon={<SaveOutlined />}
              size="middle"
            >
              保存 (Ctrl+S)
            </Button>
          )}
        </div>
      </div>
      <div className="editor-content">
        {isEditing ? (
          <MDEditor
            value={content}
            onChange={handleContentChange}
            height="calc(100vh - 120px)"
          />
        ) : (
          <div className="preview">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default Editor;
