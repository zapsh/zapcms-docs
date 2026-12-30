# Hooks 钩子系统

ZAP CMS 中存在**两套并存**的钩子机制，分别服务于不同层次的代码。编写插件或主题时，请按触发方选用对应的注册方式：

| 机制 | 注册 / 触发 API | 主要使用场景 |
| --- | --- | --- |
| 框架全局钩子（`zap\component\Hooks`） | `add_filter()` / `add_action()` / `apply_filters()` / `do_action()` | 内容模型查询与表单、PHP 主题的商城扩展点 |
| CMS 统一事件总线（`zapcms\Hook`） | `Hook::on()` / `Hook::fire()` / `Hook::filter()` / `Hook::applyFilters()` | 插件引导、页面接管、后台布局、小工具、存储、仪表盘、Twig 主题扩展点 |

## 一、框架全局钩子

全局函数定义在 `vendor/zapsh/zap-php-framework/src/functions.php`，由 `zap\component\Hooks` 单例实现，按优先级（数字越小越先执行，`add_filter` 返回实例支持链式调用）：

```php
// 注册过滤器（第一个参数始终为被过滤的值）
add_filter('node_total_conditions', function ($conditions) {
    return $conditions; // 可追加查询条件
}, 20);

// 注册事件
add_action('my_action', function ($arg1, $arg2) {
    // 执行副作用
});

// 触发
$value = apply_filters('node_total_conditions', $conditions, $extraArg);
do_action('my_action', $arg1, $arg2);

// 移除
remove_filter('node_total_conditions', $callback, 20);
remove_action('my_action', $callback);
```

已使用的全局钩子标签：

| 标签 | 类型 | 参数与说明 |
| --- | --- | --- |
| `node_total_conditions` | Filter | `($conditions)` 内容总数统计条件 |
| `node_get_all_conditions` | Filter | `($conditions)` 内容列表查询条件 |
| `node_add` | Filter | `($node)` 新增节点数据入库前 |
| `node_show_html` | Filter | `($html, $node)` 后台内容详情页正文 HTML |
| `node_list_html` | Filter | `($html, $node)` 后台内容列表行 HTML |
| `product_form_tabs` | Filter | `($tabsHtml, $node, $controller)` 产品编辑页追加标签页头 |
| `product_form_tab_panes` | Filter | `($panesHtml, $node, $controller)` 产品编辑页追加标签页内容 |

## 二、CMS 统一事件总线 `zapcms\Hook`

`zapcms\Hook` 是前台、后台与 CLI 共用的事件/过滤器总线：

```php
use zapcms\Hook;

// 事件：按优先级执行，fire() 会拼接并返回各回调的字符串返回值（兼容视图注入）
Hook::on('admin_head', function () {
    echo '<meta name="my-plugin" content="1">';
}, 10);
Hook::fire('admin_head');

// 过滤器：依次传递 $value，返回最终结果
Hook::filter('storage.url', function ($url, $key, $mode) {
    return $url;
}, 10);
$url = Hook::applyFilters('storage.url', $url, $key, $mode);

// 辅助方法
Hook::has('boot');     // 是否已注册回调
Hook::clear('boot');   // 移除指定标签的全部回调（不传参清空所有，主要用于测试）
```

在 Twig 模板中，`PageTwigExtension` 暴露了同名入口（均标记 `is_safe=html`）：

```twig
{{ hook('mall_product_list', currentCatalog) }}
{{ hook('mall_product_sku', node) }}
{% set priceHtml = apply_filters('mall_product_price', defaultPriceHtml, node) %}
```

> 注意：Twig 中的 `apply_filters()` 转发到 `zapcms\Hook::applyFilters()`，而 PHP 全局 `apply_filters()` 走 `zap\component\Hooks`。两者注册表相互独立，不可混用注册与触发方式。

### 生命周期与后台标签

