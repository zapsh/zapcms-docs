import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'ZAP CMS',
  description: 'ZAP CMS — 中文企业建站系统开发文档',

  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['meta', { name: 'viewport', content: 'width=device-width,initial-scale=1' }],
  ],

  themeConfig: {
    logo: '',
    siteTitle: 'ZAP CMS',

    nav: [
      { text: '指南', link: '/guide/' },
      { text: 'API 参考', link: '/api/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          collapsed: false,
          items: [
            { text: '概述', link: '/guide/' },
            { text: '快速上手', link: '/guide/getting-started' },
            { text: '系统架构', link: '/guide/architecture' },
            { text: '目录结构', link: '/guide/directory-structure' },
            { text: '配置', link: '/guide/configuration' },
            { text: '路由系统', link: '/guide/routing' },
            { text: '控制器', link: '/guide/controllers' },
            { text: '视图系统', link: '/guide/views' },
            { text: '数据库', link: '/guide/database' },
          ]
        },
        {
          text: '前端开发',
          collapsed: false,
          items: [
            { text: '主题系统', link: '/guide/theme-system' },
            { text: 'PageState 页面状态', link: '/guide/page-state' },
            { text: 'ZQuery 基础用法', link: '/guide/zquery-basic' },
            { text: '模板标签', link: '/guide/template-tags' },
            { text: 'SEO 优化', link: '/guide/seo' },
          ]
        },
        {
          text: '高级主题',
          collapsed: false,
          items: [
            { text: 'Hooks 钩子', link: '/guide/hooks' },
            { text: 'CLI 命令', link: '/guide/cli-commands' },
            { text: '插件开发', link: '/guide/plugins' },
            { text: '存储层（OSS/COS/R2）', link: '/guide/storage' },
            { text: '部署', link: '/guide/deployment' },
          ]
        },
      ],

      '/api/': [
        {
          text: '核心 API',
          collapsed: false,
          items: [
            { text: '概述', link: '/api/' },
            { text: 'ZQuery 查询构建器', link: '/api/zquery' },
            { text: 'ZQuery Meta API', link: '/api/zquery-meta' },
            { text: 'PageState 页面状态', link: '/api/page-state' },
            { text: '数据库', link: '/api/database' },
            { text: '路由系统', link: '/api/router' },
          ]
        },
        {
          text: '框架 API',
          collapsed: false,
          items: [
            { text: 'Application 应用核心', link: '/api/framework-app' },
            { text: 'Database & Connection', link: '/api/framework-db' },
            { text: 'Query Builder 查询构建器', link: '/api/framework-query-builder' },
            { text: 'Model 模型', link: '/api/framework-model' },
            { text: 'HTTP 层', link: '/api/framework-http' },
            { text: 'View 视图引擎', link: '/api/framework-view' },
            { text: 'Cache 缓存系统', link: '/api/framework-cache' },
            { text: 'Validator 验证器', link: '/api/framework-validator' },
            { text: 'Helpers 辅助函数', link: '/api/framework-helpers' },
          ]
        },
      ],
    },

    socialLinks: [],

    footer: {
      message: 'MIT Licensed',
      copyright: 'Copyright © 2023 ZAP.CN',
    },

    search: {
      provider: 'local',
    },

    editLink: {
      pattern: '',
      text: '',
    },

    lastUpdated: {
      text: '上次更新',
    },

    outline: {
      level: [2, 3],
      label: '页面导航',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
  },

  markdown: {
    lineNumbers: true,
  },
})
