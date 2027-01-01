# کلاس Client

> کلاس `Tak\Liveproto\Network\Client` همان آبجکتی است که با آن کار می‌کنید، نشست، اتصال و هندلرها را نگه می‌دارد و هر [متود خام](fa/invoking.md) و [متود کتابخانه](fa/methods.md) روی آن فراخوانی می‌شود

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

$client = new Client('session','sqlite',$settings);
```

?> نکته، `Tak\Liveproto\API` نام کوتاه‌تر همین کلاس است، پس `new \Tak\Liveproto\API('session','sqlite',$settings)` هم کار می‌کند

---

## متودها :id=methods

- `__construct` => <kbd>void</kbd> : کلاینت تلگرام را مقداردهی اولیه می‌کند

  - <kbd>string | null $resourceName</kbd> , شناسه‌ی نشست ذخیره‌شده (یا `null` برای نشست جدیدی که قرار نیست ذخیره شود)
  - <kbd>string | null $storageDriver</kbd> , حالت کار (e.g. `"mysql"`, `"postgresql"`, `"mongodb"`, `"redis"`, `"sqlite"`, `"string"`, `"text"`) یا `null`
  - <kbd>Settings $settings</kbd> , یک نمونه از تنظیمات پیکربندی

- `connect` => <kbd>void</kbd> : یک اتصال TCP به دیتاسنتر فعلی برقرار می‌کند، اگر نشست auth key نداشته باشد آن را می‌سازد و اتصال را مقداردهی اولیه می‌کند

  - <kbd>bool $reconnect = false</kbd> , اینکه در صورت متصل بودن، اتصال دوباره اجباری شود یا نه
  - <kbd>bool $reset = false</kbd> , اینکه هنگام اتصال دوباره یک auth key جدید ساخته شود یا نه
  - <kbd>bool $origin = true</kbd> , اینکه اتصال اصلی است یا نه، اتصال اصلی مقداردهی اولیه می‌شود و با ping زنده نگه داشته می‌شود

- `init` => <kbd>void</kbd> : `initConnection` را با تنظیمات شما ارسال می‌کند و پیکربندی تلگرام را در `$client->config` نگه می‌دارد، `connect` خودش آن را فراخوانی می‌کند

- `setDC` => <kbd>void</kbd> : آی‌پی، پورت و شناسه‌ی یک دیتاسنتر را تنظیم می‌کند، آن را قبل از `connect` فراخوانی کنید

  - <kbd>string $ip</kbd> , آدرس IPv4 یا IPv6 دیتاسنتر
  - <kbd>int $port</kbd> , شماره‌ی پورت TCP
  - <kbd>int $id</kbd> , شناسه‌ی عددی دیتاسنتر

- `changeDC` => <kbd>void</kbd> : اتصال اصلی را بلافاصله به دیتاسنتر دیگری منتقل می‌کند

  - <kbd>int $dc_id</kbd> , شناسه‌ی دیتاسنتر مقصد

- `switchDC` => <kbd>self</kbd> : کلاینت دیگری برمی‌گرداند که با همان حساب به یک دیتاسنتر متصل است، اتصال اصلی تغییر نمی‌کند

  - <kbd>? int $dc_id = null</kbd> , شناسه‌ی دیتاسنتر مقصد (اگر ندهید به ترتیب بین دیتاسنترها می‌چرخد)
  - <kbd>bool $cdn = false</kbd> , اینکه endpoint نوع CDN ترجیح داده شود یا نه
  - <kbd>bool $media = false</kbd> , اینکه برای اتصال media است یا نه
  - <kbd>bool $tcpo = false</kbd> , اینکه برای اتصالی است که از [transport obfuscation](fa/enums.md#ProtocolType) پشتیبانی می‌کند یا نه
  - <kbd>bool $next = false</kbd> , اینکه به دیتاسنتر «بعدی» در لیست برود یا نه
  - <kbd>bool $renew = false</kbd> , اینکه یک اتصال سوکت جدید ساخته شود یا نه
  - <kbd>int $expires_in = 0</kbd> , زمان (به ثانیه) برای احراز موقت

- `getTemp` => <kbd>self</kbd> : کلاینتی با یک auth key موقت که به کلید دائمی bind شده است برمی‌گرداند

  - <kbd>int $dc_id</kbd> , شناسه‌ی دیتاسنتر مقصد
  - <kbd>int $expires_in</kbd> , مدت اعتبار (TTL به ثانیه) تنظیمات احراز موقت

- `cleanAuthorizations` => <kbd>void</kbd> : اتصال‌هایی را که منقضی شده‌اند حذف می‌کند

- `getAuthorizations` => <kbd>array</kbd> : اتصال‌هایی را که کلاینت به دیتاسنترها باز کرده است برمی‌گرداند

  - <kbd>mixed ...$filters</kbd> , فیلترهای اختیاری برای محدود کردن نتیجه، مثل `id : 2` یا `ip_address : '149.154.167.51'`

- `isAuthorized` => <kbd>bool</kbd> : برمی‌گرداند که کلاینت در حال حاضر احراز هویت شده است یا نه (`Authentication::LOGIN`)

- `getStep` => <kbd>Authentication</kbd> : enum [مرحله‌ی احراز هویت](fa/enums.md#Authentication) فعلی را برمی‌گرداند

- `layer` => <kbd>int</kbd> : شماره‌ی لایه‌ی اسکیمای API را برمی‌گرداند

  - <kbd>bool $secret = false</kbd> , اینکه لایه‌ی «گفتگوی محرمانه» برگردانده شود یا نه

- `registerFilteredFunctions` => <kbd>void</kbd> : هر تابعی از اسکریپت شما را که attribute از نوع `#[Filter]` دارد به عنوان [هندلر](fa/handlers.md) اضافه می‌کند، `start` خودش آن را فراخوانی می‌کند

