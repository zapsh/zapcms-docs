# 目录结构

## 完整目录结构

```text
zapcms/
├── index.php                    # 应用入口（前台唯一入口）
├── console                      # CLI 入口：php console <command>
├── .htaccess                    # Apache URL 重写规则
├── composer.json                # Composer 依赖（框架以 path repository 引入）
├── composer.lock
├── package.json                 # 后台前端构建依赖
├── vite.config.js
├── Dockerfile                   # Docker 部署文件
├── phpstan.neon                 # 静态分析配置
├── phpstan-baseline.neon
├── README.md / CHANGELOG.md / LICENSE
│
├── app/                         # 应用代码（PSR-4: app\ → app/）
│   ├── bootstrap.php            # 启动引导：常量、环境、错误处理
│   ├── Startup.php              # 路由注册与请求分发
│   ├── BaseController.php       # 前台控制器基类
│   ├── PageState.php            # 页面状态（主题开发常用）
│   ├── ZQuery.php               # 节点查询构建器
│   ├── controllers/             # 前台控制器
│   │   ├── IndexController.php
│   │   ├── NodeController.php       # 详情页
│   │   ├── CatalogController.php    # 栏目列表页
│   │   ├── SearchController.php
│   │   ├── SitemapController.php
│   │   ├── ZqueryController.php     # /api/zquery
│   │   └── api/                     # REST API（如 NodeApiController）
│   │
│   └── zapcms/                  # CMS 核心（PSR-4: zapcms\ → app/zapcms/）
│       ├── functions.php        # 全局辅助函数（composer files 自动加载）
│       ├── Bootstrap.php
│       ├── Hook.php             # 钩子机制
│       ├── auth/                # 登录、RBAC 权限
│       ├── commands/            # CLI 命令（install、CreateSchema、UpdateBaseData 等）
│       ├── controllers/         # 后台控制器（node、link、menu、upload…）
│       ├── database/            # 数据库引导
│       ├── extensions/          # 扩展
│       ├── helpers/             # 辅助类（ThumbHelper、UrlHelper 等）
│       ├── languages/           # 语言包
│       ├── migrations/          # 数据库迁移（3.0 基线迁移）
│       ├── database/            # 迁移基类 Migration / 执行器 Migrator
│       ├── models/              # 模型（Node、MenuItem…）
│       ├── node/                # 节点类型实现（article/product/page/faq…）
│       ├── services/            # 服务层（storage、queue、tag、catalog…）
│       ├── support/             # CreateTables / CreateBaseData 等
│       ├── traits/
│       ├── views/               # 后台视图模板
│       └── widgets/
│
├── config/                      # 配置目录（config_path()）
│   ├── config.php               # 应用配置（app_key、时区等）
│   ├── database.php             # 数据库连接
│   ├── route.php                # 路由规则
│   ├── storage.php              # 本地 / OSS / COS / R2 存储
│   ├── log.php
│   ├── module.php
│   ├── twig.php
│   ├── ai.php
│   └── *.sample.php             # 示例配置
│
├── install/                     # 安装向导
│   ├── index.php
│   ├── check.php / database.php / done.php
│   ├── layout.php
│   └── views/
│
├── mods/                        # 插件目录（mods\ 命名空间）
│   ├── .plugin-template/        # 插件模板
│   └── .example-takeover/       # Takeover（接管路由）示例
│
├── resources/                   # 后台前端源码
│   ├── admin/
│   ├── js/
│   ├── scss/
│   └── vendor/
│
├── assets/                      # 后台公共静态资源（构建产物/第三方库）
│   ├── admin/
│   ├── jquery/  jqueryvalidation/
│   ├── fontawesome/  datetimepicker/
│   ├── images/  plugins/
│   └── art-template.min.js  sweetalert2.all.min.js
│
├── themes/                      # 主题目录
│   ├── basic/                   # 默认 PHP 主题
│   │   ├── theme.json  defaults.php  screenshot.png
│   │   ├── functions.php        # 前台主题函数与 Hook 注册
│   │   ├── admin/               # settings.php（主题设置页）/ functions.php（后台助手）
│   │   ├── layout/default.php   # 主布局
│   │   ├── partials/            # _navbar / _footer / _sidebar / _pagination 等
│   │   ├── index.php            # 首页
│   │   ├── article.php  article_list.php
│   │   ├── product.php  product_list.php
│   │   ├── page.php  catalog.php  search.php  node.php  404.php
│   │   ├── image.php  video.php  download.php  download_list.php  faq.php ...
│   │   └── css/ js/ img/ fonts/
│   │
│   └── zap2026/                 # Twig 主题
│       ├── theme.json  defaults.php  screenshot.png
│       ├── functions.php  admin/     # 前台数据过滤器 / 后台四标签设置页
│       ├── layout/default.twig
│       ├── partials/            # _navbar / _footer / _sidebar / _item_card / _page_detail 等
│       ├── index.twig  catalog.twig  article.twig  article_list.twig
│       ├── product.twig  product_list.twig  download.twig  download_list.twig
│       ├── faq.twig  faq-page.twig  page.twig  node.twig  search.twig  404.twig
│       └── css/ js/ img/ fonts/  # css/zap2026.css 为内页统一视觉样式
│
├── storage/                     # 上传文件（storage_key()/storage_url()）
│   ├── images/
│   └── thumbs/                  # 本地缩略图缓存
│
├── var/                         # 运行时目录（可写）
│   ├── cache/                   # 缓存
│   ├── data/                    # SQLite 数据库（var/data/zapcms.db）
│   ├── logs/                    # 日志
│   ├── tmp/                     # 临时文件
│   ├── backup/ backups/         # 备份
│   └── install.lock             # 安装锁
│
├── vendor/                      # Composer 依赖
│   └── zapsh/zap-php-framework/ # ZAP PHP 框架核心（path repository）
│       └── src/
│           ├── db/              # 数据库与查询构建器
│           ├── http/            # Router / Request / Response / Controller
│           ├── view/            # 视图引擎
│           ├── cache/           # 缓存
│           ├── console/         # CLI 内核
│           ├── validator/       # 验证器
│           ├── facades/         # 门面（DB、Cache…）
│           ├── helpers/         # 辅助工具
│           └── ...              # crypto / debug / exception / image / log / util 等
│
└── node_modules/                # 前端依赖（仅本地开发）
```

