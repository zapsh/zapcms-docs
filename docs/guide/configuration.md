# 配置

## 应用配置

应用配置文件位于 `app/config/app.php`：

```php
return [
    'name'        => 'ZAP CMS',        // 站点名称
    'url'         => 'http://localhost', // 站点 URL
    'timezone'    => 'Asia/Shanghai',   // 时区
    'locale'      => 'zh-CN',           // 语言区域
    'debug'       => true,              // 调试模式
];
```

### 调试模式

开发时建议开启 `debug` 模式，生产环境请关闭：

```php
'debug' => true,   // 开发环境
'debug' => false,  // 生产环境
```

调试模式下：
- 显示详细的错误信息
- 数据库查询日志
- 性能分析数据

## 数据库配置

数据库配置文件位于 `app/config/database.php`：

```php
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

## 主题配置

每个主题都有一个 `theme.json` 配置文件，位于主题根目录下：

```json
{
    "name": "Basic Theme",
    "version": "1.0.0",
    "description": "默认主题",
    "author": "ZAP.CN"
}
```

## 全局常量

框架在 `vendor/zapj/zap-php-framework/src/functions.php` 中定义了一些全局常量：

| 常量 | 值 | 说明 |
|------|-----|------|
| `FETCH_ASSOC` | `2` | 返回关联数组 |
| `FETCH_COLUMN` | `7` | 返回单列值 |
| `FETCH_ROW` | `4` | 返回数字索引数组 |
