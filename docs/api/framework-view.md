# View 视图引擎 API 参考

`zap\view\View` 是框架视图引擎，支持原生 PHP 模板与 Twig 模板（按扩展名 `.php` / `.twig` / `.html` 自动选择渲染器）。

## 类签名

```php
namespace zap\view;

class View
```

## 静态方法

| 方法 | 说明 |
| --- | --- |
| `View::make(?string $name = null, array $data = []): View` | 创建视图实例 |
| `View::render(string $template, array $data = [], bool $output = false): ?string` | 静态渲染（`$output=true` 返回字符串） |
| `View::exists(string $template): bool` | 判断模板是否存在 |
| `View::first(string ...$names): string` | 返回第一个存在的模板名，否则抛 `ViewNotFoundException` |
| `View::paths(?string $path = null): array` | 注册/读取模板搜索路径 |
| `View::addPath(?string $path = null, bool $append = false): void` | 添加模板搜索路径 |
| `View::clearPaths(): void` | 清空模板搜索路径 |
| `View::share(string $name, mixed $value): void` | 共享全局视图数据 |
| `View::set(string $name, mixed $value): void` | 设置全局视图数据 |
| `View::renderString(string $templateString, array $data = []): string` | 渲染模板字符串 |
| `View::resolveTemplate(string $template, ?array $extensions = null): ?string` | 解析模板文件路径 |

## 实例方法

| 方法 | 说明 |
| --- | --- |
| `__construct(?string $name = null, array $data = [])` | 构造并预处理模板 |
| `with(string $key, mixed $value): self` / `withData(array $data): self` | 追加模板变量 |
| `withLayout($layout): self` / `setLayout(string $layout): void` / `layout(string $layout): void` | 设置布局模板 |
| `extend(string $layout): void` | 在 PHP 模板中声明继承布局 |
| `beginBlock(string $name): void` / `endBlock(): void` | 定义内容区块 |
| `block(string $name): string` / `section(string $name): string` | 获取/输出区块内容 |
| `partial(string $name, array $data = []): string` | 渲染部分视图并返回 HTML |
| `include(string $name, string $blockName = '_include'): void` | 包含模板并写入指定区块 |
| `display(bool $output = false): ?string` / `show(): void` / `fetch(): string` | 渲染输出或返回 HTML |
| `getViewFile(): string` / `getEngine(): ?ViewRenderer` | 获取解析后的模板文件与渲染引擎 |

## 全局辅助函数

```php
view(string $template, array $data = [], bool $return = false): ?string
```

渲染并输出模板，`$return=true` 时返回渲染结果。前台主题模板优先于后台视图目录。

```php
view('article', ['node' => $node]);
```

## PHP 模板示例

布局文件 `themes/basic/layout/default.php`：

```php
<!DOCTYPE html>
<html>
<head>
    <title><?= e($pageTitle ?? 'ZAP CMS') ?></title>
</head>
<body>
    <?php echo $this->partial('partials/_navbar'); ?>
    <main><?php echo $this->block('content'); ?></main>
    <?php echo $this->partial('partials/_footer'); ?>
</body>
</html>
```

子模板 `themes/basic/article.php`：

```php
<?php
defined('IN_ZAPCMS') or die('No permission to access');
$this->extend('layout/default');
$this->beginBlock('content');
?>
<h1><?= e($node['title']) ?></h1>
<div class="entry-content"><?= $node['content'] ?></div>
<?php $this->endBlock(); ?>
```

## Twig 模板

Twig 主题（如 `zap2026`）使用 `layout/default.twig` 与 `{% extends %}` / `{% block %}` / `{% include %}`，并通过 `PageTwigExtension` 暴露 `pageState`、`option()`、`theme_asset()`、`node_url()`、`breadcrumb()`、`nav_menu()`、`hook()`、`apply_filters()` 等函数，详见 [视图系统](../guide/views.md) 与 [主题系统](../guide/theme-system.md)。
