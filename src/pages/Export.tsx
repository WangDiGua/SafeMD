import { useState } from "react";
import { Download, FileDown, FileText, Image, PenTool } from "lucide-react";
import { Select, Notification } from "../components/ui";
import { useAppStore } from "../lib/store";

export default function Export() {
  const { files, activeFileId } = useAppStore();
  const [exportFormat, setExportFormat] = useState("markdown");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const formatOptions = [
    { label: "Markdown (.md)", value: "markdown" },
    { label: "HTML (.html)", value: "html" },
    { label: "PDF Document (.pdf)", value: "pdf" },
    { label: "WeChat Article (Copy)", value: "wechat" },
  ];

  const handleExport = () => {
    if (!activeFileId || !files[activeFileId]) {
      setToastMessage("暂无打开可导出的文件，请先在工作台打开一个文件。");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }

    const file = files[activeFileId];
    
    if (exportFormat === "markdown") {
      const blob = new Blob([file.content || ""], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name.endsWith('.md') ? file.name : `${file.name}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToastMessage("Markdown文件已开始下载。");
    } else if (exportFormat === "pdf") {
      window.print();
      setToastMessage("请在打印弹窗中选择保存为PDF。");
    } else {
      setToastMessage("此格式的导出功能正在开发中...");
    }

    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-nt-bg p-8 flex justify-center items-start">
      <div className="w-full max-w-3xl mt-10">
        <div className="bg-white dark:bg-nt-bg-work border border-nt-border rounded-2xl shadow-sm">
          <div className="p-8 border-b border-nt-border bg-gradient-to-r from-nt-bg-alt to-transparent rounded-t-2xl">
            <h1 className="text-2xl font-serif font-medium text-nt-text-heading mb-2">
              导出中心
            </h1>
            <p className="text-sm text-nt-text-muted">
              当前编辑文档: {activeFileId && files[activeFileId] ? files[activeFileId].name : "暂无"}
            </p>
          </div>

          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Form Side */}
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-nt-text-muted uppercase tracking-wider mb-2">
                  目标格式
                </label>
                <Select
                  options={formatOptions}
                  value={exportFormat}
                  onChange={setExportFormat}
                />
              </div>

              {exportFormat === "pdf" && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div>
                    <label className="block text-xs font-bold text-nt-text-muted uppercase tracking-wider mb-2">
                      页面大小
                    </label>
                    <Select
                      options={[
                        { label: "A4", value: "a4" },
                        { label: "US Letter", value: "letter" },
                      ]}
                      value={"a4"}
                      onChange={() => {}}
                    />
                  </div>
                </div>
              )}

              {exportFormat === "wechat" && (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200">
                  <p className="text-sm text-blue-800">
                    微信公众号排版模式会内联所有 CSS
                    样式，点击下方按钮会直接复制渲染后的富文本内容到剪贴板，随后可直接粘贴至公众号编辑器。
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-nt-border">
                <button
                  onClick={handleExport}
                  className="w-full flex items-center justify-center py-3 bg-nt-primary text-white font-medium rounded-xl hover:bg-nt-primary-dark transition-colors shadow-lg shadow-nt-primary/20"
                >
                  <Download className="w-4 h-4 mr-2" />
                  确认生成
                </button>
              </div>
            </div>

            {/* Preview Feature Side */}
            <div className="bg-nt-bg-alt rounded-xl p-6 border border-nt-border flex flex-col gap-4">
              <span className="text-[10px] font-bold text-nt-text-muted uppercase tracking-widest text-center mb-2">
                Capabilities
              </span>

              <div className="flex py-3 px-4 bg-white dark:bg-nt-bg rounded-lg border border-nt-border shadow-sm items-center gap-4">
                <div className="bg-nt-bg p-2 rounded-md">
                  <FileDown className="w-5 h-5 text-nt-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-nt-text-heading">
                    PDF 本地渲染
                  </h4>
                  <p className="text-xs text-nt-text-muted mt-0.5">
                    利用本地调用系统打印引擎生成高质量 PDF
                  </p>
                </div>
              </div>

              <div className="flex py-3 px-4 bg-white dark:bg-nt-bg rounded-lg border border-nt-border shadow-sm items-center gap-4">
                <div className="bg-nt-bg p-2 rounded-md">
                  <PenTool className="w-5 h-5 text-nt-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-nt-text-heading">
                    样式内联映射
                  </h4>
                  <p className="text-xs text-nt-text-muted mt-0.5">
                    自动转换 Tailwind 和自定义主题为 Inline CSS
                  </p>
                </div>
              </div>

              <div className="flex py-3 px-4 bg-white dark:bg-nt-bg rounded-lg border border-nt-border shadow-sm items-center gap-4">
                <div className="bg-nt-bg p-2 rounded-md">
                  <Image className="w-5 h-5 text-nt-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-nt-text-heading">
                    本地图片转 Base64
                  </h4>
                  <p className="text-xs text-nt-text-muted mt-0.5">
                    无缝嵌入本地图片，确保导出后可见
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showToast && (
        <div className="fixed bottom-10 right-10 z-50">
          <Notification
            title="通知"
            description={toastMessage}
            type="info"
            onClose={() => setShowToast(false)}
          />
        </div>
      )}
    </div>
  );
}
