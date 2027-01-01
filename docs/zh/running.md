# 运行

> 本页说明如何运行你的脚本、如何让它保持运行，以及库在此过程中做了什么：会话锁、信号、日志和内存

---

## 在终端中 :id=in-the-terminal

这是推荐的方式，脚本会一直运行，直到你停止它

```bash
php bot.php
```

- 第一次运行时，`$client->start()` 会在终端中询问手机号或机器人 token、验证码和密码
- 之后会话已保存，不会再询问任何内容
- `Ctrl+C` 可以干净地停止它，客户端会断开连接并保存会话

> 如果想在关闭终端后继续运行，可以使用任何你喜欢的工具

```bash
nohup php bot.php > /dev/null 2>&1 &
```

```ini
[Unit]
Description=LiveProto Bot
After=network-online.target

[Service]
WorkingDirectory=/home/user/bot
ExecStart=/usr/bin/php bot.php
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

?> 注意：在后台运行之前，请先在终端中登录一次，因为后台没有人回答这些问题；在容器中运行请阅读 [Docker](zh/docker.md)

!> `sqlite` 和 `string` 会话保存在工作目录中，因此请始终从同一个目录运行脚本

---

## 在浏览器中 :id=in-the-browser

当脚本通过 Web 服务器打开时，`$client->start()` 会显示一个登录页面，代替终端中的提问

- 打开脚本的地址，输入手机号或机器人 token，然后输入验证码和密码
- 登录完成后，响应会发送给浏览器，脚本则在后台继续运行以接收更新
- 它能存活多久取决于你的服务器，请在脚本顶部加上 `set_time_limit(0);`，并确保服务器不会终止长时间运行的请求
- 再次打开该地址不会启动第二个副本，请阅读 [热重载](zh/running.md#hot-reload)

!> 在会话尚未登录时，任何知道脚本地址的人都可以打开登录页面，因此请在上传后立即登录，并确保会话文件无法通过 Web 访问

?> 注意：共享主机通常会在几秒或几分钟后终止脚本，对于必须始终在线的客户端，应当使用可以操作终端的服务器

---

## 热重载 :id=hot-reload

> 库会确保同一时间只有一个进程使用某个会话，因为两个进程使用同一个会话会互相破坏，这正是 [Hot Reload](zh/configuration.md#hot-reload) 设置所控制的行为

| Hot Reload | 再次运行脚本时 |
|------------|------------|
| `true`（默认） | 之前的进程被停止，新进程取而代之，因此修改代码后只需再次运行脚本 |
| `false` | 新进程等待之前的进程结束后再启动，第三个进程会立即退出 |

- 这是由 `$client->start()` 完成的，对只使用 `connect` 和 `disconnect` 的脚本不生效
- 停止之前的进程需要 `posix` 扩展
- 锁是系统临时目录中的一个小文件，文件名由会话名称和脚本路径生成
- `text` 会话和内存会话不会被加锁

---

## 信号 :id=signals

> 在安装了 `pcntl` 扩展并启用热重载的情况下，客户端会响应系统信号

| 信号 | 结果 |
|------------|------------|
| `SIGINT` ( `Ctrl+C` ) , `SIGTERM` , `SIGQUIT` , `SIGTSTP` ( `Ctrl+Z` ) | 客户端停止，结束 takeout 会话，关闭连接并保存会话 |
| `SIGHUP` | 客户端重连 |

```bash
kill -HUP 12345
```

?> 注意：没有 `pcntl` 时，日志中会写入一条警告，信号会按 PHP 的默认方式结束进程，会话仍会按照 [Save Time](zh/configuration.md#save-time) 设置每隔几秒保存一次

---

## 在代码中停止 :id=stopping-from-the-code

```php
#[Filter(new NewMessage(new Command('shutdown'),new Chats(7605884183)))]
function shutdown(Incoming $update) : void {
	$update->reply('Bye');
	$update->getClient()->stop();
}
```

- `stop` 会结束 takeout 会话、断开连接、保存会话并释放锁
- `disconnect` 只关闭连接并保存会话

---

## 日志 :id=logs

> 库会把它所做的事情写入日志文件，并打印到终端

| 设置 | 默认值 | 说明 |
|------------|------------|------------|
| [Path Log](zh/configuration.md#path-log) | `./Liveproto.log` | 日志文件 |
| [Max Size Log](zh/configuration.md#max-size-log) | `10` MB | 文件达到该大小时会被删除并重新开始，`0` 表示不写入文件 |
| [Hide Log](zh/configuration.md#hide-log) | `false` | `true` 时不再打印到终端，文件仍会写入 |

```php
$settings->setHideLog(true);
$settings->setMaxSizeLog(5 * 1024 * 1024);
$settings->setPathLog('./logs/client.log');
```

- 日志遵循 PHP 的 `error_reporting`，`error_reporting(0)` 会关闭全部日志，去掉 `E_NOTICE` 或 `E_WARNING` 则会隐藏对应级别的行
- [处理器](zh/handlers.md)内部的异常不会让客户端停止，其消息通过 `error_log` 写出，因此当某个处理器毫无反应时，请查看 PHP 的错误日志
- 寻求帮助时，日志文件的最后几行是最有用的信息，但请先删除其中的手机号和 token

---

## 内存 :id=memory

> 运行数周的客户端不应持续增长，库在运行时会自行释放内存，你也可以通过以下环境变量进行调整

| 名称 | 默认值 | 含义 |
|------------|------------|------------|
| `GC_INTERVAL` | `60` | PHP 垃圾回收器两次运行之间的秒数 |
| `GC_GROWTH` | `8388608` | 内存增长达到该字节数时，也会运行垃圾回收器 |
| `GC_SLACK` | `16777216` | PHP 的空闲内存超过该字节数时，会归还给系统 |
| `GC_SWEEP` | `300` | 两次清理 schema 未使用部分之间的秒数 |

```php
putenv('GC_INTERVAL=30');
```

- 请在客户端启动之前设置它们
- 库不会修改 PHP 的 `memory_limit`，CLI 默认没有限制，而 Web 服务器通常有限制

---

## 更新 :id=updating

```bash
composer update taknone/liveproto
```

- 更新之后，Telegram 的 schema 会自动重新编译
- 使用 [Phar](zh/installation.md#phar) 方式的 `liveproto.php` 文件时无需任何操作，它会自行保持 Phar 文件为最新
- 会话保持有效，无需重新登录
