# ZQuery Meta API

REST API 接口，将 ZQuery 功能暴露为 JSON API。

## 类

`app\controllers\ZqueryController`

继承自 `zap\http\Controller`。

## 端点

### `POST /api/zquery`

执行节点查询（JSON Body）。

### `GET /api/zquery`

执行节点查询（Query String 参数）。

### `GET /api/zquery/meta`

获取某个 meta_key 的所有不同值。

## 查询参数

### index() — 执行统一查询

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `node_type` | `string\|array` | — | 节点类型 (`article\|product\|page\|faq`) |
| `catalog_id` | `int` | — | 栏目ID |
| `catalog_id__in` | `int[]` | — | 多个栏目ID |
| `nodes_per_page` | `int` | `12` | 每页条数（最大100） |
| `paged` | `int` | `1` | 页码 |
| `orderby` | `string` | — | 排序字段 (`date\|title\|hits\|sort_order\|rand`) |
| `order` | `string` | `DESC` | 排序方向 (`ASC\|DESC`) |
| `s` | `string` | — | 搜索关键词 |
| `status` | `string` | `publish` | 状态 |
| `include` | `int[]` | — | 只包含这些ID |
| `exclude` | `int[]` | — | 排除这些ID |
| `slug` | `string` | — | 按slug精确查找 |
| `year` | `int` | — | 年份 |
| `monthnum` | `int` | — | 月份 |
| `thumb_only` | `bool` | — | 只要带封面图的 |
| `meta_query` | `array` | — | 元数据查询 |
| `fields` | `string` | `all` | 返回字段 (`all\|ids`) |
| `no_found_rows` | `bool` | — | 不统计总数 |

### meta_query 格式

```json
{
    "meta_query": [
        {
            "key": "color",
            "value": "red",
            "compare": "="
        },
        {
            "key": "price",
            "value": 100,
            "compare": ">=",
            "type": "NUMERIC"
        }
    ]
}
```

## 响应格式

### 成功响应

```json
{
    "success": true,
    "data": {
        "nodes": [
            {
                "id": 1,
                "title": "文章标题",
                "slug": "article-slug",
                "content": "...",
                "excerpt": "...",
                "image": "/uploads/cover.jpg",
                "pub_time": "2024-01-01 12:00:00",
                "hits": 100,
                "node_type": "article",
                "meta": {
                    "color": "red",
                    "price": "199"
                }
            }
        ],
        "node_count": 12,
        "found_nodes": 58,
        "max_num_pages": 5,
        "current_page": 1
    }
}
```

### 错误响应

```json
{
    "success": false,
    "message": "Invalid node_type: invalid_type"
}
```

HTTP 状态码：
- `200` — 成功
- `400` — 参数错误

## meta() 端点

### 请求

```
GET /api/zquery/meta?key=color&node_type=product
```

| 参数 | 说明 |
|------|------|
| `key` | meta_key 名称（必填） |
| `node_type` | 限定节点类型（可选） |

### 响应

```json
{
    "success": true,
    "data": {
        "key": "color",
        "values": ["red", "blue", "green", "black"]
    }
}
```

## 请求示例

### cURL (POST)

```bash
curl -X POST http://localhost/api/zquery \
  -H "Content-Type: application/json" \
  -d '{
    "node_type": "article",
    "nodes_per_page": 10,
    "paged": 1,
    "orderby": "date",
    "order": "DESC"
  }'
```

### cURL (GET)

```bash
curl "http://localhost/api/zquery?node_type=article&nodes_per_page=10&paged=1"
```

### JavaScript (Fetch)

```javascript
fetch('/api/zquery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        node_type: 'article',
        nodes_per_page: 10,
        paged: 1,
    }),
})
.then(res => res.json())
.then(data => console.log(data.data.nodes));
```

### JavaScript (GET)

```javascript
const params = new URLSearchParams({
    node_type: 'article',
    nodes_per_page: 10,
    paged: 1,
});

fetch(`/api/zquery?${params}`)
    .then(res => res.json())
    .then(data => console.log(data.data.nodes));
```

### 元数据筛选器

```javascript
// 获取所有颜色选项
fetch('/api/zquery/meta?key=color&node_type=product')
    .then(res => res.json())
    .then(data => {
        // data.data.values = ["red", "blue", "green"]
        populateFilterDropdown(data.data.values);
    });

// 使用元数据筛选
fetch('/api/zquery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        node_type: 'product',
        meta_query: [
            { key: 'color', value: 'red', compare: '=' },
            { key: 'price', value: 500, compare: '<=', type: 'NUMERIC' },
        ],
    }),
});
```

## 安全限制

- `node_type` 仅允许以下值：`article`, `product`, `page`, `faq`, `catalog`
- `nodes_per_page` 最大值为 100（旧参数名 `posts_per_page` 仍兼容）
- 仅返回 `status = 'publish'` 的节点（除非显式指定）
