# Hooks 钩子系统

ZAP CMS 提供钩子（Hook）机制，允许在特定执行点插入自定义逻辑。

## Action 钩子

Action 钩子允许在特定位置执行自定义代码：

```php
// 注册 Action
add_action('hook_name', 'callback_function');
add_action('hook_name', [$object, 'method']);
add_action('hook_name', function() {
    // 匿名函数
});

// 触发 Action
do_action('hook_name');
do_action('hook_name', $arg1, $arg2);
```

## Filter 钩子

Filter 钩子允许修改数据：

```php
// 注册 Filter
add_filter('filter_name', 'callback_function');
add_filter('filter_name', function($value) {
    return $value . ' modified';
});

// 应用 Filter
$result = apply_filters('filter_name', $original_value);
```

## 常见钩子

| 钩子名 | 类型 | 说明 |
|--------|------|------|
| `before_render` | Action | 渲染视图之前 |
| `after_render` | Action | 渲染视图之后 |
| `before_query` | Action | 数据库查询之前 |
| `after_query` | Action | 数据库查询之后 |
| `body_class` | Filter | 修改 body CSS 类 |
| `the_content` | Filter | 修改内容输出 |
| `the_title` | Filter | 修改标题输出 |
| `the_excerpt` | Filter | 修改摘要输出 |
