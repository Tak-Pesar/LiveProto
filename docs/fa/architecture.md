# معماری

> اینجا توضیح می‌دهیم کتابخانه چطور ساخته شده، هر بخش چه کاری می‌کند و یک درخواست و یک آپدیت چه مسیری را در کد طی می‌کنند، قبل از تغییر دادن سورس کتابخانه این صفحه را بخوانید

---

## پکیج‌ها :id=packages

> LiveProto تنها نیست، کدی که اجرا می‌کنید از چهار پکیج ساخته شده و هر کدام مخزن خودش را دارد

| پکیج | چه چیزی می‌آورد |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | کلاینت، شبکه، رمزنگاری، نشست، آپدیت‌ها، فیلترها و متودهای کتابخانه، همین مخزنی که دارید می‌خوانید |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | فایل‌های اسکیمای TL (`api.tl`، `mtproto.tl`، `secret.tl`)، کامپایلری که آن‌ها را به `schema.bin` تبدیل می‌کند و کلاس‌هایی که آن را می‌خوانند، مثل `Tak\Liveproto\Tl\Schema` و `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | حلقه رویداد (Revolt یا Swoole)، سوکت‌ها، فایل‌ها، اتصال‌های دیتابیس و توابع کمکی مثل `async`، `delay` و `retry` |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` و `Tak\Attributes\ValidatorInterface`، این‌ها اعتبارسنج‌هایی مثل `#[Type('Message')]` را روی آرگومان‌های متودها اجرا می‌کنند |

