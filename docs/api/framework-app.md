# Application API 参考

`zap\Application` 是框架的核心类，负责应用生命周期管理。

## 类签名

```php
namespace zap;

class Application
```

## 启动流程

```
index.php
  → require autoload.php
  → new Startup()
  → Startup::handle()
    → Application::boot()
    → Router::dispatch()
    → Controller::method()
```

## Startup

`app\Startup` 是应用的启动引导类。

### `handle(): void`

处理 HTTP 请求的主入口方法。

**执行流程：**

1. 初始化配置
2. 解析 URL 路由
3. 匹配节点/栏目
4. 设置 PageState
5. 分发到控制器
6. 渲染响应

## 应用配置

### 访问配置

```php
// 获取配置值
$config = config('app');
$debug  = config('app.debug');
$dbHost = config('database.connections.mysql.host');
```

### 配置结构

```php
// app/config/app.php
return [
    'name'     => 'ZAP CMS',
    'url'      => 'http://localhost',
    'timezone' => 'Asia/Shanghai',
    'locale'   => 'zh-CN',
    'debug'    => false,
];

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
