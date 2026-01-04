import { type FC, useState, useEffect, useRef } from "react";
import { Tree, Button, Modal, Input, message, Dropdown } from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  ExportOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import type { Note, NoteTree } from "@/types";
import { db } from "@/db";
import { convertToTree, generateId, exportNoteToMarkdown } from "@/utils";
import "./index.scss";

interface SidebarProps {
  notes: Note[];
}

const Sidebar: FC<SidebarProps> = ({ notes }) => {
  const [treeData, setTreeData] = useState<NoteTree[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [parentId, setParentId] = useState<string | undefined>();
  const [contextMenuNoteId, setContextMenuNoteId] = useState<string | null>(
    null
  );
  const [isCollapsed, setIsCollapsed] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // 更新树形数据
  useEffect(() => {
    setTreeData(convertToTree(notes));
  }, [notes]);

  // 创建新笔记
  const handleCreateNote = async () => {
    if (!newNoteTitle.trim()) {
      message.warning("请输入笔记标题");
      return;
    }

    const newNote: Note = {
      id: generateId(),
      title: newNoteTitle,
      content: `# ${newNoteTitle}\n\n`,
      parentId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.notes.add(newNote);
    const updatedNotes = await db.getAllNotes();
    setTreeData(convertToTree(updatedNotes));
    navigate(`/note/${newNote.id}`);
    setIsModalVisible(false);
    setNewNoteTitle("");
    setParentId(undefined);
    message.success("笔记创建成功");
  };

  // 删除笔记
  const handleDeleteNote = async (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    const childrenCount = notes.filter((n) => n.parentId === noteId).length;
    if (childrenCount > 0) {
      message.error("请先删除所有子笔记");
      return;
    }

    await db.deleteNote(noteId);
    const updatedNotes = await db.getAllNotes();
    setTreeData(convertToTree(updatedNotes));
    message.success("笔记删除成功");
  };

  // 导出笔记
  const handleExportNote = async (noteId: string) => {
    const note = notes.find((n) => n.id === noteId);
    if (!note) return;

    exportNoteToMarkdown(note);
    message.success("笔记导出成功");
  };

  // 处理笔记选择
  const handleSelectNote = (selectedKeys: React.Key[]) => {
    if (selectedKeys.length > 0) {
      navigate(`/note/${selectedKeys[0]}`);
    }
  };

  // 右键菜单
  const contextMenuItems = (noteId: string) => [
    {
      key: "new-child",
      label: "新建子笔记",
      onClick: () => {
        setParentId(noteId);
        setIsModalVisible(true);
      },
    },
    {
      key: "export",
      label: "导出为 Markdown",
      icon: <ExportOutlined />,
      onClick: () => handleExportNote(noteId),
    },
    {
      key: "delete",
      label: "删除笔记",
      icon: <DeleteOutlined />,
      onClick: () => {
        Modal.confirm({
          title: "确认删除",
          content: "删除后无法恢复，是否继续？",
          onOk: () => handleDeleteNote(noteId),
        });
      },
    },
  ];

  // 渲染树形数据
  const renderTreeNodes = (nodes: NoteTree[]) => {
    return nodes.map((node) => {
      const hasChildren = node.children && node.children.length > 0;
      return {
        key: node.id,
        title: (
          <Dropdown
            menu={{ items: contextMenuItems(node.id) }}
            trigger={["contextMenu"]}
            onOpenChange={(open) => open && setContextMenuNoteId(node.id)}
          >
            <Link
              to={`/note/${node.id}`}
              className={`block py-1 ${
                contextMenuNoteId === node.id ? "context-menu-active" : ""
              }`}
            >
              {node.title}
            </Link>
          </Dropdown>
        ),
        children: hasChildren ? renderTreeNodes(node.children) : [],
      };
    });
  };

  return (
    <div ref={sidebarRef} className="side-menu">
      <div>
        <Button
          type="text"
          icon={isCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setIsCollapsed(!isCollapsed)}
        />
        {!isCollapsed && (
          <Button
            type="text"
            icon={<PlusOutlined />}
            onClick={() => {
              setParentId(undefined);
              setIsModalVisible(true);
            }}
          />
        )}
      </div>
      {!isCollapsed && (
        <>
          <Tree
            showLine
            showIcon={false}
            defaultExpandAll
            selectedKeys={[window.location.pathname.split("/")[2]]}
            onSelect={handleSelectNote}
            treeData={renderTreeNodes(treeData)}
          />
          <Modal
            title="新建笔记"
            open={isModalVisible}
            onCancel={() => {
              setIsModalVisible(false);
              setNewNoteTitle("");
              setParentId(undefined);
            }}
            onOk={handleCreateNote}
          >
            <Input
              placeholder="请输入笔记标题"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              autoFocus
            />
          </Modal>
        </>
      )}
    </div>
  );
};

export default Sidebar;