| 标签 | 类型 | 参数与说明 |
| --- | --- | --- |
| `plugin.boot` | Action | `($name, $info)` 每个插件引导完成后触发 |
| `boot` | Action | 所有插件引导完成后触发一次 |
| `admin_head` | Action | 后台 `<head>` 注入 |
| `admin_foot` | Action | 后台页面底部注入 |
| `admin_content_before` / `admin_content_after` | Action | 后台主内容区前/后 |
| `admin_content_header_after` | Action | 后台页头之后 |
| `admin_menu_before` / `admin_menu_after` / `admin_menu_footer` | Action | 后台侧栏菜单相关位置 |
| `admin_menu_class` | Filter | `($class)` 后台菜单容器样式类 |
| `admin_user_dropdown` | Action | 后台右上角用户菜单扩展 |
| `admin_node_list_head` / `admin_node_list_row` | Action | 后台内容列表表头/行扩展 |
| `dashboard.before` / `dashboard.after` | Action | 控制台仪表盘前后 |
| `dashboard.layout.saved` | Action | 仪表盘布局保存后 |

### 页面渲染接管（`RenderTakeover`）

通过 `Hook::filter` 注册以下标签并返回 `zap\view\View` 实例、非空 HTML 字符串或 `Response`，即可接管整页渲染（命中即停止后续解析）：

| 标签 | 触发页面 | 回调参数 |
| --- | --- | --- |
| `node_render` | 所有内容详情（最高优先级） | `($_, $node, $mime, $controller)` |
| `node_render_{mime}` / `node_{mime}_render` | 指定模型详情，如 `node_render_product` | `($_, $node, $mime, $controller)` |
| `catalog_render_{mime}` | 指定模型栏目列表，如 `catalog_render_article` | `($_, $catalog, $mime, $controller)` |
| `page_render` | 页面型栏目 | `($_, $catalog, $mime, $controller)` |
| `home_render` | 站点首页 | `($_, $controller)` |
| `search_render` / `search_render_{type}` | 搜索结果 | `($_, $keyword, $searchType, $controller)` |
| `not_found_render` | 404 页面 | `($_, $uri, $controller)` |

### 业务领域过滤器

| 标签 | 参数与说明 |
| --- | --- |
| `mall_product_price` | `($priceHtml, $node)` 产品详情价格 HTML（`basic` / `zap2026` 模板触发） |
| `mall_product_sku` | `($_, $node)` Twig `hook()` 注入产品 SKU 区域 |
| `mall_product_list` | `($_, $catalog)` Twig `hook()` 注入产品列表扩展区域 |
| `storage.driver` | `($instance, $name)` 自定义存储驱动实例 |
| `storage.url` | `($url, $key, $mode)` 附件 URL 生成结果 |
| `storage.after_put` / `storage.after_delete` | 文件上传/删除后事件 |
| `widgets.register` | `($classes)` 注册小工具类映射 |
| `widgets.areas` | `($areas)` 修改小工具区域列表 |
| `widgets.output_area` | `($html, $area)` 区域输出 HTML |
| `widget.output` | `($html, $key, $instance)` 单个小工具输出 HTML |
| `dashboard.widgets` | `($widgets, $adminId)` 可用仪表盘小工具 |
| `dashboard.widget.defaults` | `($defaults, $widgets)` 默认小工具布局 |
| `dashboard.layout` | `($layout, $adminId, $widgets)` 当前仪表盘布局 |
| `dashboard.widget.output` | `($html, $widget, $adminId)` 单个仪表盘小工具输出 |
| `ai.drivers` / `ai.providers` | AI 驱动与厂商配置 |

### 主题数据过滤器

主题可在自身 `functions.php` 中定义并注册过滤器，供模板按需取数（以 `zap2026` 为例）：

| 标签 | 参数与说明 |
| --- | --- |
| `zap2026_home_data` | `($value)` 首页服务/关于/精选产品/最新动态等模块数据 |
| `zap2026_sidebar_data` | `($value)` 侧栏栏目导航结构 |
| `zap2026_list_items` | `($nodes, $ctx)` 列表项增强（价格、文件大小、摘要、封面图、搜索高亮） |
| `zap2026_detail_data` | `($value, $node)` 详情页上下文（分类、上下篇、相关推荐、产品图集） |

通过 `Hook::filter` 追加自定义逻辑示例：

```php
// 在插件或主题 functions.php 中扩展 zap2026 列表项
\zapcms\Hook::filter('zap2026_list_items', function ($nodes, $ctx) {
    foreach ($nodes as &$node) {
        $node['custom_badge'] = 'NEW';
    }
    return $nodes;
}, 20);
```
