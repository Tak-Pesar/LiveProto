# 术语表

> 这里解释本文档中使用的术语，并列出每个术语在波斯语、中文和俄语文档中的写法，让同一个事物始终使用同一个名称

---

## Telegram 与 MTProto :id=telegram-and-mtproto

| 术语 | 含义 |
|------------|------------|
| MTProto | Telegram 各客户端使用的协议，本库直接使用它，而不使用 HTTP Bot API |
| Data center（DC） | Telegram 的服务器组之一，一个账号位于其中一个数据中心 |
| Auth key | 会话第一次连接时与 Telegram 协商生成的密钥，每条消息都用它加密 |
| Handshake | 生成 auth key 的交换过程 |
| TL | 描述 Telegram 对象和方法的语言 |
| Schema | 用 TL 编写的全部对象和方法的列表 |
| Layer | schema 的版本号 |
| Method | schema 中的一个请求，例如 `messages.sendMessage` |
| Constructor | 对象的一种确切形态，例如 `inputPeerUser` |
| Type | 一组构造器，例如 `InputPeer` |
| TL object | 由构造器创建的对象 |
| Peer | 用户、群组或频道 |
| Access hash | Telegram 要求与用户或频道的 id 一起提供的数字 |
| Update | Telegram 主动通知客户端的内容，例如一条新消息 |
| RPC error | Telegram 针对某个请求返回的错误 |
| Flood wait | 要求你等待若干秒后再重复请求的 RPC 错误 |
| Takeout | 用于导出账号数据的会话，限制更低 |
| Secret chat | 端到端加密的聊天 |
| Test servers | Telegram 用于测试的独立服务器，有自己的账号 |
| Production | Telegram 的真实服务器，或者真实用户正在使用的项目，与测试相对 |
| MTProxy | Telegram 自己的代理类型 |

---

## 本库 :id=the-library

| 术语 | 含义 |
|------------|------------|
| Client | `Tak\Liveproto\Network\Client` 的对象，你用它完成所有操作 |
| Session | 一次登录所保存的数据：auth key、数据中心、更新的状态和缓存的 Peer |
| Text session | 以一个文本字符串表示的整个会话，即 `text` 模式，由你自己保存，其中不会保存任何新内容 |
| Driver | 保存会话的部分，例如 `sqlite` 或 `mysql`，也指运行事件循环的部分，即 Revolt 或 Swoole |
| Settings | 你传给客户端的 `Tak\Liveproto\Utils\Settings` 对象 |
| Raw method | 在客户端上调用的 schema 方法，例如 `$client->messages->sendMessage(...)` |
| Library method | 库为方便你使用而编写的方法，例如 `$client->send_content(...)` |
| Handler | 针对某个更新而被调用的你的函数 |
| Event | 选择某一类更新并为处理器准备好它的过滤器，例如 `NewMessage` |
| Filter | 更新在处理器被调用之前必须通过的条件 |
| Middleware | 在处理器之前运行的类，可以修改处理器的参数或阻止调用 |
| Bound method | 添加到更新上的方法，例如 `$update->reply(...)` |
| Transport protocol | 数据包在连接上加帧的方式，例如 `TcpFull` |
| Event loop | 让许多任务能在同一个进程中同时等待的部分 |
| Hot reload | 再次运行脚本会替换掉正在运行的那个副本 |
| Bootstrapper | 在安装库时编译 schema 的 Composer 插件 |

---

## 四种语言 :id=the-four-languages

> 代码以及类、方法、设置项、文件和环境变量的名称从不翻译，下面是正文中使用的词

| 英语 | 波斯语 | 中文 | 俄语 |
|------------|------------|------------|------------|
| client | کلاینت | 客户端 | клиент |
| session | نشست | 会话 | сессия |
| text session | نشست `text` | `text` 会话 | сессия `text` |
| update | آپدیت | 更新 | обновление |
| handler | هندلر | 处理器 | обработчик |
| event | رویداد | 事件 | событие |
| filter | فیلتر | 过滤器 | фильтр |
| middleware | میدل‌ور | 中间件 | middleware |
| method | متود | 方法 | метод |
| raw method | متود خام | 原始方法 | raw-метод |
| library method | متود کتابخانه | 库方法 | метод библиотеки |
| bound method | باند متود | 绑定方法 | привязанный метод |
| constructor | سازنده | 构造器 | конструктор |
| type | نوع | 类型 | тип |
| schema | اسکیما | schema | схема |
| layer | لایه | Layer | слой |
| peer | Peer | Peer | peer |
| access hash | access hash | access hash | access hash |
| auth key | کلید احراز | 授权密钥 | ключ авторизации |
| handshake | هندشیک | 握手 | рукопожатие |
| data center | دیتاسنتر | 数据中心 | дата-центр |
| authorization | احراز هویت | 授权 | авторизация |
| settings | تنظیمات | 设置 | настройки |
| configuration | پیکربندی | 配置 | конфигурация |
| database | دیتابیس | 数据库 | база данных |
| driver | درایور | 驱动 | драйвер |
| proxy | پروکسی | 代理 | прокси |
| transport | ترنسپورت | 传输层 | транспорт |
| transport protocol | پروتکل ترنسپورت | 传输协议 | транспортный протокол |
| connection | اتصال | 连接 | соединение |
| reconnection | اتصال دوباره | 重连 | переподключение |
| timeout | تایم‌اوت | 超时 | тайм-аут |
| request | درخواست | 请求 | запрос |
| invoke , call | فراخوانی | 调用 | вызов |
| asynchronous | ناهمگام | 异步 | асинхронный |
| concurrency | هم‌زمانی | 并发 | конкурентность |
| event loop | حلقه رویداد | 事件循环 | цикл событий |
| callback | Callback | 回调 | колбэк |
| hot reload | Hot Reload | 热重载 | горячая перезагрузка |
| test servers | سرورهای آزمایشی | 测试服务器 | тестовые серверы |
| production | production | 生产环境 | продакшен |
| deploy | استقرار | 部署 | развёртывание |
| environment variable | متغیر محیطی | 环境变量 | переменная окружения |
| extension | اکستنشن | 扩展 | расширение |
| plugin | پلاگین | 插件 | плагин |
| repository | مخزن | 仓库 | репозиторий |
| container | کانتینر | 容器 | контейнер |
| image | ایمیج | 镜像 | образ |
| log | لاگ | 日志 | лог |
| cache | کش | 缓存 | кеш |
| queue | صف | 队列 | очередь |
| upload | آپلود | 上传 | отправка |
| download | دانلود | 下载 | скачивание |
| bot | ربات | 机器人 | бот |
| user account | حساب کاربری | 用户账号 | пользовательский аккаунт |
| secret chat | گفتگوی محرمانه | 私密聊天 | секретный чат |
| keyboard | کیبورد | 键盘 | клавиатура |
| button | دکمه | 按钮 | кнопка |
| default | پیش‌فرض | 默认 | по умолчанию |
| required | الزامی | 必填 | обязательный |
| optional | اختیاری | 可选 | необязательный |

- 表中标明保留英文的地方，`Peer`、`access hash`、`Callback`、`Hot Reload` 和 `production` 保持英文，因为使用该语言的开发者用的就是英文词
- `production` 绝不翻译成表示在工厂里制造东西的词，它指的是真实用户所使用的环境
- 不在这张表中、并且是代码中某个事物名称的词保持英文
