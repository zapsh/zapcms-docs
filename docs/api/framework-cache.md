# Cache 缓存系统 API 参考

框架内置缓存系统，支持文件缓存等多种驱动。

## Cache 门面

```php
use zap\cache\Cache;
```

### 基本操作

#### `Cache::get(string $key, $default = null): mixed`

获取缓存值。

```php
$value = Cache::get('my-key');
$value = Cache::get('my-key', 'default-value');
```

#### `Cache::set(string $key, $value, ?int $ttl = null): bool`

设置缓存值。

```php
// 永久缓存
Cache::set('site_config', $config);

// 带过期时间（秒）
Cache::set('latest_articles', $articles, 3600);  // 1小时
```

#### `Cache::has(string $key): bool`

检查缓存是否存在。

```php
if (Cache::has('my-key')) {
    $data = Cache::get('my-key');
}
```

#### `Cache::delete(string $key): bool`

删除缓存。

```php
Cache::delete('my-key');
```

#### `Cache::flush(): bool`

清除所有缓存。

```php
Cache::flush();
```

#### `Cache::remember(string $key, int $ttl, callable $callback): mixed`

获取缓存，不存在则创建。

```php
$articles = Cache::remember('latest_articles', 3600, function() {
    return DB::table('node')
        ->where('status', 'publish')
        ->orderBy('pub_time', 'DESC')
        ->limit(10)
        ->get(FETCH_ASSOC);
});
```

### 标签缓存

```php
// 带标签的缓存
Cache::tags(['articles', 'homepage'])->set('featured', $articles, 3600);

// 按标签清除
Cache::tags(['articles'])->flush();
```

## 缓存最佳实践

### 缓存查询结果

```php
$articles = Cache::remember('home_articles', 1800, function() {
    $query = new ZQuery([
        'node_type'      => 'article',
        'posts_per_page' => 10,
    ]);
    return $query->nodes;
});
```

### 缓存栏目树

```php
$catalogTree = Cache::remember('catalog_tree', 86400, function() {
    return Catalog::instance()->getTree();
});
```

### 缓存失效

```php
// 当文章更新时清除相关缓存
Cache::delete('home_articles');
Cache::delete('article_' . $articleId);
Cache::tags(['articles'])->flush();
```
