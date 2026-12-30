# ZAP CMS 文档

欢迎使用 ZAP CMS 文档。ZAP CMS 是一个快速、现代化的 PHP 企业建站系统，基于自研轻量级框架开发。

## 文档结构

### 指南
面向开发者的完整开发指南，涵盖系统架构、路由、控制器、视图、数据库、主题开发等。

- [快速上手](./getting-started.md)
- [系统架构](./architecture.md)
- [目录结构](./directory-structure.md)
- [路由系统](./routing.md)
- [视图系统](./views.md)
- [主题系统](./theme-system.md)
- [Hooks 钩子](./hooks.md)
- [PageState 页面状态](./page-state.md)
- [模板标签](./template-tags.md)
- [存储层（OSS/COS/R2）](./storage.md)

### API 参考
面向开发者的 API 参考文档，包含核心类和方法的详细说明。

- [ZQuery 查询构建器](../api/zquery.md)
- [PageState 页面状态](../api/page-state.md)

## 系统要求

- 当前版本：ZAP CMS 3.0.1（清除全部 2.x 历史迁移，仅保留 `2026_12_30_000001_zap30_baseline` 基线迁移；`CreateTables.php` / `CreateBaseData.php` 定义全新安装结构）
- PHP >= 8.2（需 `pdo`、`json`、`gd` 扩展）
- MySQL >= 5.7 / MariaDB >= 10.3，或 SQLite
- Composer（含 `twig/twig`）
- Apache / Nginx

## 相关链接

- 官方网站: [https://zap.cn](https://zap.cn)
