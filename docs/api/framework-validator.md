# Validator 验证器 API 参考

框架内置数据验证器。

## Validator

```php
use zap\validator\Validator;
```

### 基本用法

```php
$validator = new Validator($data, $rules, $messages);

if ($validator->fails()) {
    $errors = $validator->errors();
}

if ($validator->passes()) {
    // 验证通过
}
```

### 验证规则

| 规则 | 说明 | 示例 |
|------|------|------|
| `required` | 必填 | `'name' => 'required'` |
| `email` | 邮箱格式 | `'email' => 'required\|email'` |
| `min:N` | 最小长度/值 | `'name' => 'min:3'` |
| `max:N` | 最大长度/值 | `'name' => 'max:50'` |
| `between:MIN,MAX` | 范围 | `'age' => 'between:1,120'` |
| `in:V1,V2,...` | 在列表中 | `'type' => 'in:article,product'` |
| `numeric` | 数字 | `'price' => 'numeric'` |
| `integer` | 整数 | `'age' => 'integer'` |
| `string` | 字符串 | `'title' => 'string'` |
| `url` | URL 格式 | `'website' => 'url'` |
| `date` | 日期格式 | `'birthday' => 'date'` |
| `confirmed` | 确认字段 | `'password' => 'confirmed'` |

### 完整示例

```php
use zap\validator\Validator;

$data = [
    'title'     => '',
    'email'     => 'invalid-email',
    'node_type' => 'invalid',
];

$rules = [
    'title'     => 'required|min:3|max:100',
    'email'     => 'required|email',
    'node_type' => 'required|in:article,product,page,faq',
];

$messages = [
    'title.required' => '标题不能为空',
    'title.min'      => '标题至少3个字符',
    'email.required' => '邮箱不能为空',
    'email.email'    => '邮箱格式不正确',
];

$validator = new Validator($data, $rules, $messages);

if ($validator->fails()) {
    $errors = $validator->errors();
    // $errors = [
    //     'title' => ['标题不能为空', '标题至少3个字符'],
    //     'email' => ['邮箱格式不正确'],
    //     'node_type' => ['node_type 值不在允许范围内'],
    // ]
}
```

### 方法

| 方法 | 返回 | 说明 |
|------|------|------|
| `passes()` | `bool` | 验证是否通过 |
| `fails()` | `bool` | 验证是否失败 |
| `errors()` | `array` | 获取错误信息数组 |
| `first(string $key)` | `?string` | 获取第一个错误信息 |
