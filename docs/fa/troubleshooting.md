# عیب‌یابی

> اینجا پیام‌هایی را فهرست می‌کنیم که وقتی چیزی خراب می‌شود می‌بینید، این‌که هر کدام چرا پیش می‌آید و چه باید کرد، هر پیام در این صفحه دقیقا همان‌طور نوشته شده که کتابخانه آن را می‌نویسد، پس می‌توانید آن را جست‌وجو کنید

---

## نگاه اول :id=first-look

1. خط‌های آخر فایل [لاگ](fa/running.md#logs) را بخوانید، به طور پیش‌فرض `./Liveproto.log`
2. مطمئن شوید لاگ خاموش نیست، لاگ از `error_reporting` در PHP پیروی می‌کند

```php
error_reporting(E_ALL);
```

3. لاگ خطای PHP را هم نگاه کنید، خطای یک [هندلر](fa/handlers.md) با `error_log` آن‌جا نوشته می‌شود و نه در فایل لاگ کتابخانه

> یک خط از فایل لاگ این شکلی است، نام بخش، سطح، زمان و متن

```text
Client ( Info )                 [ 2026/01/01 12:00:00 ] : Connect to IP : 149.154.167.51 on line 92
```

| سطح | برای چه استفاده می‌شود |
|------------|------------|
| `Info` | کار عادی کتابخانه |
| `Notice` | چیزی که باید بدانید، مثل یک اتصال دوباره |
| `Warning` | چیزی شکست خورده و کتابخانه ادامه می‌دهد |
| `Error` | چیزی شکست خورده و یک درخواست یا یک اتصال از دست رفته |

---

## بارگذاری کتابخانه :id=loading-the-library

> این‌ها را `src/loader.php` به شکل `LogicException` پرتاب می‌کند، قبل از این‌که هیچ بخشی از کد شما اجرا شود

- `Minimum PHP version required : 8.4.0`
  - چرا: نسخه‌ی PHPای که اسکریپت را اجرا می‌کند قدیمی‌تر است
  - راه‌حل: PHP نسخه‌ی `8.4` یا بالاتر نصب کنید، با `php -v` بررسی کنید، وب‌سرور می‌تواند از PHP دیگری غیر از ترمینال استفاده کند
- `PHP must be 64-bit`
  - چرا: یک بیلد 32-bit از PHP
  - راه‌حل: یک بیلد 64-bit نصب کنید
- `Extension gmp is not loaded`
  - چرا: یک اکستنشن الزامی وجود ندارد، نام آن تغییر می‌کند
  - راه‌حل: آن را نصب و فعال کنید، با `php -m` بررسی کنید، فهرست در [نیازمندی‌ها](fa/installation.md#requirements) است

---

## ساختن کلاینت :id=creating-the-client

- `ResourceName cannot be an empty string value`
  - چرا: نام نشست `''` است
  - راه‌حل: یک نام بدهید، یا برای هر دو آرگومان `null`
- ``The `resourceName` and `storageDriver` parameters must both be null or both have string values``
  - چرا: فقط یکی از این دو `null` است
  - راه‌حل: هر دو را بدهید، یا برای نگه داشتن نشست در حافظه هر دو را `null` بگذارید
- `The database mode is invalid ! It must be one of the modes of string , sqlite , mysql , postgresql , mongodb , redis , text !`
  - چرا: آرگومان دوم نام یک درایور نیست
  - راه‌حل: یکی از نام‌های [دیتابیس](fa/database.md) را استفاده کنید
- `resourceName : must ...`
  - چرا: نام نشست نمی‌تواند نام یک جدول در آن دیتابیس باشد
  - راه‌حل: از قاعده‌ای که پیام می‌گوید پیروی کنید، فقط حروف، ارقام و `_` همه‌جا کار می‌کنند
- `Server parameter for mysql database is empty !`
  - چرا: یکی از [تنظیمات دیتابیس](fa/configuration.md#database-settings) برای درایور مقدار نگرفته، برای `Username`، `Password` و `Database` و برای بقیه‌ی درایورها هم همین‌طور است
  - راه‌حل: آن را در تنظیمات مقدار بدهید
- `In the Settings , a valid value for the API ID has not been set`
  - چرا: API ID صفر یا منفی است
  - راه‌حل: عددی را که از [my.telegram.org](https://my.telegram.org) گرفته‌اید بگذارید
- `In the Settings , a valid value for the API HASH has not been set`
  - چرا: API HASH دقیقا `32` کاراکتر نیست
  - راه‌حل: دوباره آن را کپی کنید
- ``The `type` parameter value must be set in the proxy``
  - چرا: تنظیم [پروکسی](fa/configuration.md#proxy) نوع ندارد، برای `address` هم پیام‌های مشابهی هست
  - راه‌حل: تنظیم پروکسی را درست کنید

---

## اتصال :id=connecting

- `Connection closed by remote host ( EOF ) !`
  - چرا: سرور یا پروکسی اتصال را بسته
  - راه‌حل: کلاینت خودش [دوباره وصل می‌شود](fa/connection.md#reconnection)، اگر در اولین اتصال پیش می‌آید شبکه و پروکسی را بررسی کنید و [شبکه‌های فیلترشده](fa/connection.md#filtered-networks) را بخوانید
- `The server did not answer the handshake in time !`
  - چرا: هنگام ساخته شدن کلید احراز جوابی نیامده
  - راه‌حل: مثل مورد بالا، و می‌توان `HANDSHAKE_TIMEOUT` را بیشتر کرد
- `The connection stalled in the middle of a packet !`
  - چرا: یک بسته به موقع کامل نرسیده
  - راه‌حل: [اتصال‌های گیرکرده](fa/connection.md#stalled-connections) را بخوانید
- `The TLS handshake with the proxy failed !`
  - چرا: پروکسی TLS hello را قبول نکرده
  - راه‌حل: آدرس و secret پروکسی را بررسی کنید
- `Proxy type ... is out of supported range : socks4 , socks4a , socks5 , socks5h , http , https , mtproxy`
  - چرا: نوع پروکسی یکی از این‌ها نیست
  - راه‌حل: یکی از همین‌ها را استفاده کنید
- `The connection was completely closed !`
  - چرا: بعد از بسته شدن کلاینت یک درخواست فرستاده شده
  - راه‌حل: بعد از `stop()` یا `disconnect()` از کلاینت استفاده نکنید
- `Fingerprint not found !`
  - چرا: هیچ‌کدام از کلیدهای عمومی که سرور پیشنهاد داده برای کتابخانه شناخته‌شده نیست
  - راه‌حل: کتابخانه را به‌روز کنید، و اگر تکرار شد لاگ را بفرستید
- `Authentication failed !`
  - چرا: ساختن کلید احراز تمام نشده
  - راه‌حل: دوباره اجرا کنید، و اگر تکرار شد لاگ را بفرستید
- `The ID of the test data center must be less than 3`
  - چرا: تنظیم [DC](fa/configuration.md#dc) برابر `4` یا `5` است و [Test Mode](fa/configuration.md#test-mode) روشن است، سرورهای آزمایشی `3` دیتاسنتر دارند
  - راه‌حل: تنظیم را درست کنید

- خطاهای کلاس `Security`، مثل `Nonce from server is not equal to nonce !` یا `Received msg key does not match with expected one !`، یعنی یک جواب از بررسی‌های MTProto رد نشده، تا وقتی کلید احراز در حال ساخته شدن است خطا پرتاب می‌شود و بعد از آن در لاگ نوشته می‌شود و اتصال دوباره ساخته می‌شود
- `$client->connect()` بعد از `CONNECT_ATTEMPTS` تلاش خطا پرتاب می‌کند، جدول کلاس‌های خطا در [اتصال](fa/connection.md#errors) است

---

## ورود :id=login

- اسکریپت منتظر می‌ماند و چیزی نشان نمی‌دهد
  - چرا: در ترمینالی که کسی آن را نمی‌بیند شماره تلفن را می‌پرسد
  - راه‌حل: یک بار در ترمینال وارد حساب شوید، بعد آن را در پس‌زمینه اجرا کنید
- `Your account has a password !`
  - چرا: تایید دو مرحله‌ای روشن است
  - راه‌حل: رمز را در پرسش بعدی وارد کنید
- `The phone code is invalid !`
  - چرا: کد اشتباه است
  - راه‌حل: دوباره اجرا کنید و کد جدید را وارد کنید
- `Cli login does not support the stage your account is logged into ( ... ) !`
  - چرا: ورود در مرحله‌ای است که ترمینال نمی‌تواند آن را بپرسد
  - راه‌حل: ورود را در کد خودتان کامل کنید، [احراز هویت](fa/authorization.md) را بخوانید
- `login.php must be included from Client::start()`
  - چرا: `src/login.php` مستقیم باز شده
  - راه‌حل: آدرس اسکریپت خودتان را باز کنید، [در مرورگر](fa/running.md#in-the-browser) را بخوانید
- `One of the code / password / bot_token / web_token / email parameters must be entered in the sign_in method !`
  - چرا: `sign_in` بدون آرگومان صدا زده شده
  - راه‌حل: یکی از آن‌ها را بدهید

---

## اجرا :id=running

- `The process was stopped`
  - چرا: یک سیگنال توقف رسیده، یا همان اسکریپت در حالی که [Hot Reload](fa/running.md#hot-reload) روشن است دوباره اجرا شده
  - راه‌حل: اگر کار خودتان بوده هیچ، وگرنه پیدا کنید چه چیزی نسخه‌ی دوم را اجرا می‌کند، یک cron job یا درخواست دوم مرورگر
- `⚠️ Previous process + one more process are in the execution queue...`
  - چرا: Hot Reload خاموش است، یک نسخه در حال اجراست و یک نسخه هم از قبل منتظر است
  - راه‌حل: صبر کنید، یا نسخه‌ی در حال اجرا را متوقف کنید
- `The start request has been queued for execution !`
  - چرا: Hot Reload خاموش است و این نسخه منتظر تمام شدن نسخه‌ی در حال اجراست
  - راه‌حل: هیچ، بعد از آن شروع می‌شود
- `Signal handling requires pcntl extension !`
  - چرا: اکستنشن `pcntl` بارگذاری نشده، پس `Ctrl+C` کلاینت را تمیز متوقف نمی‌کند
  - راه‌حل: `pcntl` را نصب کنید، این اکستنشن روی ویندوز وجود ندارد
- `The session is not set up , I can not save new information !`
  - چرا: داده‌های یک نشست قبل از وصل شدن به نشست ذخیره شده‌اند
  - راه‌حل: لاگ را بفرستید، این اشتباه کد شما نیست

!> دو پروسه هرگز نباید هم‌زمان از یک نشست استفاده کنند، از نشستی که در حال اجراست چیزی کپی نکنید و به هر اسکریپت نام نشست خودش را بدهید

---

## درخواست‌ها :id=requests

- `You are not yet connected to send a request !`
  - چرا: یک متود قبل از `connect()` یا `start()`، یا بعد از متوقف شدن کلاینت صدا زده شده
  - راه‌حل: اول وصل شوید
- `Call to undefined function name()`
  - چرا: این نام نه متودی از اسکیماست، نه سازنده و نه متودی از کلاینت
  - راه‌حل: املا و فضای نام را در [مستند TL](https://tl.liveproto.dev) بررسی کنید، متودی از لایه‌ی جدیدتر به نسخه‌ی جدیدتر کتابخانه نیاز دارد
- `Namespace (...) not found !`
  - چرا: رشته‌ای که به `$client(...)` داده شده بیش از یک `.` یا `/` دارد
  - راه‌حل: آن را مثل `messages.sendMessage` بنویسید
- `$name must be ... type , given ...`
  - چرا: یک آرگومان، آبجکت TL از نوع دیگری است
  - راه‌حل: همان نوعی را که پیام می‌گوید بدهید، [آبجکت‌های TL](fa/objects.md) را بخوانید
- `A valid peer id was not found in your object`
  - چرا: آبجکتی که به عنوان Peer داده‌اید id شناخته‌شده‌ای برای کتابخانه ندارد
  - راه‌حل: id، یوزرنیم یا یک input peer بدهید
- یک `RpcError` مثل `PEER_ID_INVALID`
  - چرا: تلگرام درخواست را رد کرده
  - راه‌حل: نام را در [خطاهای RPC](fa/errors.md) پیدا کنید، `getDescription()` همان متن را می‌دهد
- `FLOOD_WAIT_X`
  - چرا: درخواست‌های خیلی زیاد، `X` تعداد ثانیه‌هاست
  - راه‌حل: صبر کنید، کلاینت خودش تا [Flood Sleep Threshold](fa/configuration.md#flood-sleep-threshold) صبر می‌کند
- `File ... not found !`
  - چرا: مسیری که به آپلود داده شده وجود ندارد
  - راه‌حل: مسیر درست را بدهید، مسیر نسبی از پوشه‌ی کاری شروع می‌شود

?> نکته، Peerای که نشست هرگز آن را ندیده با id عددی قابل استفاده نیست، تلگرام access hash آن را می‌خواهد، [Auto Cache Peers](fa/configuration.md#auto-cache-peers) را روشن کنید یا یک بار از یوزرنیم استفاده کنید

---

## آپدیت‌ها :id=updates

- یک هندلر هیچ‌وقت صدا زده نمی‌شود
  - چرا: فیلترهایش مطابقت ندارند، یا کلاس یا تابع بعد از `start()` تعریف شده
  - راه‌حل: خط‌های `Updates` را در لاگ بخوانید، می‌گویند کدام بررسی برای کدام هندلر رد شده
- یک هندلر صدا زده می‌شود و اتفاقی نمی‌افتد
  - چرا: اکسپشن پرتاب کرده
  - راه‌حل: لاگ خطای PHP را نگاه کنید، یا در هندلر `try` و `catch` بگذارید
- آپدیت‌های زمانی که اتصال قطع بوده هیچ‌وقت نمی‌رسند
  - چرا: [Receive Updates](fa/configuration.md#receive-updates) خاموش است
  - راه‌حل: آن را روشن کنید
- توابع و کلاس‌های `#[Filter]` صدا زده نمی‌شوند
  - چرا: آن‌ها را `start()` ثبت می‌کند و اسکریپت فقط از `connect()` استفاده می‌کند
  - راه‌حل: از `start()` استفاده کنید، یا آن‌ها را با `addHandler` اضافه کنید
- بعد از شروع، آپدیت‌های قدیمی می‌رسند
  - چرا: کلاینت آفلاین بوده و چیزهایی را که از دست داده بازیابی می‌کند
  - راه‌حل: این کار عادی کتابخانه است

---

## کمک گرفتن :id=asking-for-help

> وقتی در [چت](https://t.me/LiveProtoChat) سؤال می‌پرسید، این‌ها را بفرستید

- نسخه‌ی PHP و نسخه‌ی کتابخانه، و سیستم‌عامل شما
- کوتاه‌ترین اسکریپتی که مشکل را نشان می‌دهد
- پیام کامل خطا و خط‌های آخر فایل لاگ

!> شماره تلفن، API HASH، توکن ربات و نشست‌های `text` خود را از هر چیزی که می‌فرستید پاک کنید، و هرگز فایل نشست را برای کسی نفرستید، این فایل دسترسی کامل به حساب است

?> نکته، مشکل امنیتی جایش در چت نیست، آن را همان‌طور گزارش کنید که فایل `SECURITY.md` مخزن می‌گوید
