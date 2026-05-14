import { useState, useMemo } from "react";
import { Folder, File as FileIcon, ChevronRight, Download, Search, Plus, ExternalLink } from "lucide-react";
import { cn } from "../lib/utils";
import { useAppStore } from "../lib/store";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";

export default function Knowledge() {
  const { files, settings, createFile, setActiveFile } = useAppStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const navigate = useNavigate();

  const fileList = useMemo(() => {
    const list = Object.values(files).filter(f => f.type === 'file' && f.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [files, searchQuery]);

  const selectedFile = selectedFileId ? files[selectedFileId] : null;

  const handleEdit = () => {
    if (selectedFileId) {
      setActiveFile(selectedFileId);
      navigate("/workspace");
    }
  };

  const handleCreate = () => {
    const newId = createFile('root', '新知识点.md', 'file', '# 新知识点\n\n');
    setSelectedFileId(newId);
    setActiveFile(newId);
    navigate("/workspace");
  }

  return (
    <div className="flex-1 flex overflow-hidden bg-nt-bg h-[calc(100vh-56px)]">
      {/* Sidebar */}
      <div className="w-72 bg-nt-bg-alt border-r border-nt-border flex flex-col shrink-0">
        <div className="p-4 border-b border-nt-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nt-text-muted" />
            <input
              type="text"
              placeholder="搜索文档..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-nt-bg border border-nt-border rounded-lg pl-9 pr-3 py-2 text-sm text-nt-text placeholder:text-nt-text-muted/60 focus:outline-none focus:ring-2 focus:ring-nt-primary/20 transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 custom-scrollbar flex flex-col gap-1">
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-[10px] font-bold text-nt-text-muted uppercase tracking-widest">
              所有知识库文档
            </span>
            <button onClick={handleCreate} className="text-nt-text-muted hover:text-nt-primary transition-colors p-1 rounded hover:bg-white dark:hover:bg-nt-border">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-0.5">
            {fileList.length > 0 ? fileList.map((file) => (
              <div
                key={file.id}
                onClick={() => setSelectedFileId(file.id)}
                className={cn(
                  "flex justify-between items-center px-2 py-2 rounded cursor-pointer transition-colors",
                  selectedFileId === file.id ? "bg-nt-border/50" : "hover:bg-nt-border/30"
                )}
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileIcon className="w-3.5 h-3.5 opacity-70 text-nt-primary shrink-0" />
                  <span className={cn("text-sm truncate", selectedFileId === file.id ? "text-nt-text font-medium" : "text-nt-text-muted")}>
                    {file.name}
                  </span>
                </div>
                <span className="text-[10px] text-nt-text-muted shrink-0 ml-2">
                  {new Date(file.updatedAt).toLocaleDateString()}
                </span>
              </div>
            )) : (
              <div className="px-2 py-4 text-center text-xs text-nt-text-muted">
                {searchQuery ? "没有找到匹配的文档" : "暂无文档"}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-nt-border bg-white/30 dark:bg-nt-bg-alt/30">
          <div className="text-xs text-nt-text-muted flex justify-between items-center">
            <span>总计 {fileList.length} 篇笔记</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-nt-bg">
        {selectedFile ? (
          <>
            <div className="h-14 border-b border-nt-border flex items-center justify-between px-8 shrink-0 bg-white/80 dark:bg-nt-bg/80 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-sm text-nt-text-muted font-medium">
                <Folder className="w-4 h-4" />
                <span>知识库</span>
                <ChevronRight className="w-4 h-4 opacity-50" />
                <span className="text-nt-text-heading">{selectedFile.name}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={handleEdit} className="flex items-center justify-center px-4 py-1.5 rounded-lg bg-nt-primary text-white text-sm font-medium hover:bg-nt-primary-dark transition-colors shadow-sm gap-2">
                  <ExternalLink className="w-3.5 h-3.5" /> 用工作台打开
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-12 py-10 custom-scrollbar">
              <div className="max-w-3xl mx-auto">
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
                    {selectedFile.content || "*空白文档*"}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-nt-text-muted flex-col gap-4">
            <Folder className="w-12 h-12 opacity-20" />
            <p>请在左侧选择一篇文档进行阅读</p>
          </div>
        )}
      </div>
    </div>
  );
}
