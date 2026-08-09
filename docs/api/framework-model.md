# Model API 参考

`zap\db\Model` 是基础模型类，提供 Active Record 风格的数据库操作。

## 类签名

```php
namespace zap\db;

abstract class Model
```

## 基本用法

### 定义模型

```php
<?php
namespace app\models;

use zap\db\Model;

class Article extends Model
{
    protected string $table = 'node';
    protected string $primaryKey = 'id';
}
```

### 查询

所有模型继承 Query Builder 的全部查询方法。

```php
// 获取全部
$articles = Article::where('status', 'publish')
    ->where('node_type', 'article')
    ->orderBy('pub_time', 'DESC')
    ->limit(10)
    ->get(FETCH_ASSOC);

// 查找单条
$article = Article::find(1);

// 条件查找
$article = Article::where('slug', 'hello-world')->first();
```

### 创建

```php
$id = Article::create([
    'title'     => '新文章',
    'content'   => '文章内容',
    'slug'      => 'new-article',
    'node_type' => 'article',
    'status'    => 'publish',
]);
```

### 更新

```php
// 按条件更新
Article::where('id', 1)->update([
    'title' => '更新后的标题',
]);

// 更新模型实例
$article = Article::find(1);
$article->title = '新标题';
$article->save();
```

### 删除

```php
// 按ID删除
Article::destroy(1);

// 按条件删除
Article::where('status', 'draft')->delete();
```

## 静态方法

| 方法 | 说明 |
|------|------|
| `find($id)` | 按主键查找 |
| `findOrFail($id)` | 按主键查找，不存在抛出异常 |
| `create(array $data)` | 创建记录，返回ID |
| `destroy($id)` | 按主键删除 |
| `where(...)` | 查询条件（继承自 Query） |
| `orderBy(...)` | 排序（继承自 Query） |

## 实例方法

| 方法 | 说明 |
|------|------|
| `save()` | 保存模型（更新或插入） |
| `delete()` | 删除当前模型 |
| `refresh()` | 重新从数据库加载 |
| `toArray()` | 转为数组 |

## 内置模型

### Node

`zap\cms\models\Node` — 对应 `zap_node` 表。

```php
use zap\cms\models\Node;

// 查询已发布文章
$articles = Node::where('status', Node::STATUS_PUBLISH)
    ->where('node_type', 'article')
    ->get(FETCH_ASSOC);

// 状态常量
Node::STATUS_PUBLISH  // 'publish'
Node::STATUS_DRAFT    // 'draft'
```

### NodeRelation

`zap\cms\models\NodeRelation` — 对应 `zap_node_relation` 表。

```php
use zap\cms\models\NodeRelation;

$relations = NodeRelation::where('node_id', $nodeId)
    ->orderBy('level', 'ASC')
    ->get(FETCH_ASSOC);
```
