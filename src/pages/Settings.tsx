import { useState, useRef } from "react";
import { Select, Notification } from "../components/ui";
import { Save, RefreshCw, HardDrive, Monitor, Download, Upload } from "lucide-react";
import { cn } from "../lib/utils";
import { useAppStore } from "../lib/store";

export default function Settings() {
  const { settings, updateSettings } = useAppStore();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [activeTab, setActiveTab] = useState<'appearance' | 'data'>('appearance');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveConfig = () => {
    setToastMessage("你的偏好已经安全写入了浏览器本地存储。");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const toggleGfm = () => updateSettings({ enableGfm: !settings.enableGfm });
  const toggleKatex = () => updateSettings({ enableKatex: !settings.enableKatex });

  const handleExportData = () => {
    const data = localStorage.getItem('safemd-storage');
    if (!data) return;
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `safemd-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setToastMessage("数据导出成功");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        // Basic validation
        JSON.parse(content);
        localStorage.setItem('safemd-storage', content);
        setToastMessage("数据导入成功，即将重新加载...");
        setShowToast(true);
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        setToastMessage("导入失败：文件格式不正确");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-nt-bg p-8 flex justify-center items-start z-0 relative">
      <div className="w-full max-w-4xl mt-6 pb-20">
        <div className="mb-10 content-start">
          <h1 className="text-3xl font-serif font-medium text-nt-text-heading mb-3">
            首选项配置
          </h1>
          <p className="text-nt-text-muted">
            SafeMD 是一款彻底的纯前端应用，这些偏好设置会保留在你当前的浏览器本地缓存中。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10">
          {/* Navigation */}
          <div className="md:col-span-3 flex flex-col gap-1">
            <button 
              className={cn(
                "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                activeTab === 'appearance' 
                  ? "font-bold text-nt-text bg-nt-border/50" 
                  : "text-nt-text-muted hover:bg-white dark:hover:bg-nt-bg-alt hover:text-nt-text"
              )}
              onClick={() => setActiveTab('appearance')}
            >
              <Monitor className="w-4 h-4" /> 外观与样式
            </button>
            <button
              className={cn(
                "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                activeTab === 'data' 
                  ? "font-bold text-nt-text bg-nt-border/50" 
                  : "text-nt-text-muted hover:bg-white dark:hover:bg-nt-bg-alt hover:text-nt-text"
              )}
              onClick={() => setActiveTab('data')}
            >
              <HardDrive className="w-4 h-4" /> 本地数据管理
            </button>
          </div>

          {/* Config Area */}
          <div className="md:col-span-9 space-y-8 relative z-20">
            {activeTab === 'appearance' && (
              <>
                {/* Section 1 */}
                <div className="bg-white dark:bg-nt-bg border border-nt-border rounded-2xl shadow-sm z-30 relative">
                  <div className="px-6 py-4 border-b border-nt-border bg-nt-bg-alt/50 rounded-t-2xl">
                    <h3 className="font-bold text-nt-text-heading">外观与样式</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-3 gap-6 items-center z-40 relative">
                      <div className="col-span-1">
                        <label className="block text-sm font-bold text-nt-text-heading mb-1">
                          配色主题
                        </label>
                        <p className="text-xs text-nt-text-muted">
                          选择适合你的色彩风格。
                        </p>
                      </div>
                      <div className="col-span-2">
                        <Select
                          options={[
                            { label: "跟随浏览器设定", value: "system" },
                            { label: "浅色模式 (Natural Tones)", value: "light" },
                            { label: "深色模式 (Midnight)", value: "dark" },
                          ]}
                          value={settings.theme}
                          onChange={(v) => updateSettings({ theme: v as any })}
                        />
                      </div>
                    </div>

                    <div className="h-px bg-nt-border my-2"></div>

                    <div className="grid grid-cols-3 gap-6 items-center">
                      <div className="col-span-1">
                        <label className="block text-sm font-bold text-nt-text-heading mb-1">
                          全局阅读字体
                        </label>
                        <p className="text-xs text-nt-text-muted">
                          针对渲染区与阅读视图的优化。
                        </p>
                      </div>
                      <div className="col-span-2">
                        <Select
                          options={[
                            { label: "无衬线系统字体 (推荐)", value: "sans" },
                            { label: "古典衬线体 (Serif)", value: "serif" },
                            { label: "等宽程序员体 (Mono)", value: "mono" },
                          ]}
                          value={settings.font}
                          onChange={(v) => updateSettings({ font: v as any })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2 */}
                <div className="bg-white dark:bg-nt-bg border border-nt-border rounded-2xl shadow-sm z-20 relative">
                  <div className="px-6 py-4 border-b border-nt-border bg-nt-bg-alt/50 rounded-t-2xl">
                    <h3 className="font-bold text-nt-text-heading">编辑与保存</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-3 gap-6 items-center relative z-30">
                      <div className="col-span-1">
                        <label className="block text-sm font-bold text-nt-text-heading mb-1">
                          自动保存间隔
                        </label>
                        <p className="text-xs text-nt-text-muted">
                          内容变动后多久写入 LocalStorage。
                        </p>
                      </div>
                      <div className="col-span-2">
                        <Select
                          options={[
                            { label: "停止输入后 500 毫秒", value: "500" },
                            { label: "停止输入后 1 秒", value: "1000" },
                            { label: "停止输入后 3 秒", value: "3000" },
                          ]}
                          value={settings.autoSaveInterval.toString()}
                          onChange={(v) => updateSettings({ autoSaveInterval: parseInt(v) })}
                        />
                      </div>
                    </div>

                    <div className="h-px bg-nt-border my-2"></div>

                    <div className="grid grid-cols-3 gap-6 items-start">
                      <div className="col-span-1 pt-1">
                        <label className="block text-sm font-bold text-nt-text-heading mb-1">
                          Markdown 渲染方言
                        </label>
                        <p className="text-xs text-nt-text-muted">
                          配置哪些拓展语法在预览中生效。
                        </p>
                      </div>
                      <div className="col-span-2 space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer group" onClick={toggleGfm}>
                          <div className="relative flex items-center justify-center">
                            <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors", settings.enableGfm ? "bg-nt-primary border-nt-primary" : "bg-white dark:bg-nt-bg-alt border-nt-border")}>
                                {settings.enableGfm && <CheckIcon className="w-3.5 h-3.5 text-white" />}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-nt-text-heading group-hover:text-nt-primary transition-colors">
                              GitHub 特性 (GfM)
                            </span>
                            <span className="text-xs text-nt-text-muted">
                              支持表格、删除线、任务列表。
                            </span>
                          </div>
                        </label>

                        <label className="flex items-center gap-3 cursor-pointer group" onClick={toggleKatex}>
                          <div className="relative flex items-center justify-center">
                            <div className={cn("w-5 h-5 border rounded flex items-center justify-center transition-colors", settings.enableKatex ? "bg-nt-primary border-nt-primary" : "bg-white dark:bg-nt-bg-alt border-nt-border")}>
                                {settings.enableKatex && <CheckIcon className="w-3.5 h-3.5 text-white" />}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-nt-text-heading group-hover:text-nt-primary transition-colors">
                              KaTeX 数学公式
                            </span>
                            <span className="text-xs text-nt-text-muted">
                              双美元符号包含的复杂数学排版。
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveConfig}
                    className="flex items-center px-6 py-2.5 bg-nt-primary text-white font-medium rounded-lg hover:bg-nt-primary-dark transition-colors shadow-md shadow-nt-primary/20"
                  >
                    <Save className="w-4 h-4 mr-2" /> 保存偏好设置
                  </button>
                </div>
              </>
            )}

            {activeTab === 'data' && (
              <div className="bg-white dark:bg-nt-bg border border-nt-border rounded-2xl shadow-sm z-20 relative">
                <div className="px-6 py-4 border-b border-nt-border bg-nt-bg-alt/50 rounded-t-2xl">
                  <h3 className="font-bold text-nt-text-heading">本地数据管理</h3>
                </div>
                <div className="p-6 space-y-8">
                  <div>
                    <h4 className="text-base font-bold text-nt-text-heading mb-2">导出所有数据</h4>
                    <p className="text-sm text-nt-text-muted mb-4 leading-relaxed">
                      将你的全部笔记、设置和内容打包下载为 JSON 文件。由于是纯前端应用，
                      导出是你备份数据的唯一方式。你可以将文件保存在云盘或另一台设备上。
                    </p>
                    <button 
                      onClick={handleExportData}
                      className="flex items-center px-4 py-2 border border-nt-border text-sm font-medium text-nt-text rounded-lg hover:bg-nt-bg-alt transition-colors"
                    >
                      <Download className="w-4 h-4 mr-2 text-nt-primary" /> 导出打包数据 (.json)
                    </button>
                  </div>
                  
                  <div className="h-px bg-nt-border"></div>
                  
                  <div>
                    <h4 className="text-base font-bold text-nt-text-heading mb-2">从备份导入</h4>
                    <p className="text-sm text-nt-text-muted mb-4 leading-relaxed">
                      上传你之前导出的 JSON 备份文件。
                      <strong className="text-red-500 font-medium">注意：这将全盘覆盖你当前浏览器内的所有数据，且无法撤销！</strong>
                    </p>
                    <input 
                      type="file"
                      accept=".json"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleImportData}
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center px-4 py-2 bg-red-50 dark:bg-red-950/30 font-medium text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                    >
                      <Upload className="w-4 h-4 mr-2" /> 选择文件并在覆盖后重启
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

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
    </div>
  );
}

function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );
}

