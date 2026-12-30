# 插件（模块）开发

ZAP CMS 的扩展以「模块（mod）」形式放在 `mods/` 目录下，对应 `mods\` 命名空间。后台「插件」与「模块管理」共用同一套加载机制。

## 插件结构

```text
mods/
└── my-plugin/
    ├── plugin.json          # 插件元信息、引导脚本、路由与后台菜单（也可用 mod.json）
    ├── boot.php             # 通用引导脚本（前后台均加载）
    ├── boot_admin.php       # 可选：仅后台加载
    ├── boot_frontend.php    # 可选：仅前台加载
    ├── install.php          # 可选：安装脚本
    ├── uninstall.php        # 可选：卸载脚本
    ├── update.php           # 可选：更新脚本
    ├── views/               # 可选：插件视图目录
    └── assets/              # 可选：静态资源（通过 mod_url() 引用）
```

项目内置 `mods/.plugin-template/`（完整模板）与 `mods/.example-takeover/`（页面接管示例，以 `.` 前缀隐藏于后台列表）。

## 插件配置 `plugin.json`

```json
{
    "name": "my-plugin",
    "title": "我的插件",
    "version": "1.0.0",
    "description": "插件描述",
    "author": "Your Name",
    "boot": "boot.php",
    "route": {
        "prefix": "my-plugin",
        "aliases": ["my-alias"]
    },
    "admin": {
        "pages": [
            { "key": "settings", "title": "基础设置", "icon": "fa-solid fa-gear", "view": "my_plugin/settings" }
        ]
    },
    "admin_menu": [
        { "title": "我的插件", "icon": "fa fa-puzzle-piece", "children": [ { "title": "设置", "url": "settings" } ] }
    ]
}
```

| 字段 | 说明 |
| --- | --- |
| `name` / `title` / `version` / `description` | 插件标识与基本信息 |
| `boot` | 前后台均加载的引导脚本 |
| `boot_admin` / `boot_frontend` | 仅后台 / 仅前台加载的引导脚本（优先级高于 `boot`） |
| `autoload` | 旧式后台引导脚本（兼容保留） |
| `route` | 模块 URL 前缀与别名，由 `zapcms:SyncModuleRoutes` 生成 `config/module.php` |
| `admin.pages` / `admin_menu` | 后台管理页面与菜单项 |

## 引导脚本与 Hook 注册

`PluginLoader` 在系统初始化阶段按上下文包含对应引导脚本，随后触发 `Hook::fire('plugin.boot', $name, $info)`；全部插件引导完成后触发 `Hook::fire('boot')`。因此引导脚本中注册的钩子对全站请求生效，**无需等待 `/mod/...` 路由被访问**。

```php
<?php
use zap\view\View;
use zapcms\Hook;

defined('IN_ZAPCMS') or define('IN_ZAPCMS', true);

// 将插件视图目录加入模板搜索路径
View::paths(APP_ROOT . '/mods/my-plugin/views');

// 1) CMS 统一事件总线：接管「产品详情页」渲染
Hook::filter('node_render_product', function ($_, $node, $mime, $ctrl) {
    return view('my_plugin.product', ['node' => $node, 'mime' => $mime]);
});

// 2) 框架全局过滤器：扩展内容列表查询条件
add_filter('node_get_all_conditions', function ($conditions) {
    return $conditions;
});
```

可用接管标签包括 `node_render`、`node_render_{mime}`、`catalog_render_{mime}`、`page_render`、`home_render`、`search_render`、`not_found_render`，返回 `View` 实例、非空 HTML 字符串或 `Response` 即视为接管。完整标签与两套 Hook 机制的区别见 [Hooks 钩子](./hooks.md)。

## 启停与路由同步

- 插件的安装、启用、停用与卸载在后台「插件 / 模块管理」完成；安装/卸载时可分别提供 `install.php` / `uninstall.php`。
- 修改 `route` 声明后执行 `php console zapcms:SyncModuleRoutes` 重新生成 `config/module.php`。
- 插件静态资源使用 `mod_url('my-plugin', 'assets/app.js')` 引用。
