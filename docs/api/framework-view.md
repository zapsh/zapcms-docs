# View 视图引擎 API 参考

`zap\view\View` 是原生 PHP 模板引擎。

## 类签名

```php
namespace zap\view;

class View
```

## 静态方法

### `View::make(string $template, array $data = []): View`

创建视图实例。

```php
$view = View::make('article', ['title' => 'Hello']);
$view->display();
```

### `View::exists(string $template): bool`

检查视图文件是否存在。

```php
if (View::exists('custom-template')) {
    view('custom-template');
}
```

## 实例方法

### `layout(string $layout): void`

在视图内部声明使用的布局文件。

```php
<?php $this->layout('layouts/main'); ?>
```

### `start(string $name): void`

开始一个内容区块。

```php
<?php $this->start('content'); ?>
<!-- 内容 -->
<?php $this->stop(); ?>
```

### `stop(): void`

结束内容区块。

### `section(string $name): string`

在布局中输出内容区块。

```php
<?= $this->section('content') ?>
```

### `insert(string $partial, array $data = []): void`

插入部分视图。

```php
<?php $this->insert('partials/_header'); ?>
<?php $this->insert('partials/_sidebar', ['menu' => $items]); ?>
```

### `display(): void`

渲染并输出视图。

### `render(): string`

渲染并返回 HTML 字符串。

## 全局辅助函数

### `view(string $name, array $data = []): void`

渲染并输出视图。

```php
view('article', [
    'title' => '文章标题',
    'nodes' => $query->nodes,
]);
```

### `theme_file_is_exists(string $name): bool`

检查主题文件是否存在。

```php
if (theme_file_is_exists('product_list')) {
    view('product_list');
} else {
    view('product');
}
```

## 视图文件结构

```
themes/{theme}/
├── layouts/
│   └── main.php          # 布局：<!DOCTYPE html>...
├── partials/
│   ├── _header.php       # 头部
│   └── _footer.php       # 底部
├── article.php           # 模板：$this->layout('layouts/main');
└── ...
```

## 布局示例

### 布局文件 (`layouts/main.php`)

```php
<!DOCTYPE html>
<html>
<head>
    <title><?= pageState()->title ?? 'Site' ?></title>
</head>
<body>
    <?php $this->insert('partials/_header'); ?>
    <main>
        <?= $this->section('content') ?>
    </main>
    <?php $this->insert('partials/_footer'); ?>
</body>
</html>
```

### 视图文件

```php
<?php $this->layout('layouts/main'); ?>

<?php $this->start('content'); ?>
<h1><?= $title ?></h1>
<p><?= $content ?></p>
<?php $this->stop(); ?>
```
