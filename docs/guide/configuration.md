# 配置

ZAP CMS 的配置文件统一放在项目根目录的 `config/` 下 ，一个文件对应一个配置命名空间。

## 读取配置

配置按「文件名」懒加载，使用点语法读取：

```php
config('config.theme');                    // config/config.php 的 theme
config('config.suffix');                   // URL 后缀，默认 .html
config('database.connections.default.host');
config('storage.oss.access_key_id');
config('log.default');
```

- `config('theme')` 读的是「顶层键 `theme`」，而文件内的键要带上文件名，如 `config('config.theme')`。
- 辅助函数：`config_set('key', $value)` 运行时写入、`config_all()` 取全部、`config_clear()` 清缓存（改完配置后重新加载）。

## 配置文件一览

| 文件 | 作用 |
| --- | --- |
| `config.php` | 主题、URL 后缀、i18n、`app_key` |
| `database.php` | 数据库连接（安装向导生成） |
| `route.php` | 路由注册入口 |
| `storage.php` | 对象存储密钥（OSS / COS / R2） |
| `log.php` | 日志驱动 |
| `twig.php` | Twig 模板引擎 |
| `ai.php` | AI 服务接入 |
| `module.php` | 模块 URL 前缀映射（自动生成） |
| `security.php` | CSRF、更新源白名单（由 `security.sample.php` 复制） |

> 带 `.sample.php` 的是示例文件，需要复制为去掉 `.sample` 的同名文件后再修改。其中 `config/config.php`、`config/security.php` 属于本地配置，已加入 `.gitignore`，仓库里只保留对应的 `.sample.php`。

## 运行参数在数据库（options 表）

维护模式、调试、日志、后台路径、站点名称、上传设置等**不再写配置文件**，而是保存在数据库 `options` 表，可在后台「系统设置」修改：

| 前缀 | 内容 | 后台位置 |
| --- | --- | --- |
| `server.*` | `debug`、`log`、`maintenance`、`admin_prefix` | 系统设置 → 系统 |
| `website.*` | 站点名称、主题、SEO 等 | 系统设置 → 站点设置 |
| `upload.*` | 存储模式、bucket、CDN 域名、前缀 | 系统设置 → 文件上传 |
| `secret.storage.*` | 加密后的云存储密钥（autoload=0） | 系统设置 → 文件上传 |
| `cache.*` | 缓存驱动、Redis 连接 | 系统设置 → 缓存 |

`app/bootstrap.php` 在启动时读取 `server.*` 并同步到运行时配置：

- `server.debug` → `config('config.debug')`（关闭时 `error_reporting(0)`）
- `server.log` → `config('config.log')`
- `server.admin_prefix` → 常量 `Z_ADMIN_PREFIX` 与 `config('admin.prefix')`
- `server.maintenance` → 前台返回 503 维护页（后台不受影响）

所以不要在 `config/config.php` 里重复写这些项，否则会与后台设置冲突。

## 应用配置 `config/config.php`

```php
return [
    'theme'               => 'basic',   // 默认主题目录名
    'suffix'              => '.html',   // 伪静态后缀
    'fallback_locale'     => 'zh-CN',
    'available_languages' => [],        // 开启的多语言，如 ['zh-CN', 'en']
    'app_key'             => '',        // 敏感项加密密钥
];
```

### app_key

`app_key` 用于加密存储云存储密钥、SMTP 密码、Redis 密码等敏感项（AES-256-GCM），**不写入数据库**。

- 安装向导会自动生成并回填；
- 可手动生成：`php -r "echo bin2hex(random_bytes(32));"`
- 也可用环境变量 `ZAP_APP_KEY` 覆盖；
- 留空时后台无法加密保存密钥。

## 数据库 `config/database.php`

```php
return [
    'default' => 'default',
    'connections' => [
        'default' => [
            'driver'   => 'mysql',
            'host'     => '127.0.0.1',
            'port'     => 3306,
            'dbname'   => 'zap_cms',
            'username' => 'root',
            'password' => '',
            'charset'  => 'utf8mb4',
            'collate'  => 'utf8mb4_unicode_ci',
            'prefix'   => 'zap_',
            'options'  => [],
        ],
        'sqlite' => [
            'driver' => 'sqlite',
            'prefix' => 'zap_',
            'dsn'    => sprintf('sqlite:%s', var_path('data/zapcms.db')),
        ],
    ],
];
```