- `registerFilteredClasses` => <kbd>void</kbd> : از هر کلاسی در اسکریپت شما که attribute از نوع `#[Filter]` دارد یک آبجکت می‌سازد و آن را به عنوان [هندلر](fa/handlers.md) اضافه می‌کند، `start` خودش آن را فراخوانی می‌کند

- `addHandler` => <kbd>object</kbd> : یک callback به عنوان هندلر آپدیت اضافه می‌کند، با آبجکتی که برمی‌گردد می‌توانید [میدل‌ور](fa/handlers.md#inline-fluent-builder-functional-style) اضافه کنید

  - <kbd>object | callable $callback</kbd> , هندلری که برای آپدیت‌های ورودی فراخوانی می‌شود
  - <kbd>? string $unique = null</kbd> , یک کلید اختیاری برای شناسایی این هندلر
  - <kbd>Filter ...$filters</kbd> , فیلترهای آپدیت که باید اعمال شوند

- `removeHandler` => <kbd>void</kbd> : هندلری را که قبلا اضافه شده است حذف می‌کند

  - <kbd>object | callable $callback</kbd> , هندلری که باید حذف شود
  - <kbd>? string $unique = null</kbd> , کلید یکتا (اگر داده شده باشد)

- `fetchUpdate` => <kbd>object</kbd> : منتظر یک آپدیت خام می‌ماند، آبجکتی که برمی‌گردد متود `await()` را دارد که آپدیت را برمی‌گرداند و متود `cancel()` را که انتظار را متوقف می‌کند

  - <kbd>array $updates</kbd> , نام آپدیت‌هایی که منتظر آن‌ها هستید، مثل `['updateNewMessage','updateNewChannelMessage']`
  - <kbd>? callable $callback = null</kbd> , یک callback برای پذیرفتن یا رد کردن آپدیت‌ها، وقتی `true` برگرداند آپدیت پذیرفته می‌شود
  - <kbd>float $timeout = 0</kbd> , تعداد ثانیه‌هایی که منتظر آپدیت می‌ماند (0 = تا رسیدن آپدیت منتظر می‌مانیم)، با تمام شدن زمان `await()` خطا پرتاب می‌کند

- `start` => <kbd>void</kbd> : متصل می‌شود، در صورت نیاز [احراز هویت](fa/authorization.md) را انجام می‌دهد، هندلرها را ثبت می‌کند و دریافت آپدیت‌ها را شروع می‌کند

  - <kbd>bool $run_until_disconnected = true</kbd> , اینکه حلقه رویداد همین‌جا تا توقف کلاینت اجرا شود یا نه، با `false` متود برمی‌گردد و کد شما ادامه پیدا می‌کند

- `stop` => <kbd>void</kbd> : اگر نشست takeout وجود داشته باشد آن را تمام می‌کند، اتصال را قطع می‌کند و قفل نشست را آزاد می‌کند

- `disconnect` => <kbd>void</kbd> : اتصال TCP را به شکل درست می‌بندد و نشست را ذخیره می‌کند

---

## ویژگی‌ها :id=properties

| ویژگی | نوع | توضیح |
|------------|------------|------------|
| `$client->settings` | `Settings` | [تنظیماتی](fa/configuration.md) که به کلاینت داده‌اید |
| `$client->connected` | `bool` | اینکه کلاینت الان متصل است یا نه |
| `$client->config` | `object` | [config](https://tl.liveproto.dev/constructor/config) تلگرام، بعد از `connect` در دسترس است |
| `$client->dcOptions` | `array` | اتصال‌هایی که کلاینت باز کرده است |
| `$client->takeoutid` | `int` | شناسه‌ی نشست [takeout](fa/configuration.md#takeout)، یا `0` |
