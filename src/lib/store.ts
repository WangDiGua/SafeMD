import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export type FileNode = {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  children?: string[]; // IDs of children
  parentId: string | null;
  createdAt: number;
  updatedAt: number;
};

export type Template = {
  id: string;
  title: string;
  description: string;
  content: string;
};

export type Settings = {
  theme: 'system' | 'light' | 'dark';
  font: 'sans' | 'serif' | 'mono';
  autoSaveInterval: number;
  enableGfm: boolean;
  enableKatex: boolean;
};

interface AppState {
  files: Record<string, FileNode>;
  activeFileId: string | null;
  templates: Template[];
  settings: Settings;
  
  createFile: (parentId: string | null, name: string, type: 'file' | 'folder', content?: string) => string;
  updateFile: (id: string, updates: Partial<FileNode>) => void;
  deleteFile: (id: string) => void;
  setActiveFile: (id: string | null) => void;
  
  addTemplate: (template: Omit<Template, 'id'>) => void;
  
  updateSettings: (updates: Partial<Settings>) => void;
  reorderChildren: (parentId: string, newChildren: string[]) => void;
}

const generateTemplates = (): Template[] => {
  const templates: Template[] = [
    {
      id: "t1",
      title: "技术文档规范",
      description: "包含标准的 API 文档结构、快速开始指南和更新日志的书写规范。",
      content: "# 技术文档\n\n## 简介\n\n## API\n\n## 示例"
    },
    {
      id: "t2",
      title: "周报 / 日志",
      description: "一目了然的工作进度汇报模板，适用于敏捷开发和日常工作记录。",
      content: "# 周报\n\n## 本周工作\n\n## 下周计划\n\n## 问题与风险"
    },
    {
      id: "t3",
      title: "API 接口定义",
      description: "基于 RESTful 风格的 API 接口描述模板，包含请求参数、响应示例。",
      content: "# API 接口定义\n\n## GET /api/users\n\n**请求参数:**\n\n| 参数名 | 类型 | 描述 |\n| --- | --- | --- |\n| id | string | 用户 ID |\n\n**响应示例:**\n\n```json\n{\n  \"status\": \"success\"\n}\n```"
    },
    { id: "t4", title: "会议纪要", description: "用于记录会议时间、参与人、讨论议题及待办事项的模板。", content: "# 会议纪要\n\n**时间**：\n**地点**：\n**参会人**：\n\n## 讨论议题\n1. \n\n## 决议事项\n1. \n\n## 待办行动\n- [ ] 任务1 (@责任人)" },
    { id: "t5", title: "项目需求文档 (PRD)", description: "标准产品需求文档模板，包含背景、用户故事和功能详细说明。", content: "# 项目需求文档\n\n## 一、项目背景\n\n## 二、目标用户\n\n## 三、核心功能列表\n\n## 四、详细流转图" },
    { id: "t6", title: "学习笔记", description: "知识点总结模板，适合上课、读书、听讲座时使用。", content: "# 学习笔记\n\n## 核心概念\n\n## 详细展开\n\n## 课后思考" },
    { id: "t7", title: "待办清单 (To-Do)", description: "简单的每日待办任务列表。", content: "# 今日待办\n\n## 工作\n- [ ] 晨会\n- [ ] \n\n## 个人\n- [ ] 阅读" },
    { id: "t8", title: "面试准备", description: "用于整理面试题目、公司背景及自我介绍。", content: "# 面试准备：[公司名称]\n\n## 公司背景及产品\n\n## 岗位要求\n\n## 常见面试题准备\n\n## 我要提问的问题" },
    { id: "t9", title: "读书笔记", description: "记录书籍基本信息、经典摘录及读后感。", content: "# 《书名》读书笔记\n\n**作者**：\n**阅读日期**：\n\n## 核心观点摘要\n\n## 精彩摘录\n> \n\n## 我的感悟" },
    { id: "t10", title: "博客文章", description: "标准的技术或生活类博客文章骨架。", content: "# 博客文章标题\n\n**标签**：[]\n**发布日期**：\n\n## 前言\n\n## 正文内容\n\n### 第一部分\n\n### 第二部分\n\n## 总结" },
    { id: "t11", title: "竞品分析", description: "SWOT分析及核心功能对比的竞品调研框架。", content: "# 竞品分析报告\n\n## 竞品信息\n\n## 核心优势 (Strengths)\n\n## 劣势 (Weaknesses)\n\n## 机会 (Opportunities)\n\n## 威胁 (Threats)\n\n## 结论" },
    { id: "t12", title: "Bug 报告 (Issue)", description: "标准化的软件缺陷记录，包含复现步骤和环境变量。", content: "# 缺陷/Bug 报告\n\n## Bug 描述\n\n## 复现步骤\n1. 打开...\n2. 点击...\n\n## 预期行为\n\n## 实际行为\n\n## 运行环境\n- 操作系统：\n- 浏览器版本：" },
    { id: "t13", title: "架构设计文档", description: "用于前后端架构、网络拓扑图及技术选型的梳理。", content: "# 架构设计文档\n\n## 业务架构\n\n## 技术栈选型\n\n## 数据库设计\n\n## 部署方案" },
    { id: "t14", title: "OKRs 目标管理", description: "目标与关键结果追踪。", content: "# OKRs (202X QX)\n\n## 目标一：[Objective 1]\n- KR1：\n- KR2：\n\n## 目标二：[Objective 2]\n- KR1：\n- KR2：" },
    { id: "t15", title: "复盘报告书", description: "项目或活动结束后的总结反思。", content: "# 项目复盘\n\n## 目标回顾\n\n## 结果评估\n\n## 亮点与不足\n\n## 改进措施计划" },
  ];
  return templates;
};