- 该文件由安装向导（`php console zapcms:Install` 或 `/install/`）写入；
- `default` 指向 `connections` 中的连接名；
- `var/install.lock` 与 `config/database.php` 同时存在才视为已安装；
- MySQL 建库需提前完成，安装器只负责写配置和建表。

## 调试与维护

在后台「系统设置 → 系统」调整，保存后下次请求生效：

- **调试模式**：显示详细错误信息；
- **日志开关**：控制是否写 `var/logs/`；
- **维护模式**：前台返回 503 维护页，后台可继续访问；
- **后台路径**：默认 `/z-admin`，修改后旧地址立即失效。

敏感项（如 `ZAP_APP_KEY`、云存储密钥、AI Key）支持通过环境变量注入，生产环境请关闭调试。

## 存储 `config/storage.php`

只存放密钥，非敏感项在后台配置：

```php
return [
    'oss' => [
        'access_key_id'     => getenv('OSS_ACCESS_KEY_ID') ?: '',
        'access_key_secret' => getenv('OSS_ACCESS_KEY_SECRET') ?: '',
        'security_token'    => getenv('OSS_SECURITY_TOKEN') ?: '',
        'timeout'           => 60,
    ],
    'cos' => [
        'secret_id'  => getenv('COS_ID') ?: '',
        'secret_key' => getenv('COS_KEY') ?: '',
        'timeout'    => 60,
    ],
    'r2' => [
        'access_key_id'     => getenv('R2_ACCESS_KEY_ID') ?: '',
        'secret_access_key' => getenv('R2_SECRET_ACCESS_KEY') ?: '',
        'timeout'           => 60,
    ],
];
```

密钥优先级：后台保存（`secret.storage.*`，需 `app_key`）→ 本文件 / 环境变量。存储模式、bucket、CDN 域名、前缀等 `upload.*` 在后台配置，详见 [存储层（OSS/COS/R2）](./storage.md)。

## 日志 `config/log.php`

```php
return [
    'default' => 'app',
    'app' => [
        'handler' => '\Monolog\Handler\RotatingFileHandler',
        'params'  => [
            'filename' => var_path('logs/app.log'),
        ],
    ],
];
```

使用 Monolog，默认按天轮转到 `var/logs/app.log`；可替换为其他 Handler 实现自定义日志。

## 路由 `config/route.php`

`$router` 由框架在 `require` 前创建并传入：

```php
// 1) 后台路由（优先匹配）
$adminBootstrap = new \zapcms\Bootstrap();
$adminBootstrap->handle($router);

// 2) 前台 CMS 路由（兜底所有未被后台匹配的请求）
$startup = new \app\Startup();
$startup->handle($router);
```

后台前缀来自 options 的 `server.admin_prefix`，不在这里硬编码。路由规则详见 [路由系统](./routing.md)。

## 模块 `config/module.php`

由系统根据已启用模块的 `mod.json` 自动生成，**请勿手改**（安装/卸载/启用/禁用模块时会重新生成）。需要手动覆盖前缀映射时新建 `config/module.overrides.php`：

```php
<?php
return ['mall' => 'shopv2', 'cart' => 'shopv2'];
```

`prefixes` 语义为「URL 前缀 => 模块目录名」，覆盖文件优先级更高。

## Twig `config/twig.php`

```php
return [
    'options' => [
        'cache'            => dirname(__DIR__) . '/var/cache/twig',
        'auto_reload'      => true,
        'strict_variables' => false,
        'charset'          => 'UTF-8',
    ],
    'template_paths' => [],
    'extensions'     => [
        \zapcms\extensions\twig\PageTwigExtension::class,
    ],
];
```

- 编译缓存位于 `var/cache/twig`（清理 `var/cache` 可强制重编译）；
- `template_paths` 可追加模板目录；
- `extensions` 注册 Twig 扩展。

