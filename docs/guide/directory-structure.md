# 目录结构

## 完整目录结构

```
zapcms/
├── index.php                    # 应用入口文件
├── apache.htaccess              # Apache URL 重写规则
├── composer.json                # Composer 依赖配置
├── Dockerfile                   # Docker 部署文件
├── README.md                    # 项目说明
├── CHANGELOG.md                 # 更新日志
├── LICENSE                      # 许可证
│
├── app/                         # 应用目录
│   ├── Startup.php              # 应用启动引导
│   ├── PageState.php            # 页面状态管理
│   ├── ZQuery.php               # 节点查询构建器
│   │
│   ├── config/                  # 配置文件
│   │   ├── app.php              # 应用配置
│   │   └── database.php         # 数据库配置
│   │
│   ├── controllers/             # 控制器
│   │   ├── NodeController.php   # 节点控制器（文章/产品/页面）
│   │   ├── CatalogController.php# 栏目控制器
│   │   ├── SearchController.php # 搜索控制器
│   │   └── ZqueryController.php # REST API 控制器
│   │
│   ├── models/                  # 数据模型（可选）
│   │
│   └── helpers/                 # 辅助函数
│
├── assets/                      # 前端静态资源
│   ├── css/                     # 样式文件
│   ├── js/                      # JavaScript 文件
│   └── svg/                     # SVG 图标
│
├── themes/                      # 主题目录
│   └── basic/                   # 默认主题
│       ├── theme.json           # 主题配置
│       ├── assets/              # 主题静态资源
│       ├── layouts/             # 布局文件
│       │   └── main.php         # 主布局
│       ├── partials/            # 部分视图
│       │   ├── _header.php      # 头部
│       │   └── _footer.php      # 底部
│       ├── article.php          # 文章详情页
│       ├── product.php          # 产品详情页
│       ├── page.php             # 单页面
│       ├── catalog.php          # 栏目列表页
│       ├── search.php           # 搜索结果页
│       └── node.php             # 通用节点页
│
└── vendor/                      # Composer 第三方包
    └── zapj/
        └── zap-php-framework/   # ZAP PHP 框架核心
            └── src/
                ├── db/          # 数据库层
                │   ├── Query.php        # 查询构建器
                │   ├── Model.php        # 基础模型
                │   └── ...
                ├── http/        # HTTP 层
                │   ├── Router.php       # 路由器
                │   ├── Request.php      # 请求对象
                │   ├── Response.php     # 响应对象
                │   └── Controller.php   # 基础控制器
                ├── view/        # 视图引擎
                │   └── View.php
                ├── cache/       # 缓存系统
                └── helpers/     # 辅助工具
```

## 关键文件说明

### `index.php`

应用入口文件，所有 HTTP 请求都通过此文件进入系统。

### `app/Startup.php`

应用启动引导类，负责：
- 自动加载配置
- 解析 URL 路由
- 处理请求分发
- 错误与异常处理

### `app/PageState.php`

页面状态管理类，是主题开发中最常用的类之一。它提供了：

- 当前页面节点信息 (`$node`, `$nodeId`)
- 面包屑导航路径 (`$catalogPaths`)
- 侧边栏菜单 (`$subCatalogList`)
- 当前栏目信息 (`$catalog`)
- SEO 相关数据 (`$title`, `$keywords`, `$description`)

### `app/ZQuery.php`

节点查询构建器，是进行数据库查询的推荐方式。支持：

- 按内容类型筛选 (`node_type`)
- 按栏目筛选 (`catalog_id`)
- 元数据查询 (`meta_query`)
- 搜索 (`s`)
- 排序 (`orderby`)
- 分页 (`posts_per_page`, `paged`)

### `vendor/zapj/zap-php-framework/`

ZAP PHP 框架核心，提供：
- 数据库查询构建器 (`db/Query.php`)
- 路由器 (`http/Router.php`)
- 请求/响应处理
- 视图模板引擎
- 缓存系统
