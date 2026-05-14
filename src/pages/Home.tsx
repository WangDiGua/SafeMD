import { Link } from "react-router-dom";
import {
  HardDrive,
  Sparkles,
  FolderSync,
  Download,
  LayoutPanelLeft,
  WifiOff,
  FileText,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-nt-primary" />,
      title: "AI Markdown 整理",
      description:
        "自动修复 AI 输出中的标题错乱、表格异常、代码块错误等格式问题。支持 ChatGPT, Claude, Gemini 等。",
    },
    {
      icon: <HardDrive className="w-6 h-6 text-nt-primary" />,
      title: "本地自动保存",
      description:
        "所有内容即刻自动保存至浏览器本地。即使刷新页面、浏览器崩溃或断网，文档依然不会丢失。",
    },
    {
      icon: <Download className="w-6 h-6 text-nt-primary" />,
      title: "一键导出",
      description:
        "支持将文档无缝导出为 Markdown、HTML、PDF 或微信公众号适用的富文本格式。",
    },
    {
      icon: <LayoutPanelLeft className="w-6 h-6 text-nt-primary" />,
      title: "实时双栏预览",
      description:
        "高效的实时渲染，支持 Mermaid、KaTeX、代码高亮以及标准的 GitHub Markdown 风格。",
    },
    {
      icon: <FolderSync className="w-6 h-6 text-nt-primary" />,
      title: "本地文件工作区",
      description:
        "直接打开本地 .md 文件，支持拖拽导入、本地文件夹工作区映射及自动双向同步。",
    },
    {
      icon: <WifiOff className="w-6 h-6 text-nt-primary" />,
      title: "完全离线可用",
      description:
        "支持 PWA 安装，可作为独立应用运行。秒级启动，无论身在何处都能专注写作。",
    },
  ];

  return (
    <div className="flex flex-col w-full min-h-[calc(100vh-56px)] bg-gradient-to-br from-nt-bg-alt to-nt-bg">
      {/* Hero Section */}
      <section className="w-full flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 text-xs font-bold text-nt-primary uppercase tracking-[0.2em] bg-nt-border/50 rounded-full">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          Zero Cloud • Local-First
        </div>
        <h1 className="text-5xl md:text-7xl font-serif font-medium tracking-tight text-nt-text-heading mb-6 leading-[1.1]">
          Local-First <br className="hidden md:block" /> Markdown Workspace
        </h1>
        <p className="text-xl text-nt-text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
          一个真正属于你的本地 Markdown 工作台。
          <br />
          无需登录，无需上传，所有内容仅存于你的浏览器。
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
          <Link
            to="/workspace"
            className="flex items-center justify-center h-14 px-8 text-base font-medium text-white bg-nt-primary rounded-xl hover:bg-nt-primary-dark transition-all w-full sm:flex-1 shadow-lg shadow-nt-primary/20"
          >
            <FileText className="w-5 h-5 mr-2" />
            开始写作
          </Link>
          <button className="flex items-center justify-center h-14 px-8 text-base font-medium bg-transparent border border-nt-border-dark text-nt-primary rounded-xl hover:bg-nt-border/30 transition-colors w-full sm:flex-1">
            <FolderSync className="w-5 h-5 mr-2" />
            打开本地文件
          </button>
        </div>
        <div className="mt-8 flex items-center justify-center">
          <a
            href="#features"
            className="flex items-center justify-center h-12 px-6 text-sm font-medium text-nt-text-muted hover:text-nt-text transition-colors"
          >
            查看功能介绍
            <ArrowRight className="w-4 h-4 ml-1" />
          </a>
        </div>
      </section>

      {/* Philosophy Section */}
      <section
        className="w-full bg-nt-bg-work py-24 border-y border-nt-border"
        id="philosophy"
      >
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-sm font-bold text-nt-text-muted uppercase tracking-widest mb-4">
              Zero Cloud
            </h3>
            <p className="text-lg font-medium text-nt-text-heading leading-snug">
              无服务器，无数据库，无用户系统，无任何内容上传。你的数据只属于你。
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-nt-text-muted uppercase tracking-widest mb-4">
              Local-First
            </h3>
            <p className="text-lg font-medium text-nt-text-heading leading-snug">
              所有数据本地保存，本地处理，本地导出。从源头上保证绝对的数据隐私安全。
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-nt-text-muted uppercase tracking-widest mb-4">
              极速体验
            </h3>
            <p className="text-lg font-medium text-nt-text-heading leading-snug">
              利用浏览器原生缓存与 Worker
              多线程，实现秒开、秒存、秒渲染的极致流畅体验。
            </p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="w-full max-w-5xl mx-auto px-6 py-32" id="features">
        <div className="mb-16">
          <h2 className="text-4xl font-serif font-medium tracking-tight text-nt-text-heading">
            一切你需要的功能，
            <br />
            均已在本地就绪。
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {features.map((feature, idx) => (
            <div key={idx} className="flex flex-col">
              <div className="w-12 h-12 rounded-xl bg-nt-border/50 flex items-center justify-center mb-6 border border-nt-border">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-nt-text-heading mb-3">
                {feature.title}
              </h3>
              <p className="text-nt-text-muted leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-5xl mx-auto px-6 pb-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-nt-text-muted text-sm">
          SafeMD 是一个基于浏览器原生能力构建的 Local-First Markdown
          工作台，让写作重新回归本地。
        </p>
        <p className="text-nt-text-muted/70 text-xs font-mono">
          &copy; {new Date().getFullYear()} SafeMD
        </p>
      </footer>
    </div>
  );
}
