# 插件开发

ZAP CMS 支持通过插件扩展功能。

## 插件结构

```
plugins/
└── my-plugin/
    ├── plugin.json           # 插件配置
    ├── MyPlugin.php          # 插件主类
    └── assets/               # 静态资源
```

## 插件配置

`plugin.json`：

```json
{
    "name": "My Plugin",
    "version": "1.0.0",
    "description": "插件描述",
    "author": "Your Name",
    "main": "MyPlugin.php"
}
```

## 插件主类

```php
<?php
namespace plugins\myplugin;

class MyPlugin
{
    public function boot()
    {
        // 注册钩子
        add_action('before_render', [$this, 'onBeforeRender']);
        add_filter('the_content', [$this, 'modifyContent']);
    }

    public function onBeforeRender()
    {
        // 在渲染前执行
    }

    public function modifyContent($content)
    {
        // 修改内容
        return $content;
    }
}
```

## 激活与停用

```bash
# 激活插件
php cli.php plugin:activate my-plugin

# 停用插件
php cli.php plugin:deactivate my-plugin
```
