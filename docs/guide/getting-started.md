# 快速上手

## 安装

### 环境要求

- PHP >= 8.2（需 `pdo`、`json`、`gd` 扩展）
- MySQL >= 5.7 / MariaDB >= 10.3，或 SQLite
- Composer
- Apache（推荐）或 Nginx

### 安装步骤

#### 1. 克隆项目

```bash
git clone <repository-url> zapcms
cd zapcms
```

#### 2. 安装依赖

```bash
composer install
```

#### 3. 配置数据库

编辑配置文件，设置数据库连接信息：

```php
// app/config/database.php
return [
    'default' => 'mysql',
    'connections' => [
        'mysql' => [
            'driver'    => 'mysql',
            'host'      => '127.0.0.1',
            'port'      => '3306',
            'database'  => 'zapcms',
            'username'  => 'root',
            'password'  => '',
            'charset'   => 'utf8mb4',
            'collation' => 'utf8mb4_unicode_ci',
        ],
    ],
];
```

#### 4. 配置站点

设置站点基础 URL 和密钥：

```php
// app/config/app.php
return [
    'name'        => 'ZAP CMS',
    'url'         => 'http://localhost',
    'timezone'    => 'Asia/Shanghai',
    'locale'      => 'zh-CN',
    'debug'       => true,
];
```

#### 5. 配置 Web 服务器

**Apache**

项目包含 `apache.htaccess` 文件，Apache 会自动处理 URL 重写。

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php/$1 [L]
</IfModule>
```

**Nginx**

```nginx
location / {
    try_files $uri $uri/ /index.php?$query_string;
}
```

#### 6. 访问站点

在浏览器中打开 `http://localhost`，即可访问站点。

## 目录结构速览

```
zapcms/
├── app/                  # 应用目录
│   ├── config/           # 配置文件
│   ├── controllers/      # 控制器
│   ├── models/           # 模型
│   ├── Startup.php       # 应用启动
│   └── ZQuery.php        # 查询构建器
├── assets/               # 前端静态资源
├── themes/               # 主题目录
│   └── basic/            # 默认主题
├── vendor/               # Composer 依赖
├── index.php             # 入口文件
└── apache.htaccess       # Apache 重写规则
```

## 创建第一个页面

在控制器中创建 `PageController.php`：

```php
<?php
namespace app\controllers;

use zap\http\Controller;

class PageController extends Controller
{
    public function about()
    {
        view('about', [
            'title'   => '关于我们',
            'content' => '欢迎了解 ZAP CMS'
        ]);
    }
}
```

创建对应的视图文件 `themes/basic/about.php`：

```php
<?php
defined('IN_ZAPCMS') or die('No permission to access');
$this->extend('layout/default');
$this->beginBlock('content');
?>
<h1><?= e($title) ?></h1>
<p><?= $content ?></p>
<?php $this->endBlock(); ?>
```

访问 `/page/about` 即可看到页面。
