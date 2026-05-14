import { BookTemplate, FileText, CheckCircle2, Search, Plus, X } from "lucide-react";
import { useAppStore } from "../lib/store";
import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import { Notification } from "../components/ui";

export default function Templates() {
  const { templates, createFile, setActiveFile, addTemplate } = useAppStore();
  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newTemplate, setNewTemplate] = useState({ title: "", description: "", content: "" });

  const filteredTemplates = useMemo(() => {
    if (!searchQuery.trim()) return templates;
    const lowerQ = searchQuery.toLowerCase();
    return templates.filter(t => t.title.toLowerCase().includes(lowerQ) || t.description.toLowerCase().includes(lowerQ));
  }, [searchQuery, templates]);

  const handleUseTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;

    const newFileId = createFile('root', `新文档 - ${template.title}.md`, 'file', template.content);
    setActiveFile(newFileId);
    navigate("/workspace");
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.title.trim() || !newTemplate.content.trim()) {
      setToastMessage("模板名称和内容不能为空");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }
    
    addTemplate({
      title: newTemplate.title,
      description: newTemplate.description,
      content: newTemplate.content
    });
    
    setIsModalOpen(false);
    setNewTemplate({ title: "", description: "", content: "" });
    setToastMessage("自定义模板创建成功");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-nt-bg p-8 relative">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-serif font-medium text-nt-text-heading mb-3">模板中心</h1>
            <p className="text-nt-text-muted">选择一个预设模板，快速开始你的创作。所有模板均支持在本地进行修改并保存为自定义模板。</p>
          </div>
          
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-nt-text-muted" />
            <input
              type="text"
              placeholder="搜索模板..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-nt-bg-alt border border-nt-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-nt-text placeholder:text-nt-text-muted/60 focus:outline-none focus:ring-2 focus:ring-nt-primary/20 transition-all shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <div key={template.id} onClick={() => handleUseTemplate(template.id)} className="group bg-white dark:bg-nt-bg-alt border border-nt-border rounded-xl p-6 hover:shadow-lg hover:border-nt-primary/30 transition-all cursor-pointer flex flex-col h-full">
              <div className="w-10 h-10 bg-nt-bg-alt rounded-lg flex items-center justify-center mb-4 group-hover:bg-nt-primary/10 transition-colors shrink-0">
                <BookTemplate className="w-5 h-5 text-nt-primary" />
              </div>
              <h3 className="text-lg font-medium text-nt-text-heading mb-2 line-clamp-1">{template.title}</h3>
              <p className="text-sm text-nt-text-muted leading-relaxed flex-1 line-clamp-3">{template.description}</p>
              
              <div className="mt-6 flex items-center justify-end border-t border-nt-border pt-4 shrink-0">
                <button className="flex items-center text-xs font-medium text-nt-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  使用模板 <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-20 text-nt-text-muted">
            没有找到匹配的模板
          </div>
        )}

        <div 
          onClick={() => setIsModalOpen(true)}
          className="mt-12 flex items-center justify-center border-2 border-dashed border-nt-border rounded-xl p-10 bg-nt-bg-alt/50 hover:bg-nt-border/30 transition-colors cursor-pointer text-center"
        >
          <div>
            <div className="w-12 h-12 bg-white dark:bg-nt-bg-alt rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-nt-border">
              <Plus className="w-5 h-5 text-nt-text-muted" />
            </div>
            <h3 className="text-sm font-medium text-nt-text-heading">创建自定义模板</h3>
            <p className="text-xs text-nt-text-muted mt-1">保存自己常用的文档结构</p>
          </div>
        </div>
      </div>

      {/* Create Template Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-nt-bg-work rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col pt-6 overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 flex items-center justify-between pb-4 border-b border-nt-border shrink-0">
              <h2 className="text-lg font-medium text-nt-text-heading">创建自定义模板</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-nt-text-muted hover:text-nt-text transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-5 flex-1">
              <div>
                <label className="block text-sm font-medium text-nt-text-heading mb-1.5">模板名称 *</label>
                <input 
                  type="text" 
                  value={newTemplate.title}
                  onChange={(e) => setNewTemplate({...newTemplate, title: e.target.value})}
                  className="w-full border border-nt-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-nt-primary/50 focus:ring-1 focus:ring-nt-primary/50"
                  placeholder="例如：我的周报模板"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-nt-text-heading mb-1.5">描述</label>
                <input 
                  type="text" 
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                  className="w-full border border-nt-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-nt-primary/50 focus:ring-1 focus:ring-nt-primary/50"
                  placeholder="模板的一句话简介"
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-sm font-medium text-nt-text-heading mb-1.5">模板内容 (Markdown) *</label>
                <textarea 
                  value={newTemplate.content}
                  onChange={(e) => setNewTemplate({...newTemplate, content: e.target.value})}
                  className="w-full flex-1 bg-transparent min-h-[250px] border border-nt-border rounded-lg px-3 py-2 text-sm font-mono custom-scrollbar focus:outline-none focus:border-nt-primary/50 focus:ring-1 focus:ring-nt-primary/50 resize-y"
                  placeholder="# 模板内容..."
                />
              </div>
            </div>

            <div className="p-4 border-t border-nt-border bg-nt-bg-alt/50 flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-nt-text-muted hover:text-nt-text hover:bg-white dark:hover:bg-nt-border border text-transparent border-transparent hover:border-nt-border transition-all rounded-lg"
              >
                取消
              </button>
              <button 
                onClick={handleCreateTemplate}
                className="px-5 py-2 text-sm font-medium text-white bg-nt-primary hover:bg-nt-primary-dark transition-colors rounded-lg shadow-sm"
              >
                保存模板
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <div className="fixed bottom-10 right-10 z-[100]">
          <Notification title="通知" description={toastMessage} type="info" onClose={() => setShowToast(false)} />
        </div>
      )}
    </div>
  );
}
