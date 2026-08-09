# Helpers 辅助函数 API 参考

框架和 CMS 提供的全局辅助函数。

## URL 辅助函数

### `base_url(string $path = ''): string`

获取基础 URL（不含路径）。

```php
echo base_url();             // http://localhost
echo base_url('/api');       // http://localhost/api
```

### `site_url(string $path = ''): string`

获取站点 URL（含路径）。

```php
echo site_url('/article/my-post');
// http://localhost/article/my-post
```

### `asset_url(string $path = ''): string`

获取静态资源 URL。

```php
echo asset_url('/css/style.css');
// http://localhost/assets/css/style.css
```

### `theme_url(string $path = ''): string`

获取主题资源 URL。

```php
echo theme_url('/images/logo.png');
// http://localhost/themes/basic/images/logo.png
```

## 视图辅助函数

### `view(string $name, array $data = []): void`

渲染视图。

```php
view('article', ['title' => 'Hello']);
```

### `theme_file_is_exists(string $name): bool`

检查主题模板文件是否存在。

```php
if (theme_file_is_exists('product_list')) {
    view('product_list');
}
```

## 请求辅助函数

### `req(): Request`

获取当前请求对象。

```php
$keyword = req()->get('q');
$page    = req()->get('page', 1);
```

### `redirect(string $url, int $status = 302): void`

重定向。

```php
redirect('/login');
redirect(site_url('/'), 301);
```

## 页面状态辅助函数

### `pageState(): PageState`

获取页面状态对象。

```php
$state = pageState();
echo $state->title;
echo $state->nodeType;
```

## 配置辅助函数

### `config(string $key, $default = null): mixed`

获取配置值。

```php
$debug  = config('app.debug');
$dbHost = config('database.connections.mysql.host');
```

## 字符串辅助函数

### `e(string $value): string`

HTML 转义（等同于 `htmlspecialchars`）。

```php
echo e($userInput);
```

### `str_limit(string $value, int $limit = 100, string $end = '...'): string`

截断字符串。

```php
echo str_limit($longText, 200);
```

### `slug(string $title, string $separator = '-'): string`

生成 URL 友好的 slug。

```php
echo slug('Hello World!');  // hello-world
```

## 数组辅助函数

### `array_get(array $array, string $key, $default = null): mixed`

使用点号分隔的键获取数组值。

```php
$value = array_get($data, 'user.profile.name', 'Anonymous');
```

### `array_set(array &$array, string $key, $value): void`

使用点号分隔的键设置数组值。

```php
array_set($data, 'user.profile.name', 'John');
```

## 全局常量

| 常量 | 值 | 说明 |
|------|-----|------|
| `FETCH_ASSOC` | `2` | 返回关联数组 |
| `FETCH_COLUMN` | `7` | 返回单列值 |
| `FETCH_ROW` | `4` | 返回数字索引数组 |
