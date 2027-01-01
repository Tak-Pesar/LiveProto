# توسعه

> اینجا توضیح می‌دهیم چطور روی سورس خود کتابخانه کار کنید، چطور آن را بگیرید، هر نوع تغییر کجا انجام می‌شود و چطور قبل از فرستادن تغییرتان آن را بررسی کنید، اول [معماری](fa/architecture.md) را بخوانید

---

## گرفتن سورس

> به همه‌ی [نیازمندی‌ها](fa/installation.md#پیشنیازها) نیاز دارید، به‌علاوه‌ی `git` و [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` پکیج‌های Asyncio، Attributes، Bootstrapper و phpseclib را در پوشه‌ی `vendor` می‌آورد و Bootstrapper اسکیما را کامپایل می‌کند
- `composer.json` این مخزن از قبل پلاگین `taknone/bootstrapper` را مجاز کرده، پس Composer درباره‌ی آن سؤال نمی‌کند
- بعد از آن، اسکریپتی که در ریشه‌ی کلون باشد می‌تواند کتابخانه را با `require 'vendor/autoload.php';` بارگذاری کند و همان نسخه‌ی شما از پوشه‌ی `src` اجرا می‌شود

!> این مخزن `composer.lock` ندارد، پس `composer install` جدیدترین نسخه‌هایی از وابستگی‌ها را می‌گیرد که `composer.json` قبول می‌کند

---

## مخزن

| مسیر | چه چیزی است |
|------------|------------|
| `src` | کتابخانه، پوشه‌هایش در [معماری](fa/architecture.md#پوشهها) توضیح داده شده‌اند |
| `examples` | `bot-example.php` و `gift-notification.php`، دو اسکریپت کامل |
| `docs` | همین وب‌سایت، صفحه‌های هر زبان و سازنده‌ی سایت در `docs/site` |
| `composer.json` | پکیج، نیازمندی‌هایش و autoload برای `src` و `src/loader.php` |
| `Dockerfile`، `compose.yaml`، `.dockerignore` | ایمیج [داکر](fa/docker.md) |
| `install.sh` | [نصب‌کننده‌ی Bash](fa/installation.md#نصبکنندهی-bash) |
| `.github/workflows/php.yml` | ورک‌فلوی انتشار |
| `.github/composer.json` | پروژه‌ای که ورک‌فلوی انتشار برای ساختن فایل Phar نصب می‌کند |
| `vercel.json` | بیلد وب‌سایت مستندات روی Vercel |
| `SECURITY.md` | روش گزارش دادن یک مشکل امنیتی |

---

## کجا را تغییر دهیم

> کاری را که می‌خواهید انجام دهید در این جدول پیدا کنید، هر ردیف پایین‌تر توضیح داده شده

| می‌خواهید | بروید به |
|------------|------------|
| یک متود کتابخانه اضافه کنید یا تغییر دهید | `src/Tl/Methods` |
| یک رویداد اضافه کنید | `src/Filters/Events` |
| یک فیلتر اتریبیوتی اضافه کنید | `src/Filters/Filter` |
| یک فیلتر اینترفیسی اضافه کنید | `src/Filters/Interfaces`، `src/Filters/Interfaces.php` و `src/Handlers/Events.php` |
| یک تنظیم اضافه کنید | `src/Utils/Settings.php` |
| یک دیتابیس نشست اضافه کنید | `src/Database` |
| یک پروتکل ترنسپورت اضافه کنید | `src/Network/Protocols` و `src/Enums/ProtocolType.php` |
| توضیح یک خطای RPC را اضافه کنید | `src/Errors/errors.json` |
| اسکیما یا لایه را به‌روز کنید | مخزن [Bootstrapper](https://github.com/TakNone/Bootstrapper) |
| حلقه رویداد، سوکت‌ها یا یک اتصال دیتابیس را تغییر دهید | مخزن [Asyncio](https://github.com/TakNone/Asyncio) |

### متودهای کتابخانه

> هر فایل در `src/Tl/Methods` یک trait است و `Tak\Liveproto\Tl\Caller` از همه‌ی آن‌ها استفاده می‌کند، پس یک متود public از یک trait به متودی از کلاینت تبدیل می‌شود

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

- داخل یک trait، `$this` همان کلاینت است، پس متودهای خام و بقیه‌ی متودهای کتابخانه روی آن صدا زده می‌شوند
- نام متودهای کتابخانه به شکل `snake_case` نوشته می‌شود
- یک trait جدید باید به فهرست `use` در `Tak\Liveproto\Tl\Caller` اضافه شود
- آرگومانی که باید یک آبجکت TL از نوع مشخصی باشد اتریبیوت `#[Type('...')]` از `Tak\Liveproto\Attributes\Type` را می‌گیرد، برای نوع اشتباه `InvalidArgumentException` پرتاب می‌کند
- متودی که آرگومان‌هایش چنین اتریبیوت‌هایی دارند `protected` تعریف می‌شود، آن‌وقت فراخوانی از بیرون از `__call` در `Caller` می‌گذرد و اتریبیوت‌ها قبل از اجرای متود بررسی می‌شوند، اتریبیوت‌های یک متود `public` بررسی نمی‌شوند چون PHP آن را مستقیم صدا می‌زند

### رویدادها

> رویداد کلاسی در `src/Filters/Events` است که از `Tak\Liveproto\Filters\Filter` ارث می‌برد، متود `apply` آن هر آپدیت را دریافت می‌کند و آبجکتی را که به هندلر می‌رسد برمی‌گرداند، یا وقتی آپدیت مربوط به آن نیست `false` برمی‌گرداند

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

- این آبجکت با `Tak\Liveproto\Handlers\Events::copy($update)` ساخته می‌شود
- [باند متودها](fa/bound.md) closure هستند، رویداد یک callable در `$event->addBoundMethods` می‌گذارد و `Handlers\Updates` قبل از هندلر آن را صدا می‌زند، `src/Filters/Events/Messages.php` را ببینید
- رویداد جدید را به [هندلرهای آپدیت](fa/handlers.md#انواع-رویداد-اختصاصی) و باند متودهایش را به [باند متودها](fa/bound.md) اضافه کنید

### فیلترهای اتریبیوتی

> فیلتر اتریبیوتی کلاسی در `src/Filters/Filter` است که از همان کلاس `Filter` ارث می‌برد، `apply` وقتی آپدیت قبول شود خود آپدیت را برمی‌گرداند و وقتی قبول نشود `false`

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

### فیلترهای اینترفیسی

> فیلتر اینترفیسی یک اینترفیس خالی است و خودِ بررسی جای دیگری نوشته می‌شود، پس به سه تغییر نیاز دارد

1. یک اینترفیس خالی جدید در `src/Filters/Interfaces`
2. یک `case` با نام کامل اینترفیس در `switch` متود `Tak\Liveproto\Filters\Interfaces::check`، که برای آپدیت `true` یا `false` برمی‌گرداند
3. اضافه شدن اینترفیس به فهرست `implements` در `Tak\Liveproto\Handlers\Events`، چون هندلر یک آبجکت `Events` دریافت می‌کند و PHP نوع آن را بررسی می‌کند

!> نامی که `case` نداشته باشد همه‌ی آپدیت‌ها را قبول می‌کند، چون `default` در `switch` مقدار `true` برمی‌گرداند

### تنظیمات

> `Tak\Liveproto\Utils\Settings` برای هر تنظیم پراپرتی جدا ندارد، `set<Name>` و `get<Name>` را `__call` جواب می‌دهد و نام به بزرگی و کوچکی حروف حساس نیست

- مقدار پیش‌فرض و اعتبارسنجی هر تنظیم یک `case` در `Settings::__get` است، با نام به حروف کوچک
- تنظیمی که مقدار نگرفته باشد با `Settings::envGuess` در [متغیرهای محیطی](fa/configuration.md#متغیرهای-محیطی) هم جست‌وجو می‌شود
- تنظیم جدید را به [پیکربندی](fa/configuration.md) اضافه کنید

### دیتابیس‌های نشست

> درایور کلاسی در `src/Database` است که هر دو اینترفیس `AbstractDB` و `AbstractPeers` را پیاده‌سازی می‌کند

```php
interface AbstractDB {
	public function init(string $table) : bool;

	public function set(string $table,string $key,mixed $value,string $type) : void;

	public function get(string $table) : ? array;

	public function delete(string $table,string $key) : void;

	public function exists(string $table,string $key) : bool;
}
```

- `Tak\Liveproto\Database\Session` درایورها را خودش پیدا نمی‌کند، درایور جدید به پراپرتی خودش، `case` خودش در `load()` و `case` خودش در `save()` نیاز دارد
- نام نشست قبل از این‌که به عنوان نام جدول استفاده شود بررسی می‌شود، هر درایور قاعده‌ی خودش را در `Tak\Liveproto\Utils\Tools` دارد
- درایورهای موجود از `Tak\Asyncio\Database\connect` استفاده می‌کنند، پس حلقه رویداد را بلاک نمی‌کنند
- درایور جدید را به [دیتابیس](fa/database.md) اضافه کنید

### پروتکل‌های ترنسپورت

> پروتکل کلاسی در `src/Network/Protocols` با دو متود است، `encode` بسته را قبل از نوشته شدن قاب‌بندی می‌کند و `decode` یک بسته را از اتصال می‌خواند

```php
public function encode(string $body) : string

public function decode(object $tcpClient) : string
```

- مقدار هر case در `Tak\Liveproto\Enums\ProtocolType` نام همان کلاس است
- `Tak\Liveproto\Network\TcpTransport::connect` پروتکل را می‌سازد و آرگومان‌های سازنده برای هر case همان‌جا انتخاب می‌شوند

### خطاهای RPC

> `src/Errors/errors.json` فهرستی از پیام‌های خطا و توضیح آن‌هاست، `RpcError` برای `getDescription()` و `getValue()` از آن استفاده می‌کند

```json
{
    "2FA_CONFIRM_WAIT_%d": "Since this account is active and protected by a 2FA password, we will delete it in 1 week for security purposes. You can cancel this process at any time, you'll be able to reset your account in %d seconds.",
    "ABOUT_TOO_LONG": "About string too long."
}
```

- عددِ داخل پیام، هم در نام و هم در توضیح به شکل `%d` نوشته می‌شود
- خطایی که در این فایل نباشد هم کار می‌کند، فقط توضیحش `UNKNOWN` است

---

## سبک کدنویسی

> این مخزن نه formatter دارد و نه linter، پس سبک همان فایلی را که تغییر می‌دهید حفظ کنید، این چیزی است که سورس همه‌جا از آن استفاده می‌کند

- `declare(strict_types = 1);` در ابتدای هر فایل و `?>` در انتهای آن
- Tab برای تورفتگی
- سینتکس جایگزین برای ساختارهای کنترلی، `if(...):` با `endif;`، `foreach(...):` با `endforeach;` و `switch(...):` با `endswitch;`
- در هر خط یک `use`
- نوع برای آرگومان‌ها و مقدارهای برگشتی
- تعریف TL یک آبجکت بالای کدی که آن را مدیریت می‌کند نوشته می‌شود، بین دو کاراکتر `#`

---

## بررسی یک تغییر

!> این مخزن نه تست خودکار دارد، نه تحلیل ایستا و نه ورک‌فلویی که روی pull request اجرا شود، پس هر تغییر دستی بررسی می‌شود

1. سینتکس فایل‌هایی را که تغییر داده‌اید بررسی کنید

```bash
php -l src/Network/Client.php
```

2. اسکریپتی را اجرا کنید که از چیزی که تغییر داده‌اید استفاده می‌کند، اسکریپت‌های پوشه‌ی `examples` شروع خوبی هستند، و از [سرورهای آزمایشی](fa/testservers.md) استفاده کنید تا به حساب واقعی نیاز نباشد
3. [لاگ](fa/running.md#لاگها) آن اجرا را بخوانید
4. اگر مستندات را تغییر داده‌اید، وب‌سایت را بیلد کنید

> بخش‌هایی که در مخزن‌های دیگر هستند تست خودشان را دارند، Bootstrapper برای کامپایلر اسکیما یک پوشه‌ی `tests` دارد و Asyncio هم پوشه‌ی `tests` خودش را دارد

---

## مستندات

> وب‌سایت از فایل‌های markdown پوشه‌ی `docs` ساخته می‌شود و به Node.js نسخه‌ی `20` یا بالاتر نیاز دارد

```bash
cd docs

npm ci

npm run build
```

- `npm run dev` بیلد می‌کند، وب‌سایت را روی `http://localhost:4173` سرو می‌کند و با تغییر هر فایل دوباره بیلد می‌کند
- صفحه‌های هر زبان در `docs/<language>` هستند و سایدبار آن `_sidebar.md` در همان پوشه است
- صفحه‌ای که در یک زبان وجود نداشته باشد به انگلیسی و با یک اعلان نشان داده می‌شود
- صفحه‌ی انگلیسی منبع است، اول آن را تغییر دهید و بعد همان جا را در زبان‌های دیگر
- زبان‌ها در `docs/site/config.js` فهرست شده‌اند و متن‌های رابط کاربری هر کدام در `docs/site/locales` است
- بلوک‌های کد و لینک‌ها باید در همه‌ی زبان‌ها یکسان بمانند، فقط anchor لینکی که به یک عنوان ترجمه‌شده اشاره می‌کند تغییر می‌کند
- عنوان ترجمه‌شده `:id=` ندارد، وب‌سایت id آن را از متن خود عنوان می‌سازد: با حروف کوچک، بدون علائم نگارشی مثل `,` `.` `:` و `( )`، بدون نیم‌فاصله‌ی فارسی (ZWNJ) و با `-` به جای فاصله‌ها، و لینک از همان id استفاده می‌کند
- عنوانی که در یک صفحه تکرار شود `-1`، `-2` و به همین ترتیب می‌گیرد، `npm run build` وقتی anchor لینکی به صفحه‌ای دیگر وجود نداشته باشد هشدار می‌دهد

```markdown
## Горячая перезагрузка

[Горячая перезагрузка](ru/running.md#горячая-перезагрузка)
```

!> صفحه‌ی [متودها](fa/methods.md) در همه‌ی زبان‌ها تولید می‌شود، تغییری که دستی در `methods.md` بدهید دفعه‌ی بعد که تولید شود از بین می‌رود، تولیدکننده‌ی آن بیرون از این مخزن نگه‌داری می‌شود

---

## انتشار

> انتشار دستی انجام می‌شود، ورک‌فلوی `Build PHAR and upload to release` از تب Actions در GitHub با تگی مثل `v1.2.3` اجرا می‌شود

| مرحله | چه کاری می‌کند |
|------------|------------|
| 1 | `taknone/liveproto` را با `.github/composer.json` از Packagist نصب می‌کند |
| 2 | `liveproto.phar` را از پوشه‌ی `vendor` نصب‌شده می‌سازد |
| 3 | فایل Phar را در release همان تگ آپلود می‌کند |
| 4 | ایمیج داکر را از روی `Dockerfile` می‌سازد و با تگ `latest` push می‌کند |

- فایل Phar از نسخه‌ای ساخته می‌شود که روی Packagist است، نه از فایل‌های برنچ
- این ورک‌فلو به secretهای `DOCKERHUB_USERNAME` و `DOCKERHUB_TOKEN` مخزن نیاز دارد