const defaultTemplates: Template[] = generateTemplates();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      files: {
        'root': {
          id: 'root',
          name: '我的内容',
          type: 'folder',
          children: ['f1'],
          parentId: null,
          createdAt: Date.now(),
          updatedAt: Date.now()
        },
        'f1': {
          id: 'f1',
          name: 'Getting_Started.md',
          type: 'file',
          content: `# 欢迎来到 SafeMD\n\n这是一个基于 Local-First 架构的纯前端 Markdown 工作台。\n\n## 本地自动保存\n尝试修改这里的文本，刷新页面，内容依然存在！\n\n## 极速渲染\n支持实时的 Markdown 预览。\n\n### 数学公式\n支持 KaTeX 渲染：\n$$\nf(x) = \\int_{-\\infty}^\\infty \\hat f(\\xi)\\,e^{2 \\pi i \\xi x} \\,d\\xi\n$$\n\n### 代码演示\n\`\`\`js\n// Local-First Architecture\nfunction saveToLocal(data) {\n  localStorage.setItem('safemd', JSON.stringify(data));\n  console.log('Saved immediately');\n}\n\`\`\`\n`,
          parentId: 'root',
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
      },
      activeFileId: 'f1',
      templates: defaultTemplates,
      settings: {
        theme: 'system',
        font: 'sans',
        autoSaveInterval: 500,
        enableGfm: true,
        enableKatex: true
      },

      createFile: (parentId, name, type, content = "") => {
        const id = uuidv4();
        const newFile: FileNode = {
          id,
          name,
          type,
          content: type === 'file' ? content : undefined,
          children: type === 'folder' ? [] : undefined,
          parentId,
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        set((state) => {
          const newFiles = { ...state.files, [id]: newFile };
          if (parentId && newFiles[parentId]) {
            newFiles[parentId] = {
              ...newFiles[parentId],
              children: [...(newFiles[parentId].children || []), id]
            };
          }
          return { files: newFiles };
        });
        return id;
      },

      updateFile: (id, updates) => {
        set((state) => {
          if (!state.files[id]) return state;
          return {
            files: {
              ...state.files,
              [id]: { ...state.files[id], ...updates, updatedAt: Date.now() }
            }
          };
        });
      },

      deleteFile: (id) => {
        set((state) => {
          const newFiles = { ...state.files };
          const file = newFiles[id];
          if (!file) return state;

          if (file.parentId && newFiles[file.parentId]) {
            newFiles[file.parentId] = {
              ...newFiles[file.parentId],
              children: newFiles[file.parentId].children?.filter(childId => childId !== id)
            };
          }

          const deleteRecursive = (nodeId: string) => {
            const node = newFiles[nodeId];
            if (node?.children) {
              node.children.forEach(deleteRecursive);
            }
            delete newFiles[nodeId];
          };
          deleteRecursive(id);

          return { 
            files: newFiles,
            activeFileId: state.activeFileId === id ? null : state.activeFileId
          };
        });
      },

      setActiveFile: (id) => set({ activeFileId: id }),

      addTemplate: (template) => {
        set((state) => ({
          templates: [...state.templates, { ...template, id: uuidv4() }]
        }));
      },

      updateSettings: (updates) => {
        set((state) => ({ settings: { ...state.settings, ...updates } }));
      },

      reorderChildren: (parentId, newChildren) => {
        set((state) => {
          if (!state.files[parentId]) return state;
          return {
            files: {
              ...state.files,
              [parentId]: {
                ...state.files[parentId],
                children: newChildren
              }
            }
          };
        });
      }
    }),
    {
      name: 'safemd-storage'
    }
  )
);
