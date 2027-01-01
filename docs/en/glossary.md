# Glossary

> Here we want to explain the words that are used in these docs and to show how each one is written in the Persian , the Chinese and the Russian docs , so that the same thing always has the same name

---

## Telegram and MTProto

| Term | Meaning |
|------------|------------|
| MTProto | The protocol of the Telegram apps , the library speaks it directly and does not use the HTTP Bot API |
| Data center ( DC ) | One of the server groups of Telegram , an account lives in one of them |
| Auth key | The key that is made with Telegram the first time a session connects , every message is encrypted with it |
| Handshake | The exchange that makes the auth key |
| TL | The language that describes the objects and the methods of Telegram |
| Schema | The list of all the objects and the methods , written in TL |
| Layer | The version number of the schema |
| Method | A request of the schema , like `messages.sendMessage` |
| Constructor | One exact shape of an object , like `inputPeerUser` |
| Type | A group of constructors , like `InputPeer` |
| TL object | An object that is made from a constructor |
| Peer | A user , a group or a channel |
| Access hash | A number that Telegram wants together with the id of a user or a channel |
| Update | Something that Telegram tells the client by itself , like a new message |
| RPC error | The error that Telegram returns for a request |
| Flood wait | The RPC error that tells you to wait some seconds before you repeat a request |
| Takeout | A session for exporting the data of an account with lower limits |
| Secret chat | A chat with end-to-end encryption |
| Test servers | Separate servers of Telegram for testing , with their own accounts |
| Production | The real servers of Telegram , or a project that is used by real users , the opposite of testing |
| MTProxy | The proxy type of Telegram |

---

## The library

| Term | Meaning |
|------------|------------|
| Client | The object of `Tak\Liveproto\Network\Client` , you do everything with it |
| Session | The saved data of one login , the auth key , the data center , the state of the updates and the cached peers |
| Text session | The whole session as one string of text , the `text` mode , you keep it yourself and nothing new is saved in it |
| Driver | The part that saves the session , like `sqlite` or `mysql` , and also the part that runs the event loop , Revolt or Swoole |
| Settings | The object of `Tak\Liveproto\Utils\Settings` that you give to the client |
| Raw method | A method of the schema that is called on the client , like `$client->messages->sendMessage(...)` |
| Library method | A method that the library wrote for your convenience , like `$client->send_content(...)` |
| Handler | Your function that is called for an update |
| Event | A filter that chooses one kind of update and prepares it for the handler , like `NewMessage` |
| Filter | A condition that an update must pass before the handler is called |
| Middleware | A class that runs before the handler and can change its arguments or stop the call |
| Bound method | A method that is added to an update , like `$update->reply(...)` |
| Transport protocol | The way a packet is framed on the connection , like `TcpFull` |
| Event loop | The part that lets many things wait at the same time in one process |
| Hot reload | Running the script again replaces the copy that was running |
| Bootstrapper | The Composer plugin that compiles the schema when the library is installed |

---

## The four languages

> The code , the names of the classes , the methods , the settings , the files and the environment variables are never translated , these are the words of the text

| English | Persian | Chinese | Russian |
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

- `Peer` , `access hash` , `Callback` , `Hot Reload` and `production` stay in English where the table says so , because the developers of that language use the English word
- `production` is never translated as a word about making things in a factory , it is the environment that the real users use
- A word that is not in this table and is the name of something in the code stays in English
