# 主题系统

## 概述

ZAP CMS 支持自定义主题，主题位于 `themes/` 目录下。每个主题是一个独立的文件夹，包含模板文件、静态资源和配置文件。

## 主题结构

```
themes/
└── my-theme/                  # 主题目录
    ├── theme.json             # 主题配置（必需）
    ├── assets/                # 静态资源
    │   ├── css/
    │   │   └── style.css
    │   ├── js/
    │   │   └── app.js
    │   └── images/
    │       └── logo.png
    ├── layouts/               # 布局文件
    │   └── main.php
    ├── partials/              # 部分视图
    │   ├── _header.php
    │   ├── _footer.php
    │   └── _sidebar.php
    ├── article.php            # 文章详情
    ├── article_list.php       # 文章列表（可选）
    ├── product.php            # 产品详情
    ├── page.php               # 单页面
    ├── catalog.php            # 栏目列表
    ├── search.php             # 搜索
    └── node.php               # 通用节点
```

## 主题配置

`theme.json` 文件定义主题基本信息：

```json
{
    "name": "My Theme",
    "version": "1.0.0",
    "description": "自定义主题描述",
    "author": "Your Name",
    "url": "https://example.com"
}
```

## 创建主题

### 1. 复制默认主题

最快的方式是复制 `themes/basic/` 目录并重命名：

```bash
cp -r themes/basic themes/my-theme
```

### 2. 修改布局文件

编辑 `themes/my-theme/layouts/main.php`，添加你的 HTML 结构和 CSS 引用：

```php
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <title><?= pageState()->title ?? 'My Site' ?></title>
    <meta name="description" content="<?= pageState()->description ?? '' ?>">
    <link rel="stylesheet" href="<?= theme_url('assets/css/style.css') ?>">
</head>
<body>
    <?php $this->insert('partials/_header'); ?>
    
    <main>
        <?= $this->section('content') ?>
    </main>
    
    <?php $this->insert('partials/_footer'); ?>
    <script src="<?= theme_url('assets/js/app.js') ?>"></script>
</body>
</html>
```

### 3. 自定义模板

创建或修改页面模板，使用 ZQuery 和 PageState 获取数据：

```php
<?php $this->layout('layouts/main'); ?>

<?php $this->start('content'); ?>

<!-- 文章详情 -->
<?php if (pageState()->nodeType === 'article'): ?>
    <article class="post">
        <h1><?= pageState()->node['title'] ?></h1>
        <div class="post-meta">
            <span>发布时间: <?= date('Y-m-d', strtotime(pageState()->node['pub_time'])) ?></span>
            <span>点击: <?= pageState()->node['hits'] ?></span>
        </div>
        <div class="post-content">
            <?= pageState()->node['content'] ?>
        </div>
    </article>
<?php endif; ?>

<?php $this->stop(); ?>
```

## 模板标签参考

详见 [模板标签](./template-tags.md) 页面。

## 静态资源

在视图中引用主题资源使用辅助函数：

```php
<!-- CSS -->
<link rel="stylesheet" href="<?= theme_url('assets/css/style.css') ?>">

<!-- JS -->
<script src="<?= theme_url('assets/js/app.js') ?>"></script>

<!-- 图片 -->
<img src="<?= theme_url('assets/images/logo.png') ?>" alt="Logo">
```

## 视图辅助函数

| 函数 | 说明 |
|------|------|
| `theme_url($path)` | 获取主题资源 URL |
| `theme_file_is_exists($name)` | 检查主题文件是否存在 |
| `view($name, $data)` | 渲染视图 |
