# 开发

> 这里说明如何在库本身的源码上工作：如何获取源码、每种修改应该放在哪里，以及提交之前如何检查你的修改，请先阅读[架构](zh/architecture.md)

---

## 获取源码 :id=getting-the-source

> 你需要[环境要求](zh/installation.md#requirements)中的全部内容，外加 `git` 和 [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` 会把 Asyncio、Attributes、Bootstrapper 和 phpseclib 安装到 `vendor` 目录，并由 Bootstrapper 编译 schema
- 本仓库的 `composer.json` 已经允许了 `taknone/bootstrapper` 插件，所以 Composer 不会再询问
- 之后，放在克隆目录根部的脚本可以用 `require 'vendor/autoload.php';` 加载库，运行的就是你这份 `src` 目录

!> 仓库中没有 `composer.lock`，所以 `composer install` 会安装 `composer.json` 所接受的最新版本的依赖

---

## 仓库 :id=repository

| 路径 | 是什么 |
|------------|------------|
| `src` | 库本身，各目录在[架构](zh/architecture.md#folders)中有说明 |
| `examples` | `bot-example.php` 和 `gift-notification.php`，两个完整的脚本 |
| `docs` | 本网站，包括每种语言的页面和位于 `docs/site` 的生成器 |
| `composer.json` | 包的定义、依赖要求，以及 `src` 和 `src/loader.php` 的自动加载 |
| `Dockerfile`、`compose.yaml`、`.dockerignore` | [Docker](zh/docker.md) 镜像 |
| `install.sh` | [Bash 安装脚本](zh/installation.md#bash-installer) |
| `.github/workflows/php.yml` | 发布工作流 |
| `.github/composer.json` | 发布工作流为构建 Phar 文件而安装的项目 |
| `vercel.json` | 文档网站在 Vercel 上的构建配置 |
| `SECURITY.md` | 如何报告安全问题 |

---

## 在哪里修改 :id=where-to-change

> 在这张表里找到你想做的事，每一行在下面都有说明

| 你想要 | 前往 |
|------------|------------|
| 添加或修改库方法 | `src/Tl/Methods` |
| 添加事件 | `src/Filters/Events` |
| 添加注解过滤器 | `src/Filters/Filter` |
| 添加接口过滤器 | `src/Filters/Interfaces`、`src/Filters/Interfaces.php` 和 `src/Handlers/Events.php` |
| 添加设置项 | `src/Utils/Settings.php` |
| 添加会话数据库 | `src/Database` |
| 添加传输协议 | `src/Network/Protocols` 和 `src/Enums/ProtocolType.php` |
| 添加 RPC 错误的描述 | `src/Errors/errors.json` |
| 更新 schema 或 Layer | [Bootstrapper](https://github.com/TakNone/Bootstrapper) 仓库 |
| 修改事件循环、套接字或数据库连接 | [Asyncio](https://github.com/TakNone/Asyncio) 仓库 |

### 库方法 :id=library-methods

> `src/Tl/Methods` 中的每个文件都是一个 trait，`Tak\Liveproto\Tl\Caller` 使用了全部这些 trait，所以 trait 中的 public 方法就成为客户端的方法

```php
<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tl\Methods;

use Tak\Liveproto\Attributes\Type;

trait Users {
	protected function get_input_user_from_message(#[Type('Message')] object $message) : object {
		if(isset($message->from_id->user_id)):
			$inputPeer = $this->get_input_peer(peer : $message->peer_id);
			return $this->inputUserFromMessage(peer : $inputPeer,msg_id : $message->id,user_id : $message->from_id->user_id);
		else:
			throw new \InvalidArgumentException('Field `from_id` is missing or invalid in the message');
		endif;
	}
	public function get_me() : object {
		return $this->get_peer('me');
	}
	public function is_bot() : bool {
		return boolval($this->get_me()->bot);
	}
}

?>
```

- 在 trait 内部，`$this` 就是客户端，所以原始方法和其他库方法都在它上面调用
- 库方法的名称使用 `snake_case`
- 新的 trait 必须加入 `Tak\Liveproto\Tl\Caller` 的 `use` 列表
- 必须是某个特定类型的 TL 对象的参数，要加上 `Tak\Liveproto\Attributes\Type` 的 `#[Type('...')]` 注解，类型不对时它会抛出 `InvalidArgumentException`
- 参数带有这类注解的方法要声明为 `protected`，这样外部的调用会经过 `Caller` 的 `__call`，注解在方法运行之前被检查；`public` 方法的注解不会被检查，因为 PHP 会直接调用它

### 事件 :id=events

> 事件是 `src/Filters/Events` 中继承 `Tak\Liveproto\Filters\Filter` 的类，它的 `apply` 方法接收每一个更新，并返回交给处理器的对象，更新不属于它时返回 `false`

```php
final class NewMessage extends Filter {
	public function __construct(Filter ...$filters){
		$this->items = $filters;
	}
	public function apply(object $update) : object | false {
		if(Instance::is($update,'updateNewMessage','updateNewChannelMessage','updateBotNewBusinessMessage','updateQuickReplyMessage')):
			$messages = new Messages(...$this->items);
			return $messages->apply($update);
		else:
			return false;
		endif;
	}
}
```

- 这个对象由 `Tak\Liveproto\Handlers\Events::copy($update)` 创建
- [绑定方法](zh/bound.md)是闭包，事件把一个 callable 放进 `$event->addBoundMethods`，`Handlers\Updates` 会在调用处理器之前调用它，可以参考 `src/Filters/Events/Messages.php`
- 请把新事件加入[更新处理器](zh/handlers.md#custom-event-types)，并把它的绑定方法加入[绑定方法](zh/bound.md)

### 注解过滤器 :id=attribute-filters

> 注解过滤器是 `src/Filters/Filter` 中继承同一个 `Filter` 类的类，更新通过时 `apply` 返回该更新，不通过时返回 `false`

```php
final class Update extends Filter {
	public function __construct(string ...$updates){
		$this->items = $updates;
	}
	public function apply(object $update) : object | false {
		$class = $update->getClass();
		$check = array_map(fn(string $type) : bool => strcasecmp($class,$type) === 0,$this->items);
		return in_array(true,$check) ? $update : false;
	}
}
```

### 接口过滤器 :id=interface-filters

> 接口过滤器是一个空接口，真正的检查写在别处，所以需要三处修改

1. 在 `src/Filters/Interfaces` 中新增一个空接口
2. 在 `Tak\Liveproto\Filters\Interfaces::check` 的 `switch` 中添加一个使用接口完整名称的 `case`，它针对更新返回 `true` 或 `false`
3. 把该接口加入 `Tak\Liveproto\Handlers\Events` 的 `implements` 列表，因为处理器收到的是 `Events` 对象，而 PHP 会检查它的类型

!> 没有对应 `case` 的名称会放行所有更新，因为 `switch` 的 `default` 返回 `true`

### 设置 :id=settings

> `Tak\Liveproto\Utils\Settings` 没有为每个设置项定义属性，`set<Name>` 和 `get<Name>` 由 `__call` 响应，名称不区分大小写

- 设置项的默认值和校验是 `Settings::__get` 中的一个 `case`，名称为小写
- 未设置的设置项还会通过 `Settings::envGuess` 在[环境变量](zh/configuration.md#environment-variables)中查找
- 请把新的设置项加入[配置](zh/configuration.md)

### 会话数据库 :id=session-databases

> 驱动是 `src/Database` 中同时实现 `AbstractDB` 和 `AbstractPeers` 的类

```php
interface AbstractDB {
	public function init(string $table) : bool;

	public function set(string $table,string $key,mixed $value,string $type) : void;

	public function get(string $table) : ? array;

	public function delete(string $table,string $key) : void;

	public function exists(string $table,string $key) : bool;
}
```

- `Tak\Liveproto\Database\Session` 不会自动发现驱动，新驱动需要自己的属性、`load()` 中的 `case` 以及 `save()` 中的 `case`
- 会话名称在被用作表名之前会经过检查，每个驱动在 `Tak\Liveproto\Utils\Tools` 中有自己的规则
- 现有驱动使用 `Tak\Asyncio\Database\connect`，所以不会阻塞事件循环
- 请把新驱动加入[数据库](zh/database.md)

### 传输协议 :id=transport-protocols

> 协议是 `src/Network/Protocols` 中带有两个方法的类，`encode` 在写入之前给数据包加帧，`decode` 从连接中读取一个数据包

```php
public function encode(string $body) : string

public function decode(object $tcpClient) : string
```

- `Tak\Liveproto\Enums\ProtocolType` 中每个 case 的值就是类名
- `Tak\Liveproto\Network\TcpTransport::connect` 负责创建协议，每个 case 的构造函数参数也在那里选择

### RPC 错误 :id=rpc-errors

> `src/Errors/errors.json` 是错误消息及其描述的列表，`RpcError` 用它来实现 `getDescription()` 和 `getValue()`

```json
{
    "2FA_CONFIRM_WAIT_%d": "Since this account is active and protected by a 2FA password, we will delete it in 1 week for security purposes. You can cancel this process at any time, you'll be able to reset your account in %d seconds.",
    "ABOUT_TOO_LONG": "About string too long."
}
```

- 消息中的数字在名称和描述里都写作 `%d`
- 不在该文件中的错误同样可以工作，只是它的描述是 `UNKNOWN`

---

## 代码风格 :id=code-style

> 仓库没有格式化工具，也没有 linter，所以请保持你所修改文件的风格，源码中处处使用的是这些约定

- 每个文件开头是 `declare(strict_types = 1);`，结尾是 `?>`
- 使用 Tab 缩进
- 控制结构使用替代语法，`if(...):` 配 `endif;`，`foreach(...):` 配 `endforeach;`，`switch(...):` 配 `endswitch;`
- 每行一个 `use`
- 参数和返回值都带类型
- 对象的 TL 定义写在处理它的代码上方，放在两个 `#` 字符之间

---

## 检查修改 :id=checking-a-change

!> 本仓库没有自动化测试，没有静态分析，也没有在 pull request 上运行的工作流，所以修改需要手动检查

1. 检查你改动过的文件的语法

```bash
php -l src/Network/Client.php
```

2. 运行一个用到你所改内容的脚本，`examples` 目录中的脚本是不错的起点，并使用[测试服务器](zh/testservers.md)，这样就不需要真实账号
3. 阅读这次运行的[日志](zh/running.md#logs)
4. 如果你修改了文档，请构建网站

> 位于其他仓库的部分有自己的测试，Bootstrapper 有针对 schema 编译器的 `tests` 目录，Asyncio 也有自己的 `tests` 目录

---

## 文档 :id=docs

> 网站由 `docs` 目录中的 markdown 文件构建，需要 Node.js `20` 或更高版本

```bash
cd docs

npm ci

npm run build
```

- `npm run dev` 会构建网站，在 `http://localhost:4173` 上提供服务，并在文件变化时重新构建
- 每种语言的页面位于 `docs/<language>`，它的侧边栏是同一目录下的 `_sidebar.md`
- 某种语言中不存在的页面会以英文显示，并附带一条提示
- 英文页面是源头，先修改它，再修改其他语言中的相同位置
- 语言列在 `docs/site/config.js` 中，每种语言的界面文本位于 `docs/site/locales`
- 代码块、链接和标题的 id 在所有语言中必须保持一致，翻译后的标题在末尾用 `:id=` 保留英文 id

```markdown
## Установка :id=installation
```

!> 每种语言的[方法](zh/methods.md)页面都是生成的，手动对 `methods.md` 所做的修改会在下次生成时丢失，它的生成器保存在本仓库之外

---

## 发布 :id=releases

> 发布是手动进行的，在 GitHub 的 Actions 选项卡中用 `v1.2.3` 这样的 tag 启动 `Build PHAR and upload to release` 工作流

| 步骤 | 做什么 |
|------------|------------|
| 1 | 通过 `.github/composer.json` 从 Packagist 安装 `taknone/liveproto` |
| 2 | 用安装好的 `vendor` 目录构建 `liveproto.phar` |
| 3 | 把 Phar 文件上传到该 tag 对应的 release |
| 4 | 用 `Dockerfile` 构建 Docker 镜像，并以 `latest` 标签推送 |

- Phar 文件是用 Packagist 上的版本构建的，而不是用分支上的文件
- 该工作流需要仓库的 `DOCKERHUB_USERNAME` 和 `DOCKERHUB_TOKEN` 两个 secret