- Bootstrapper از همان فضای نام `Tak\Liveproto\` استفاده می‌کند، پس کلاسی مثل `Tak\Liveproto\Tl\Schema` در پوشه‌ی `src` این مخزن نیست
- اسکیما و [لایه](fa/objects.md#layer) در Bootstrapper تغییر می‌کنند، نه اینجا
- [phpseclib](https://github.com/phpseclib/phpseclib) تنها وابستگی دیگر Composer است و در `composer.json` الزامی شده

---

## پوشه‌ها :id=folders

> همه‌چیزِ کتابخانه در پوشه‌ی `src` است و فضای نام هر پوشه `Tak\Liveproto\<Folder>` است

| پوشه | چه چیزی داخلش است |
|------------|------------|
| `src/Network` | `Client`، اتصال (`TcpClient`، `TcpTransport`)، تبادل کلید (`Handshake`، `PlainSender`)، پیام‌های رمزشده (`Sender`) و پروکسی روی TLS (`TlsHandshake`، `TlsSocket`) |
| `src/Network/Protocols` | برای هر ترنسپورت یک کلاس، `TcpFull`، `TcpAbridged`، `TcpIntermediate`، `TcpPaddedIntermediate`، `TcpObfuscated` و `Http` |
| `src/Tl` | `Caller` که فراخوانی‌های شما را به درخواست تبدیل می‌کند، `MTRequest` که یک درخواست روی خط است و `Pagination` |
| `src/Tl/Methods` | [متودهای کتابخانه](fa/methods.md) برای کلاینت، برای هر گروه یک trait |
| `src/Handlers` | `Updates` که آپدیت‌ها را مرتب می‌کند و هندلرهای شما را صدا می‌زند، `Events` که همان آبجکتی است که هندلر شما دریافت می‌کند |
| `src/Filters` | اتریبیوت `Filter`، رویدادها، فیلترهای اتریبیوتی، فیلترهای اینترفیسی و `Middleware` |
| `src/Database` | `Session`، `Content`، `CachedPeers` و درایورها (`MySQL`، `PostgreSQL`، `MongoDB`، `Redis`، `SQLite`) |
| `src/Crypto` | `Aes`، `AuthKey`، `Rsa`، `Factorizator`، `Obfuscation`، `Password` و `Rle` |
| `src/Ipc` | `SessionLocker` و `SignalHandler`، قفل نشست و سیگنال‌ها |
| `src/Errors` | `RpcError`، `NetworkError`، `TransportError`، `Security` و `errors.json` |
| `src/Enums` | [Enumها](fa/enums.md) |
| `src/Utils` | `Settings`، `Logging`، `Binary`، `Instance`، `Helper`، `Tools`، `StringTools`، `Memory` و `TlsHello` |
| `src/Attributes` | اعتبارسنج `Type` |

- `src/loader.php` را Composer بارگذاری می‌کند، نسخه‌ی PHP و اکستنشن‌ها را بررسی می‌کند و نام‌های مستعار `Tak\Liveproto\API` (`Network\Client`)، `Tak\Liveproto\Handler` (`Filters\Filter`) و `Tak\Liveproto\Errors` (`Errors\RpcError`) را تعریف می‌کند
- `src/login.php` صفحه‌ی ورود در [مرورگر](fa/running.md#in-the-browser) است و فقط وقتی کار می‌کند که `$client->start()` آن را include کرده باشد

---

## کلاینت :id=client

> `Tak\Liveproto\Network\Client` تنها کلاسی است که شما می‌سازید، از `Tak\Liveproto\Tl\Caller` ارث می‌برد و این‌ها را در سازنده‌اش می‌سازد

| آبجکت | کلاس | وظیفه |
|------------|------------|------------|
| لاگ | `Utils\Logging` | تنظیمات لاگ را می‌خواند |
| قفل | `Ipc\SignalHandler` یا `Ipc\SessionLocker` | فقط یک پروسه را روی یک نشست نگه می‌دارد، با تنظیم [Hot Reload](fa/configuration.md#hot-reload) انتخاب می‌شود و برای نشست‌های `text` و نشست‌های حافظه ساخته نمی‌شود |
| نشست | `Database\Session` | داده‌های نشست را با [درایور](fa/database.md) انتخاب‌شده بارگذاری و ذخیره می‌کند |
| هندلر | `Handlers\Updates` | هندلرهای شما و وضعیت آپدیت‌ها را نگه می‌دارد |

> و این کارهایی است که `$client->start()` انجام می‌دهد، به همین ترتیب

1. قفل نشست را می‌گیرد
2. وصل می‌شود، `connect()` ترنسپورت را باز می‌کند، اگر نشست کلید احراز (auth key) نداشته باشد با `Handshake` یک کلید تازه می‌سازد، `Sender` را می‌سازد و `initConnection` را داخل `invokeWithLayer` همراه با `help.getConfig` می‌فرستد
3. اگر نشست احراز نشده باشد وارد حساب می‌شود، در CLI با پرسش‌های ترمینال و در مرورگر با صفحه‌ی ورود
4. توابع و کلاس‌هایی را که اتریبیوت `#[Filter]` دارند ثبت می‌کند
5. اگر تنظیم [Takeout](fa/configuration.md#takeout) مقدار داشته باشد نشست takeout را باز می‌کند
6. وضعیت آپدیت‌ها را بارگذاری می‌کند
7. اگر [Auto Cache Peers](fa/configuration.md#auto-cache-peers) روشن باشد کش Peerها را پر می‌کند
8. حلقه رویداد را تا وقتی کلاینت متوقف شود اجرا می‌کند، مگر این‌که `start(false)` را صدا بزنید

?> نکته، `connect()` به تنهایی فقط مرحله‌ی `2` را انجام می‌دهد، پس اسکریپتی که از `connect` و `disconnect` استفاده می‌کند نه قفل دارد، نه پرسش‌های ورود و نه هندلرهای ثبت‌شده

---

## درخواست :id=request

> این مسیر فراخوانی‌ای مثل `$client->messages->sendMessage(...)` است، از کد شما تا تلگرام و برگشت

```mermaid
flowchart LR
	A[Caller] --> B[MTRequest]
	B --> C[Sender]
	C --> D[TcpTransport]
	D --> E((Telegram))
```

| مرحله | کجا | چه اتفاقی می‌افتد |
|------------|------------|------------|
| 1 | `Tl\Caller` | `messages` یک پراپرتی واقعی نیست، `__get` یک آبجکت `Properties` برمی‌گرداند که فضای نام را به خاطر می‌سپارد |
| 2 | `Properties::__call` | نام با `Schema::method` در اسکیما جست‌وجو می‌شود و [پارامترهای اضافی](fa/invoking.md#additional-parameters) کتابخانه از آرگومان‌ها جدا می‌شوند |
| 3 | `Properties::__call` | اگر خواسته باشید درخواست داخل یک پوشش قرار می‌گیرد، `invokeWithTakeout`، `invokeWithoutUpdates`، `invokeAfterMsg` یا `invokeWithBusinessConnection` |
| 4 | `Tl\MTRequest` | درخواست شکل باینری خودش و یک future برای جوابش می‌گیرد |
| 5 | `Network\Sender` | درخواست یک message id و یک sequence number می‌گیرد، با کلید احراز رمز می‌شود و در صف قرار می‌گیرد، سپس روی ترنسپورت نوشته می‌شود |
| 6 | `Network\TcpTransport` | کلاسِ [پروتکل](fa/configuration.md#protocol) بسته را با `encode` قاب‌بندی می‌کند و `TcpClient` آن را روی سوکت می‌نویسد |
| 7 | `Network\Sender` | حلقه‌ی دریافت یک بسته می‌خواند، `decode` پروتکل قاب آن را برمی‌دارد، بسته رمزگشایی می‌شود و `rpc_result` آن future درخواست را کامل می‌کند |
| 8 | `Properties::__call` | جواب به شما برگردانده می‌شود، یا `RpcError` پرتاب می‌شود |

- وقتی نام، متودی از اسکیما نباشد، با `Schema::constructor` یک سازنده با همان نام ساخته می‌شود، `$client->inputPeerSelf()` همین‌طور کار می‌کند
- وقتی سازنده هم نباشد، متودی از کلاینت با همان نام صدا زده می‌شود و بعد از آن `Call to undefined function name()` می‌گیرید
- یک `FLOOD_WAIT` که از [Flood Sleep Threshold](fa/configuration.md#flood-sleep-threshold) طولانی‌تر نباشد، خطایی با کد `500` و یک `Timeout` داخل مرحله‌ی `8` دوباره امتحان می‌شوند و شما آن‌ها را نمی‌بینید
- متودهای کتابخانه مثل `$client->send_content(...)` متودهای معمولی PHP در traitهای `src/Tl/Methods` هستند و متودهای خام را به همین شکل صدا می‌زنند
- این‌که `Sender` هنگام قطع شدن اتصال چه می‌کند در [اتصال](fa/connection.md) توضیح داده شده

---

## آپدیت :id=update

> تلگرام آپدیت‌ها را روی همان اتصال می‌فرستد، یکی از آن‌ها این‌طور به هندلر شما می‌رسد

```mermaid
flowchart LR
	A((Telegram)) --> B[Sender]
	B --> C[Updates]
	C --> D[Filters]
	D --> E[Handler]
```

| مرحله | کجا | چه اتفاقی می‌افتد |
|------------|------------|------------|
| 1 | `Network\Sender` | پیامی که جواب یک درخواست نیست به `Updates::processUpdate` داده می‌شود |
| 2 | `Handlers\Updates` | ظرف آپدیت باز می‌شود (`updates`، `updatesCombined`، `updateShort` ...) و access hash کاربران و چت‌ها ذخیره می‌شود |
| 3 | `Updates::applyUpdate` | `seq`، `qts` و `pts` با وضعیت ذخیره‌شده مقایسه می‌شوند، آپدیت تکراری رد می‌شود و آپدیت جاافتاده بازیابی را با `updates.getDifference` یا `updates.getChannelDifference` شروع می‌کند |
| 4 | `Updates::broadcastUpdate` | برای هر هندلر، اول [اینترفیس‌های](fa/handlers.md#update-filter-interfaces) پارامترهایش بررسی می‌شوند و بعد [اتریبیوت‌هایش](fa/handlers.md#update-filter-attributes) |
| 5 | `Filters\Events` | رویدادی مثل `NewMessage` آپدیت را در یک آبجکت `Handlers\Events` کپی می‌کند و [باند متودها](fa/bound.md) را به آن اضافه می‌کند |
| 6 | `Filters\Middleware` | [میدل‌ورهای](fa/handlers.md#middlewares) هندلر می‌توانند آرگومان‌ها را تغییر دهند یا جلوی فراخوانی را بگیرند |
| 7 | هندلر شما | با `async` صدا زده می‌شود، پس یک هندلر کند جلوی آپدیت بعدی را نمی‌گیرد |

- هر هندلر کپی خودش را از آپدیت می‌گیرد
- اکسپشنِ داخل یک هندلر گرفته می‌شود و با `error_log` نوشته می‌شود، کلاینت به کارش ادامه می‌دهد
- خط‌های `Update Accepted`، `Update Skipped` و `Update Missed` در [لاگ](fa/running.md#logs) از مرحله‌ی `3` می‌آیند

---

## نشست :id=session

> `Database\Session` صاحب هر چیزی است که باید بعد از ری‌استارت باقی بماند، کلید احراز، دیتاسنتر، وضعیت آپدیت‌ها و Peerهای کش‌شده

| کلاس | وظیفه |
|------------|------------|
| `Database\Session` | درایور را از روی آرگومان `storageDriver` کلاینت انتخاب می‌کند، داده‌ها را بارگذاری می‌کند و هر چه تغییر کرده را ذخیره می‌کند |
| `Database\Content` | داده‌های نشست در حافظه، بقیه‌ی کتابخانه آن را مثل یک آرایه یا یک آبجکت می‌خواند و می‌نویسد |
| `Database\CachedPeers` | کش کاربران، چت‌ها و کانال‌ها |
| `Database\AbstractDB` و `Database\AbstractPeers` | دو اینترفیسی که هر درایور دیتابیس پیاده‌سازی می‌کند |

- آدرس دیتاسنترهای تلگرام، برای سرورهای اصلی و برای [سرورهای آزمایشی](fa/testservers.md)، در `Database\Session` نوشته شده
- درایورها از اتصال‌های Asyncio استفاده می‌کنند، پس به هیچ اکستنشن دیتابیسی از PHP نیاز نیست

?> نکته، برای اضافه کردن یا تغییر دادن چیزی در یکی از این بخش‌ها، با [توسعه](fa/development.md) ادامه دهید