## AI `config/ai.php`

```php
return [
    'default' => getenv('AI_PROVIDER') ?: 'openai',
    'providers' => [
        'openai' => [
            'driver'   => 'openai-compatible',
            'base_url' => getenv('AI_OPENAI_BASE_URL') ?: 'https://api.openai.com/v1',
            'api_key'  => getenv('AI_OPENAI_API_KEY') ?: '',
            'model'    => getenv('AI_OPENAI_MODEL') ?: 'gpt-4o-mini',
            'timeout'  => 60,
        ],
        // deepseek / ollama / anthropic ...
    ],
];
```

内置 `openai`、`deepseek`、`ollama`、`anthropic` 连接；密钥建议用环境变量。也可在 options 表写 `ai.default` 与 `ai.providers`（JSON，逐字段覆盖）而无需改文件；自定义厂商可在配置中加 `'class' => \Your\Provider::class`。

## 安全 `config/security.php`

由 `config/security.sample.php` 复制而来（已加入 `.gitignore`）：

```php
return [
    'csrf_mode' => 'enforce',          // enforce（403 拒绝）| log（仅记日志）
    'csrf_exempt' => [],               // 豁免路由：controller@method
    'allowed_update_hosts' => [],      // 允许下载更新包的主机白名单
    'allowed_market_hosts' => [],      // 插件/主题市场下载源主机白名单
    'update_insecure_fallback' => false, // SSL 校验失败时是否允许降级重试（默认关闭）
];
```

- 生产环境请保持 `csrf_mode = enforce` 与 `update_insecure_fallback = false`；
- `allowed_update_hosts` 默认只允许官方镜像，更新源改为自建镜像时必须显式加入；
- 自建包管理市场及其对象存储域名需加入 `allowed_market_hosts`。

## 主题配置 `theme.json`

每个主题根目录下的 `theme.json`（内置 `basic` 1.4.0、`zap2026` 1.1.0）：

```json
{
    "name": "zap2026",
    "label": "Zap2026 主题",
    "version": "1.1.0",
    "description": "基于 Twig 的现代化企业官网主题",
    "author": "ZAP CMS",
    "options": {
        "zap2026_home.slide": "",
        "zap2026_home.service_enabled": "1",
        "zap2026_home.service_title": "服务项目",
        "zap2026_home.product_limit": "4",
        "zap2026_home.news_orderby": "new"
    },
    "widget_areas": { "sidebar": "侧边栏" },
    "screenshot": "screenshot.png"
}
```

- `name` 对应 `themes/` 下的目录名；`label` / `title` 为后台显示名；
- `options` 是主题默认可配置项，**键名统一以主题名为前缀**（如 `basic_home.*`、`zap2026_home.*`）。启用主题时 `Theme::saveThemeOptions()` 将其与可选的 `defaults.php`（PHP 数组，优先级更高）合并写入 options 表，并把归属键列表保存为 `{theme}.option_keys`，可在后台「外观 → 主题设置」中修改；
- `widget_areas` 声明侧边栏等小工具区域，`screenshot` 为主题预览图；
- 站点实际启用的主题保存在 options `website.theme`（后台切换），前台请求时 `Startup` 会把它写入 `config('config.theme')`；后台请求该值为 `false`，辅助函数会回落到 `option('website.theme')`。详见 [主题系统](./theme-system.md)。

## 全局常量

框架在 `vendor/zapsh/zap-php-framework/src/db/Query.php` 末尾定义了数据库返回模式常量：

| 常量 | 值 | 说明 |
|------|-----|------|
| `FETCH_ASSOC` | `2` | 返回关联数组 |
| `FETCH_OBJ` | `5` | 返回对象 |
| `FETCH_COLUMN` | `7` | 返回单列值 |
| `FETCH_KEY_PAIR` | `12` | 返回键值对 |

CMS 运行时还会定义：`APP_ROOT`（项目根目录）、`ZAP_CMS_VERSION`、`Z_ADMIN_PREFIX`（后台前缀）、`IS_AJAX` 等，见 `app/bootstrap.php` 与 `app/zapcms/Bootstrap.php`。
