# 开发

> 这里说明如何在库本身的源码上工作：如何获取源码、每种修改应该放在哪里，以及提交之前如何检查你的修改，请先阅读[架构](zh/architecture.md)

---

## 获取源码

> 你需要[环境要求](zh/installation.md#环境要求)中的全部内容，外加 `git` 和 [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` 会把 `composer.json` 中的依赖安装到 `vendor` 目录，并由 Bootstrapper 编译 schema
- 之后，放在克隆目录根部的脚本可以用 `require 'vendor/autoload.php';` 加载库，运行的就是你这份 `src` 目录

!> 仓库中没有 `composer.lock`，所以 `composer install` 会安装 `composer.json` 所接受的最新版本的依赖

---

## 仓库

> 每个名称都是指向当前文件的链接，所以请到那里查看，而不是看本页上的副本

| 路径 | 是什么 |
|------------|------------|
| [src](https://github.com/TakNone/LiveProto/tree/main/src) | 库本身 |
| [examples](https://github.com/TakNone/LiveProto/tree/main/examples) | 使用这个库的完整脚本 |
| [docs](https://github.com/TakNone/LiveProto/tree/main/docs) | 本网站 |

---

## 在哪里修改

> 在这张表里找到你想做的事，每个路径都会打开当前的源码，最后一列是之后需要更新的文档页面

| 你想要 | 前往 | 之后更新 |
|------------|------------|------------|
| 添加或修改库方法 | [src/Tl/Methods](https://github.com/TakNone/LiveProto/tree/main/src/Tl/Methods) | [方法](zh/methods.md) |
| 添加事件 | [src/Filters/Events](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Events) | [处理更新](zh/handlers.md#自定义事件类型)和[绑定方法](zh/bound.md) |
| 添加 attribute 过滤器 | [src/Filters/Filter](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Filter) | [处理更新](zh/handlers.md#更新过滤器-attribute) |
| 添加接口过滤器 | [src/Filters/Interfaces](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Interfaces) | [处理更新](zh/handlers.md#更新过滤器接口) |
| 添加设置项 | [src/Utils](https://github.com/TakNone/LiveProto/tree/main/src/Utils) | [配置](zh/configuration.md) |
| 添加会话数据库 | [src/Database](https://github.com/TakNone/LiveProto/tree/main/src/Database) | [数据库](zh/database.md) |
| 添加传输协议 | [src/Network/Protocols](https://github.com/TakNone/LiveProto/tree/main/src/Network/Protocols) | [配置](zh/configuration.md#protocol) |
| 添加 RPC 错误的描述 | [src/Errors](https://github.com/TakNone/LiveProto/tree/main/src/Errors) | [RPC 错误](zh/errors.md) |

- schema 和 Layer 在 [Bootstrapper](https://github.com/TakNone/Bootstrapper) 仓库中修改，事件循环、套接字和数据库连接在 [Asyncio](https://github.com/TakNone/Asyncio) 仓库中修改

### 库方法

> 这个目录中的每个文件都是客户端的一个 trait，所以 trait 中的 public 方法就成为客户端的方法

- 在 trait 内部，`$this` 就是客户端，所以原始方法和其他库方法都在它上面调用
- 库方法的名称使用 `snake_case`
- 新的 trait 还必须加入使用其他 trait 的那个类
- 必须是某个特定类型的 TL 对象的参数要加上验证器 attribute，带有这类 attribute 的方法要声明为 `protected`，这样从外部调用时它们才会被检查

### 事件和过滤器

> 事件和 attribute 过滤器都是类，它们接收每一个更新，当更新不属于它们时返回 `false`，接口过滤器是一个空接口，它的检查写在别的地方

- 事件返回处理器收到的对象
- attribute 过滤器在更新通过时返回更新本身
- 接口过滤器需要三处修改：新的空接口、它的检查，以及把它的名称加入处理器所收到对象的 `implements` 列表，因为 PHP 会检查该对象的类型

### 会话数据库

> 驱动是实现了这两个接口的类

[gist: AbstractDB.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractDB.php ':include :type=code')

[gist: AbstractPeers.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractPeers.php ':include :type=code')

- 新的驱动还必须加入负责加载和保存会话的那个类，它不会自己找到驱动

---

## 检查修改

!> 本仓库没有自动化测试，没有静态分析，也没有在 pull request 上运行的工作流，所以修改需要手动检查

1. 用 `php -l` 检查你改动过的文件的语法
2. 运行一个用到你所改内容的脚本，[examples](https://github.com/TakNone/LiveProto/tree/main/examples) 目录中的脚本是不错的起点，并使用[测试服务器](zh/testservers.md)，这样就不需要真实账号
3. 阅读这次运行的[日志](zh/running.md#日志)

---

## 发布

> 发布是手动进行的，在 GitHub 的 Actions 选项卡中用一个 tag 启动发布工作流，下面就是这个工作流本身

[gist: php.yml](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/.github/workflows/php.yml ':include :type=code')
