# 架构

> 这里说明这个库由哪些包构成，以及每个包带来了什么，修改库的源码之前请先阅读本页

---

## 包

> LiveProto 不是孤立的，你运行的代码由四个包组成，每个包都有自己的仓库

| 包 | 提供什么 |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | 客户端、网络、加密、会话、更新、过滤器和库方法，也就是你正在阅读的这个仓库 |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | TL schema 文件（`api.tl`、`mtproto.tl`、`secret.tl`）、把它们编译为 `schema.bin` 的编译器，以及读取它的类，例如 `Tak\Liveproto\Tl\Schema` 和 `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | 事件循环（Revolt 或 Swoole）、套接字、文件、数据库连接，以及 `async`、`delay`、`retry` 等辅助函数 |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` 和 `Tak\Attributes\ValidatorInterface`，它们在方法的参数上运行 `#[Type('Message')]` 这类验证器 |

- Bootstrapper 使用同一个 `Tak\Liveproto\` 命名空间，所以 `Tak\Liveproto\Tl\Schema` 这样的类并不在本仓库的 `src` 目录中
- schema 和 [Layer](zh/objects.md#layer) 在 Bootstrapper 中修改，而不是在这里
- [phpseclib](https://github.com/phpseclib/phpseclib) 是除此之外唯一的 Composer 依赖，在 `composer.json` 中声明