## 关键文件说明

### `index.php`

前台统一入口，所有 HTTP 请求经 `.htaccess`（或 Nginx `try_files`）重写到该文件，由它加载 `app/bootstrap.php` 并把请求交给 `app\Startup`。

### `console`

CLI 入口，例如：

```bash
php console list                 # 列出可用命令
php console zapcms:Install       # 安装
php console zapcms:UpdateBaseData -e
```

### `app/bootstrap.php`

应用引导：定义 `APP_ROOT`、`IS_AJAX`、`ZAP_CMS_VERSION` 等运行时常量，注册自动加载与错误处理，初始化配置。

### `app/Startup.php`

注册路由并分发请求（前台控制器命名空间 `\app\controllers`），处理 404 / 视图不存在等异常。

### `app/PageState.php`

页面状态管理类，主题开发中最常用：

- 当前页面节点 (`$node`, `$nodeId`)
- 面包屑路径 (`$catalogPaths`)
- 侧边栏栏目 (`$subCatalogList`)
- 当前栏目 (`$catalog`)
- SEO 数据 (`$title`, `$keywords`, `$description`)

### `app/ZQuery.php`

节点查询构建器，推荐的数据查询方式，支持：

- 内容类型 (`node_type`)
- 栏目筛选 (`catalog_id` / `catalog_id__in`)
- 元数据查询 (`meta_query`)
- 搜索 (`s`)
- 排序 (`orderby`)
- 分页 (`nodes_per_page`, `paged`)

### `app/zapcms/`

CMS 核心代码，后台控制器、服务层、节点类型、建表与基础数据支撑类及视图都在这里；后台入口与权限相关逻辑见 `auth/`、`controllers/`。

### `config/`

站点配置目录，修改数据库、存储、日志等都在这里；`*.sample.php` 为示例，实际使用去掉 `.sample` 的文件。

### `themes/`

主题目录，`basic` 为默认 PHP 主题，`zap2026` 为 Twig 主题。`theme.json` 与 `defaults.php` 定义主题元信息、默认选项与小工具区域，`functions.php` / `admin/settings.php` 分别提供前台数据钩子与后台主题设置页，详见 [主题系统](./theme-system.md)。

### `vendor/zapsh/zap-php-framework/`

框架核心（通过 composer path repository 指向同级 `../zap-php-framework` 目录），提供查询构建器、路由、请求响应、视图、缓存、验证器等基础能力。
