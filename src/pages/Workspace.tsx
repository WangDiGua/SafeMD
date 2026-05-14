import { useState, useEffect, useRef, MouseEvent as ReactMouseEvent } from "react";
// ... (rest of imports)

// Need to keep the rest, but we replace the top part
import CodeMirror, { ReactCodeMirrorRef } from "@uiw/react-codemirror";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { EditorView } from "@codemirror/view";
import { undo, redo } from "@codemirror/commands";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github.css";
import {
  File as FileIcon,
  Folder as FolderIcon,
  Settings,
  PanelRightClose,
  PanelLeftClose,
  FilePlus,
  FolderPlus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Bold,
  Italic,
  Strikethrough,
  Code as CodeIcon,
  Quote,
  List,
  ListOrdered,
  Link,
  Table as TableIcon,
  Heading1,
  Heading2,
  Heading3,
  Download,
  Copy,
  Image as ImageIcon,
  Undo2,
  Redo2,
  Minus,
  CheckSquare,
  Edit2
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAppStore, FileNode } from "../lib/store";
import { useNavigate } from "react-router-dom";
import { ConfirmModal, Notification } from "../components/ui";

// Context Menu State Type
type ContextMenuState = {
  visible: boolean;
  x: number;
  y: number;
  node: FileNode | null;
};

type TreeContextType = {
  expandedFolders: Record<string, boolean>;
  toggleFolder: (id: string) => void;
  onContextMenu: (e: ReactMouseEvent, node: FileNode) => void;
  renameNodeId: string | null;
  setRenameNodeId: (id: string | null) => void;
  handleRename: (id: string, newName: string) => void;
  draggedNodeId: string | null;
  setDraggedNodeId: (id: string | null) => void;
  dragOverNodeId: string | null;
  setDragOverNodeId: (id: string | null) => void;
  dragPosition: 'top' | 'bottom' | 'inside' | null;
  setDragPosition: (pos: 'top' | 'bottom' | 'inside' | null) => void;
  handleDrop: (id: string) => void;
};

