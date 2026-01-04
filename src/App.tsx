import { useState, useEffect } from "react";
import { ConfigProvider, Flex, theme } from "antd";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Editor from "./components/Editor";
import type { Note } from "./types";
import { db } from "./db";
import "./App.css";

function AppContent() {
  const [notes, setNotes] = useState<Note[]>([]);

  // 加载所有笔记
  useEffect(() => {
    const loadNotes = async () => {
      const allNotes = await db.getAllNotes();
      setNotes(allNotes);
    };
    loadNotes();
  }, []);

  return (
    <Flex>
      <Sidebar notes={notes} />
      <main>
        <Routes>
          <Route
            path="/"
            element={<div className="editor-empty">请选择一条笔记进行编辑</div>}
          />
          <Route path="/note/:id" element={<Editor notes={notes} />} />
        </Routes>
      </main>
    </Flex>
  );
}

function App() {
  return (
    <Router>
      <ConfigProvider
        theme={{
          algorithm: theme.defaultAlgorithm,
        }}
      >
        <AppContent />
      </ConfigProvider>
    </Router>
  );
}

export default App;