function FileTreeNode({ 
  nodeId, 
  depth = 0, 
  treeCtx
}: { 
  nodeId: string, 
  depth?: number, 
  treeCtx: TreeContextType
}) {
  const { files, activeFileId, setActiveFile } = useAppStore();
  const node = files[nodeId];

  if (!node) return null;

  const isActive = activeFileId === node.id;
  const isExpanded = !!treeCtx.expandedFolders[node.id];
  const isRenaming = treeCtx.renameNodeId === node.id;

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    if (node.id === 'root') return; // root cannot be dragged
    treeCtx.setDraggedNodeId(node.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', node.id); // Required for Firefox
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
    e.stopPropagation();
    if (node.id === 'root' || treeCtx.draggedNodeId === node.id || !treeCtx.draggedNodeId) return;

    treeCtx.setDragOverNodeId(node.id);

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    
    if (node.type === 'folder') {
      if (y < rect.height * 0.25) treeCtx.setDragPosition('top');
      else if (y > rect.height * 0.75) treeCtx.setDragPosition('bottom');
      else treeCtx.setDragPosition('inside');
    } else {
      if (y < rect.height / 2) treeCtx.setDragPosition('top');
      else treeCtx.setDragPosition('bottom');
    }
  };

  const handleDragLeave = () => {
    // Only reset if we actually leave
    // We handle cleanup in drop/end to avoid flickering
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (node.id === 'root') return;
    treeCtx.handleDrop(node.id);
  };

  const handleDragEnd = () => {
    treeCtx.setDraggedNodeId(null);
    treeCtx.setDragOverNodeId(null);
    treeCtx.setDragPosition(null);
  };

  return (
    <div>
      <div 
        draggable={node.id !== 'root' && !isRenaming}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onDragEnd={handleDragEnd}
        onContextMenu={(e) => treeCtx.onContextMenu(e, node)}
        className={cn(
          "group flex items-center justify-between px-2 py-1.5 text-xs font-medium cursor-pointer rounded transition-colors relative",
          isActive && !isRenaming ? "bg-nt-border/50 text-nt-text" : "text-nt-text-muted hover:text-nt-text hover:bg-nt-border/30",
          treeCtx.draggedNodeId === node.id && "opacity-50",
          treeCtx.dragOverNodeId === node.id && treeCtx.dragPosition === 'inside' && "bg-nt-primary/20",
        )}
        style={{ paddingLeft: `${0.5 + depth * 0.75}rem` }}
        onClick={() => {
          if (node.type === 'folder') {
            treeCtx.toggleFolder(node.id);
          } else {
            setActiveFile(node.id);
          }
        }}
      >
        {/* Drop Indicators */}
        {treeCtx.dragOverNodeId === node.id && treeCtx.dragPosition === 'top' && (
           <div className="absolute top-0 left-0 right-0 h-0.5 bg-nt-primary z-10" />
        )}
        {treeCtx.dragOverNodeId === node.id && treeCtx.dragPosition === 'bottom' && (
           <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-nt-primary z-10" />
        )}

        <div className="flex items-center gap-1.5 overflow-hidden flex-1">
          {node.type === 'folder' ? (
            <>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5 opacity-70" /> : <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
              <FolderIcon className="w-3.5 h-3.5 text-nt-primary shrink-0" />
            </>
          ) : (
             <FileIcon className="w-3.5 h-3.5 opacity-70 shrink-0" />
          )}
          
          {isRenaming ? (
            <input 
              autoFocus
              defaultValue={node.name}
              onBlur={(e) => {
                treeCtx.handleRename(node.id, e.target.value);
                treeCtx.setRenameNodeId(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  treeCtx.handleRename(node.id, e.currentTarget.value);
                  treeCtx.setRenameNodeId(null);
                } else if (e.key === 'Escape') {
                  treeCtx.setRenameNodeId(null);
                }
              }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-nt-border text-nt-text px-1 outline-none rounded border border-nt-primary/50 w-full"
            />
          ) : (
            <span className="truncate">{node.name}</span>
          )}
        </div>
      </div>

      {node.type === 'folder' && isExpanded && node.children && node.children.length > 0 && (
        <div className="mt-0.5 space-y-0.5">
          {node.children.map(childId => (
            <FileTreeNode 
              key={childId} 
              nodeId={childId} 
              depth={depth + 1} 
              treeCtx={treeCtx}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Workspace() {
  const { files, activeFileId, updateFile, deleteFile, settings, createFile, setActiveFile } = useAppStore();
  const activeFile = activeFileId ? files[activeFileId] : null;
  const navigate = useNavigate();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving">("saved");
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({ 'root': true });
  const [nodeToDelete, setNodeToDelete] = useState<FileNode | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  const [isDark, setIsDark] = useState(false);

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ visible: false, x: 0, y: 0, node: null });
  const [renameNodeId, setRenameNodeId] = useState<string | null>(null);

  // Drag and Drop State
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);
  const [dragPosition, setDragPosition] = useState<'top' | 'bottom' | 'inside' | null>(null);

  useEffect(() => {
    const handleGlobalClick = () => {
      if (contextMenu.visible) {
        setContextMenu({ ...contextMenu, visible: false });
      }
    };
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [contextMenu.visible]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mediaQuery.matches);
      setIsDark(dark);
    };
    
    updateTheme();
    mediaQuery.addEventListener('change', updateTheme);
    return () => mediaQuery.removeEventListener('change', updateTheme);
  }, [settings.theme]);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDownload = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content || ""], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile.name.endsWith('.md') ? activeFile.name : `${activeFile.name}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification("文件下载已开始");
  };

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content || "").then(() => {
      showNotification("Markdown 文本已复制到剪贴板");
    });
  };

  const insertText = (before: string, after: string = "", defaultText: string = "text") => {
    const view = editorRef.current?.view;
    if (!view) return;

    const selection = view.state.selection.main;
    const isSelected = !selection.empty;
    const text = isSelected ? view.state.sliceDoc(selection.from, selection.to) : defaultText;
    
    view.dispatch({
      changes: {
        from: selection.from,
        to: selection.to,
        insert: `${before}${text}${after}`
      },
      selection: {
        anchor: selection.from + before.length,
        head: selection.from + before.length + text.length
      }
    });
    view.focus();
  };

  const toolbarButtons = [
    { icon: <Undo2 className="w-4 h-4" />, action: () => { if (editorRef.current?.view) undo(editorRef.current.view) }, title: "撤销" },
    { icon: <Redo2 className="w-4 h-4" />, action: () => { if (editorRef.current?.view) redo(editorRef.current.view) }, title: "重做" },
    { divider: true },
    { icon: <Bold className="w-4 h-4" />, action: () => insertText("**", "**", "加粗"), title: "加粗" },
    { icon: <Italic className="w-4 h-4" />, action: () => insertText("*", "*", "斜体"), title: "斜体" },
    { icon: <Strikethrough className="w-4 h-4" />, action: () => insertText("~~", "~~", "删除线"), title: "删除线" },
    { divider: true },
    { icon: <Heading1 className="w-4 h-4" />, action: () => insertText("# ", "", "一级标题"), title: "一级标题" },
    { icon: <Heading2 className="w-4 h-4" />, action: () => insertText("## ", "", "二级标题"), title: "二级标题" },
    { icon: <Heading3 className="w-4 h-4" />, action: () => insertText("### ", "", "三级标题"), title: "三级标题" },
    { divider: true },
    { icon: <List className="w-4 h-4" />, action: () => insertText("- ", "", "列表项"), title: "无序列表" },
    { icon: <ListOrdered className="w-4 h-4" />, action: () => insertText("1. ", "", "列表项"), title: "有序列表" },
    { icon: <CheckSquare className="w-4 h-4" />, action: () => insertText("- [ ] ", "", "待办事项"), title: "待办事项" },
    { icon: <Quote className="w-4 h-4" />, action: () => insertText("> ", "", "引用内容"), title: "引用" },
    { icon: <CodeIcon className="w-4 h-4" />, action: () => insertText("`", "`", "代码"), title: "行内代码" },
    { icon: <Minus className="w-4 h-4" />, action: () => insertText("\n---\n", "", ""), title: "分割线" },
    { divider: true },
    { icon: <Link className="w-4 h-4" />, action: () => insertText("[", "](url)", "链接文本"), title: "链接" },
    { icon: <ImageIcon className="w-4 h-4" />, action: () => insertText("![", "](image-url)", "图片描述"), title: "图片" },
    { icon: <TableIcon className="w-4 h-4" />, action: () => insertText("\n| 列1 | 列2 |\n| --- | --- |\n| 内容 | 内容 |\n", "", ""), title: "表格" },
  ];

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleContentChange = (val: string) => {
    if (!activeFileId) return;
    setSaveStatus("saving");
    updateFile(activeFileId, { content: val });
    
    // Setting up to 500ms debounce save status naturally triggered by Zustand persist
    setTimeout(() => {
      setSaveStatus("saved");
    }, settings.autoSaveInterval);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeFileId) return;
    updateFile(activeFileId, { name: e.target.value });
  };

  const handleCreateFile = () => {
    const newId = createFile('root', '未命名文档.md', 'file', '# 未命名文档\n\n开始你的创作...');
    setActiveFile(newId);
  };

  const confirmDelete = () => {
    if (nodeToDelete) {
      deleteFile(nodeToDelete.id);
      setNodeToDelete(null);
    }
  };

  const handleContextMenuAction = (action: 'rename' | 'delete' | 'clone' | 'newFile' | 'newFolder' | 'export') => {
    const node = contextMenu.node;
    if (!node) return;

    switch (action) {
      case 'rename':
        setRenameNodeId(node.id);
        break;
      case 'delete':
        setNodeToDelete(node);
        break;
      case 'clone':
        const newCloneId = createFile(node.parentId, `${node.name} (副本)`, node.type, node.content);
        setActiveFile(newCloneId);
        break;
      case 'export':
        if (node.type === 'file') {
          const blob = new Blob([node.content || ""], { type: "text/markdown" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = node.name.endsWith('.md') ? node.name : `${node.name}.md`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          showNotification("文档导出成功");
        }
        break;
      case 'newFile':
        if (node.type === 'folder') {
          setExpandedFolders(prev => ({ ...prev, [node.id]: true }));
          const newId = createFile(node.id, '未命名文档.md', 'file', '# 未命名文档\n\n开始你的创作...');
          setActiveFile(newId);
        }
        break;
      case 'newFolder':
        if (node.type === 'folder') {
          setExpandedFolders(prev => ({ ...prev, [node.id]: true }));
          createFile(node.id, '新建文件夹', 'folder');
        }
        break;
    }
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleDrop = (targetId: string) => {
    if (!draggedNodeId || draggedNodeId === targetId || !dragPosition) return;
    
    const draggedNode = files[draggedNodeId];
    const targetNode = files[targetId];
    if (!draggedNode || !targetNode) return;

    // Determine new parent and siblings
    let newParentId = targetNode.parentId;
    if (dragPosition === 'inside' && targetNode.type === 'folder') {
      newParentId = targetNode.id;
    }

    if (!newParentId) return; // cannot move next to root usually, unless root is not the only root

    // If moving into a folder
    if (dragPosition === 'inside' && targetNode.type === 'folder') {
        const oldParentId = draggedNode.parentId;
        if (oldParentId && files[oldParentId]) {
          useAppStore.getState().reorderChildren(oldParentId, files[oldParentId].children?.filter(id => id !== draggedNodeId) || []);
        }
        useAppStore.getState().reorderChildren(targetNode.id, [...(targetNode.children || []), draggedNodeId]);
        updateFile(draggedNodeId, { parentId: targetNode.id });
        setExpandedFolders(prev => ({ ...prev, [targetNode.id]: true }));
    } else {
        // Reordering within sibling logic
        const targetParent = files[newParentId];
        if (!targetParent || !targetParent.children) return;

        const oldParentId = draggedNode.parentId;
        if (oldParentId && oldParentId !== newParentId) {
            // Remove from old parent
            useAppStore.getState().reorderChildren(oldParentId, files[oldParentId].children?.filter(id => id !== draggedNodeId) || []);
            updateFile(draggedNodeId, { parentId: newParentId });
        }

        // Insert at new position
        let newChildren = (files[newParentId]?.children || []).filter(id => id !== draggedNodeId);
        const targetIndex = newChildren.indexOf(targetId);
        
        if (targetIndex !== -1) {
            if (dragPosition === 'top') {
                newChildren.splice(targetIndex, 0, draggedNodeId);
            } else {
                newChildren.splice(targetIndex + 1, 0, draggedNodeId);
            }
        } else {
            newChildren.push(draggedNodeId);
        }
        
        useAppStore.getState().reorderChildren(newParentId, newChildren);
    }
    
    setDraggedNodeId(null);
    setDragOverNodeId(null);
    setDragPosition(null);
  };

  const handleRename = (id: string, newName: string) => {
    if (newName.trim()) {
      updateFile(id, { name: newName.trim() });
    }
  };

  const treeCtx: TreeContextType = {
    expandedFolders,
    toggleFolder,
    onContextMenu: (e: ReactMouseEvent, node: FileNode) => {
      e.preventDefault();
      setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        node,
      });
    },
    renameNodeId,
    setRenameNodeId,
    handleRename,
    draggedNodeId,
    setDraggedNodeId,
    dragOverNodeId,
    setDragOverNodeId,
    dragPosition,
    setDragPosition,
    handleDrop
  };

  return (
    <div className="flex-1 flex overflow-hidden w-full h-[calc(100vh-56px)] bg-nt-bg-work font-sans" onContextMenu={e => e.preventDefault()}>
      {/* Sidebar (File Tree) */}
      <div
        className={cn(
          "h-full border-r border-nt-border bg-nt-bg-alt flex flex-col transition-all duration-300 ease-in-out shrink-0",
          isSidebarOpen ? "w-64" : "w-0 opacity-0 overflow-hidden border-none",
        )}
      >
        <div className="h-12 flex items-center justify-between px-4 shrink-0 text-xs font-bold text-nt-text-muted uppercase tracking-[0.05em] border-b border-nt-border">
          <span>文件目录</span>
          <div className="flex items-center gap-1">
            <button onClick={handleCreateFile} title="新建文档" className="p-1 hover:bg-nt-border/50 rounded text-nt-primary transition-colors">
              <FilePlus className="w-4 h-4" />
            </button>
            <button onClick={() => createFile('root', '新建文件夹', 'folder')} title="新建文件夹" className="p-1 hover:bg-nt-border/50 rounded text-nt-primary transition-colors">
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1 custom-scrollbar">
          <FileTreeNode 
            nodeId="root" 
            treeCtx={treeCtx}
          />
        </div>
      </div>

      {/* Main Edit Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <div className="h-12 border-b border-nt-border flex items-center justify-between px-4 shrink-0 bg-nt-bg">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-nt-text-muted hover:text-nt-text transition-colors p-1"
            >
              {isSidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelRightClose className="w-4 h-4" />
              )}
            </button>
            <div className="w-px h-4 bg-nt-border"></div>
            {activeFile ? (
              <input 
                type="text"
                value={activeFile.name}
                onChange={handleNameChange}
                className="bg-transparent border-none text-xs font-bold text-nt-text tracking-wider focus:outline-none focus:ring-2 focus:ring-nt-primary/20 rounded px-2 w-64"
              />
            ) : (
              <span className="text-xs font-bold text-nt-text-muted uppercase tracking-widest text-opacity-80">
                暂无打开的文档
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px] font-medium text-nt-text-muted uppercase tracking-wider">
            {saveStatus === "saved" ? (
              <span className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>{" "}
                已保存
              </span>
            ) : (
              <span className="animate-pulse flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>{" "}
                正在保存...
              </span>
            )}
          </div>
        </div>

        {/* Dual Pane Layout */}
        <div className="flex-1 flex min-h-0 bg-nt-bg space-x-[1px] bg-nt-border">
          {activeFile ? (
            <>
              {/* Editor */}
              <div className="w-1/2 h-full flex flex-col bg-nt-bg">
                {/* Format Toolbar */}
                <div className="flex items-center gap-1 px-4 h-10 border-b border-nt-border bg-white dark:bg-nt-bg shrink-0 scrollbar-hide overflow-x-auto">
                  {toolbarButtons.map((btn, idx) => (
                    btn.divider ? (
                      <div key={idx} className="w-px h-4 bg-nt-border mx-2 shrink-0"></div>
                    ) : (
                      <button
                        key={idx}
                        onClick={btn.action}
                        title={btn.title}
                        className="p-1 px-1.5 text-nt-text-muted hover:text-nt-text hover:bg-nt-bg-alt rounded transition-colors shrink-0"
                      >
                        {btn.icon}
                      </button>
                    )
                  ))}
                </div>
                {/* Editor Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  <CodeMirror
                    ref={editorRef}
                    value={activeFile.content || ""}
                    height="100%"
                    extensions={[
                      markdown({ base: markdownLanguage, codeLanguages: languages }),
                      EditorView.theme({
                        "&": { height: "100%" },
                        ".cm-content": { padding: "16px", minHeight: "100%" },
                        ".cm-scroller": { overflow: "auto", fontFamily: "inherit" }
                      })
                    ]}
                    onChange={handleContentChange}
                    theme={isDark ? "dark" : "light"}
                    className="h-full text-[14px] leading-relaxed font-mono cm-custom-theme"
                    basicSetup={{
                      lineNumbers: false,
                      foldGutter: false,
                      highlightActiveLine: false,
                      highlightActiveLineGutter: false,
                    }}
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="w-1/2 h-full flex flex-col bg-white dark:bg-nt-bg">
                <div className="flex items-center justify-between px-4 h-10 border-b border-nt-border bg-white dark:bg-nt-bg shrink-0 text-sm font-medium text-nt-text-heading">
                  <div className="flex items-center">
                    预览
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={handleDownload} title="下载 Markdown" className="p-1.5 text-nt-text-muted hover:text-nt-text hover:bg-nt-bg-alt rounded transition-colors flex items-center gap-1.5">
                      <Download className="w-4 h-4" />
                    </button>
                    <button onClick={handleCopy} title="复制全文" className="p-1.5 text-nt-text-muted hover:text-nt-text hover:bg-nt-bg-alt rounded transition-colors flex items-center gap-1.5">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto px-10 py-8 custom-scrollbar">
                  <div className={cn(
                    "prose prose-sm max-w-none dark:prose-invert",
                    "prose-p:text-nt-text prose-headings:text-nt-text-heading prose-strong:text-nt-text-heading prose-em:text-nt-text prose-li:text-nt-text prose-blockquote:text-nt-text-muted prose-blockquote:border-l-nt-primary",
                    settings.font === 'serif' ? 'prose-headings:font-serif font-serif' : 
                    settings.font === 'mono' ? 'prose-headings:font-mono font-mono' : 'font-sans',
                    "prose-h1:text-3xl prose-h1:font-medium prose-h1:border-b prose-h1:border-nt-border prose-h1:pb-2 prose-h2:text-nt-primary prose-a:text-nt-primary hover:prose-a:text-nt-primary-dark",
                    "[&_:not(pre)>code]:text-nt-text-heading [&_:not(pre)>code]:bg-nt-border/50 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:rounded-[4px] [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-[13px] prose-code:before:content-none prose-code:after:content-none prose-pre:bg-nt-text-heading prose-pre:text-nt-bg dark:prose-pre:bg-nt-bg-alt dark:prose-pre:text-nt-text-heading prose-pre:p-4 prose-pre:rounded-lg prose-pre:shadow-sm"
                  )}>
                    <ReactMarkdown
                      remarkPlugins={[
                        ...(settings.enableGfm ? [remarkGfm] : []),
                        ...(settings.enableKatex ? [remarkMath] : []),
                      ]}
                      rehypePlugins={[
                        ...(settings.enableKatex ? [rehypeKatex] : []),
                        rehypeHighlight
                      ]}
                    >
                      {activeFile.content || ""}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-nt-text-muted text-sm">
              请在左侧侧边栏选择或创建一个文档
            </div>
          )}
        </div>
      </div>

      {nodeToDelete && (
        <ConfirmModal 
          title="删除确认" 
          description={`你确定要彻底删除 "${nodeToDelete.name}" 吗？该操作无法恢复。`} 
          onConfirm={confirmDelete} 
          onCancel={() => setNodeToDelete(null)} 
        />
      )}

      {showToast && (
        <div className="fixed bottom-10 right-10 z-[100]">
          <Notification
            title="通知"
            description={toastMessage}
            type="success"
            onClose={() => setShowToast(false)}
          />
        </div>
      )}

      {/* Context Menu */}
      {contextMenu.visible && contextMenu.node && contextMenu.node.id !== 'root' && (
        <div
          className="fixed z-50 min-w-40 bg-white dark:bg-nt-bg rounded-lg shadow-lg border border-nt-border overflow-hidden py-1 text-sm text-nt-text"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.node.type === 'folder' && (
            <>
              <button
                className="w-full text-left px-4 py-1.5 hover:bg-nt-primary hover:text-white transition-colors flex items-center gap-2"
                onClick={() => handleContextMenuAction('newFile')}
              >
                <FilePlus className="w-3.5 h-3.5" /> 新建文件
              </button>
              <button
                className="w-full text-left px-4 py-1.5 hover:bg-nt-primary hover:text-white transition-colors flex items-center gap-2"
                onClick={() => handleContextMenuAction('newFolder')}
              >
                <FolderPlus className="w-3.5 h-3.5" /> 新建文件夹
              </button>
              <div className="h-px bg-nt-border my-1" />
            </>
          )}
          <button
            className="w-full text-left px-4 py-1.5 hover:bg-nt-primary hover:text-white transition-colors flex items-center gap-2"
            onClick={() => handleContextMenuAction('rename')}
          >
            <Edit2 className="w-3.5 h-3.5" /> 重命名
          </button>
          <button
            className="w-full text-left px-4 py-1.5 hover:bg-nt-primary hover:text-white transition-colors flex items-center gap-2"
            onClick={() => handleContextMenuAction('clone')}
          >
            <Copy className="w-3.5 h-3.5" /> 克隆
          </button>
          {contextMenu.node.type === 'file' && (
            <button
              className="w-full text-left px-4 py-1.5 hover:bg-nt-primary hover:text-white transition-colors flex items-center gap-2"
              onClick={() => handleContextMenuAction('export')}
            >
              <Download className="w-3.5 h-3.5" /> 导出 (.md)
            </button>
          )}
          <div className="h-px bg-nt-border my-1" />
          <button
            className="w-full text-left px-4 py-1.5 hover:bg-red-500 hover:text-white transition-colors text-red-500 flex items-center gap-2"
            onClick={() => handleContextMenuAction('delete')}
          >
            <Trash2 className="w-3.5 h-3.5" /> 删除
          </button>
        </div>
      )}
    </div>
  );
}
