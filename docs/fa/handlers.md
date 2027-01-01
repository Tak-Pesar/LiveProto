# مدیریت آپدیت‌ها

> [!TIP]
> خب، حالا برویم ببینیم آپدیت‌هایی که می‌رسند را چطور مدیریت کنیم و چطور با فیلتر رویدادها کار کنیم. این بخش خیلی جالب است :)

برای شروع، بگذارید بگویم چطور یک تابع یا یک متود از یک کلاس را به لیست دریافت‌کننده‌های آپدیت اضافه کنید

---

## چطور کار می‌کند :id=how-it-works

هندلر یک تابع، یک closure یا یک متود public از یک کلاس است، و سه چیز تعیین می‌کنند که برای یک آپدیت فراخوانی شود یا نه

- **رویداد** (event)، مثل `new NewMessage()`، نوع آپدیت را انتخاب می‌کند و [باند متودها](fa/bound.md) را به آن می‌دهد
- **فیلترهای attribute** که داخل رویداد می‌گذارید، مثل `new Command('start')` یا `new Chats(777000)`
- **فیلترهای interface** که به عنوان نوع پارامتر می‌نویسید، مثل `Incoming & IsPrivate`

```php
use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Interfaces\Incoming;

use Tak\Liveproto\Filters\Interfaces\IsPrivate;

#[Filter(new NewMessage(new Command('start')))]
function start(Incoming & IsPrivate $update) : void {
	$update->reply('Hello !');
}

$client->start();
```

- همه‌ی فیلترهای داخل یک رویداد باید برقرار باشند
- وقتی یک هندلر چند attribute از نوع `#[Filter]` دارد، یکی از آن‌ها کافی است، اولین موردی که برقرار باشد استفاده می‌شود
- در نوع‌ها، `&` یعنی همه‌ی آن‌ها و `|` یعنی یکی از آن‌ها
- هر هندلر در coroutine خودش اجرا می‌شود، پس یک هندلر کند بقیه را متوقف نمی‌کند، خطای داخل یک هندلر در error log پی‌اچ‌پی نوشته می‌شود و کلاینت به کار ادامه می‌دهد
- تابع‌هایی که attribute از نوع `#[Filter]` دارند را `$client->start()` خودش پیدا و اضافه می‌کند، برای کلاس هم وقتی خود کلاس attribute از نوع `#[Filter]` داشته باشد همین اتفاق می‌افتد، بقیه با `$client->addHandler` اضافه می‌شوند

---

## انواع رویداد اختصاصی :id=custom-event-types

namespace این‌ها `Tak\Liveproto\Filters\Events\__X__` است

### CallbackQuery

این آبجکت نشان‌دهنده‌ی یک callback query ورودی از یک دکمه‌ی callback در یک کیبورد inline است

callback query ورودی وقتی ارسال می‌شود که کاربر یک دکمه‌ی inline دارای فیلد `callback_data` را فشار دهد

### ChosenInlineResult

نشان‌دهنده‌ی نتیجه‌ای از یک inline query است که کاربر آن را انتخاب کرده و برای طرف گفتگوی خود فرستاده است

این آبجکت وقتی ارسال می‌شود که کاربر یکی از نتیجه‌های inline query ربات شما را *انتخاب* کند و آن را در چت بفرستد

### InlineQuery

این آبجکت نشان‌دهنده‌ی یک inline query ورودی است. وقتی کاربر یک query خالی بفرستد، ربات شما می‌تواند چند نتیجه‌ی پیش‌فرض یا پرطرفدار برگرداند

نشان‌دهنده‌ی یک inline query ورودی است، وقتی ارسال می‌شود که کاربر در هر چتی `@LiveProtoBot ...` را تایپ کند

### NewMessage

این آبجکت نشان‌دهنده‌ی یک پیام است

آپدیتی که نشان‌دهنده‌ی یک پیام تازه دریافت‌شده از هر نوعی است

### NewScheduledMessage

این آبجکت نشان‌دهنده‌ی یک پیام است

وقتی اجرا می‌شود که یک پیام زمان‌بندی‌شده (که با `sendMessage` و `schedule_date` تنظیم شده) واقعا ارسال شود

### MessageEdited

این آبجکت نشان‌دهنده‌ی یک پیام است

وقتی ارسال می‌شود که یک پیام ویرایش شود (متن یا کپشن مدیا)

### NewJoinRequest

نشان‌دهنده‌ی یک درخواست عضویت است که به یک چت فرستاده شده

وقتی رخ می‌دهد که کاربری درخواست عضویت در یک **کانال** یا **گروه** را بدهد که «تایید اعضای جدید» در آن فعال است

### NewStory

نشان‌دهنده‌ی یک استوری جدید از peer است

وقتی کسی در پروفایل کانال / حساب / گروه خود استوری بگذارد این رویداد را دریافت می‌کنید

### Precheckout

این آبجکت شامل اطلاعات یک pre-checkout query ورودی است

---

## دریافت آپدیت‌ها :id=subscribe-for-updates

اینجا چند روش دارید که آن‌ها را به شما معرفی می‌کنم

?> نکته، پیشنهاد می‌کنم اول [باند متودها](fa/bound.md) را مطالعه کنید تا بفهمید با آپدیت‌ها چه کارهایی می‌توانید انجام دهید !

---

### تابع :id=function

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\NewMessage;
use Tak\Liveproto\Filters\Events\CallbackQuery;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

#[Filter(new NewMessage())]
function newMessage(Incoming & IsPrivate $update) : void {
	$update->reaction('❤️');
}

// or //

function callbackQuery(IsPrivate $update) : void {
	$update->reaction('🔥');
}

$client->addHandler(callbackQuery(...),'unique_name',new CallbackQuery());

$client->start(); // You must start the client to receive updates
```
---

### Closure

```php
use Tak\Liveproto\Filters\Events\CallbackQuery;
use Tak\Liveproto\Filters\Events\NewMessage;

$closure = function(object $event) : void {
	$event->reaction('👎');
};

$client->addHandler($closure,'unique_name',new CallbackQuery());

// or //

foreach(['🔥','👍','❤️'] as $heart){
	$closure = fn(object $update) => $update->reaction($heart);
	/*
	All three closures live on the same line in your file, and strval(ReflectionFunction) only includes the file name and line range of the function
	So we need to come up with a unique name for them
	To differentiate them so that the handler doesn't identify them all as the same
	*/
	$client->addHandler($closure,strval('unique_name_with_'.$heart),new NewMessage());
}

$client->start(); // You must start the client to receive updates
```
---

### متودهای کلاس :id=class-methods

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\NewMessage;
use Tak\Liveproto\Filters\Events\CallbackQuery;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

final class UpdateHandler {
	#[Filter(new NewMessage())]
	public function newMessage(Incoming & IsPrivate $update) : void {
		$update->reaction('🔥');
	}
	#[Filter(new CallbackQuery())]
	public function callbackQuery(IsPrivate $update) : void {
		$update->reaction('❤️');
	}
}

$client->addHandler(new UpdateHandler);

$client->start(); // You must start the client to receive updates
```

?> نکته، فقط متودهای public که attribute از نوع `#[Filter]` دارند هندلر می‌شوند، و اگر روی خود کلاس یک attribute از نوع `#[Filter]` بگذارید دیگر به `addHandler` نیاز ندارید چون `start` آبجکت را می‌سازد و اضافه می‌کند

---

!> توجه کنید که هندلرهای بدون نوع رویداد <mark>هیچ باند متودی ندارند</mark> و کاملا خام هستند !

?> نکته، هندلر یک یا چند آپدیت خام با فیلتر `Update` نوشته می‌شود، مثل `#[Filter(new Update('updateUserStatus','updateUserTyping'))]`، نام‌ها همان [constructor های](https://tl.liveproto.dev/type/Update) نوع `Update` هستند

---

#### گرفتن همه‌ی آپدیت‌های خام :id=get-all-raw-updates

```php
use Tak\Liveproto\Filters\Filter;

// 1) function

#[Filter]
function updates(object $update) : void {
	print 'function : ';
	var_dump($update);
}

// 2) closure

$closure = function(object $update) : void {
	print 'closure : ';
	var_dump($update);
};

$client->addHandler($closure);

// 3) class method

final class AllUpdates {
	#[Filter]
	public function recipient(object $update) : void {
		print 'method : ';
		var_dump($update);
	}
}

$client->addHandler(new AllUpdates);

$client->start(); // You must start the client to receive updates
```

---

## interface های فیلتر آپدیت :id=update-filter-interfaces

namespace این‌ها `Tak\Liveproto\Filters\Interfaces\__X__` است

| interface فیلتر | با چه چیزی مطابقت دارد |
| :---: | :---: |
| **Outgoing** | پیام‌هایی که شما فرستاده‌اید (`message.out === true`) |
| **Incoming** | پیام‌هایی که دریافت کرده‌اید (`message.out === false`) |
| **IsMedia** | هر پیامی که **هر نوع** مدیا داشته باشد (عکس، ویدیو، سند و غیره) |
| **IsNotMedia** | پیام‌های **بدون** مدیا |
| **IsReply** | پیام‌هایی که **ریپلای** هستند (`message.reply_to` تنظیم شده) |
| **IsNotReply** | پیام‌هایی که ریپلای **نیستند** |
| **IsViaBot** | پیام‌هایی که **از طریق یک ربات دیگر** فرستاده شده‌اند (`message.via_bot_id` تنظیم شده) |
| **IsNotViaBot** | پیام‌هایی که از طریق ربات فرستاده **نشده‌اند** |
| **IsEdited** | پیام‌هایی که **ویرایش** شده‌اند (`message.edit_date` تنظیم شده) |
| **IsNotEdited** | پیام‌هایی که ویرایش **نشده‌اند** |
| **IsHideEdited** | پیام‌هایی با ویرایش **مخفی** (`message.edit_hide === true`) |
| **IsNotHideEdited** | پیام‌هایی که ویرایش آن‌ها **قابل مشاهده** است |
| **IsQuickReply** | پیام‌هایی که از یک **میانبر quick‑reply** استفاده کرده‌اند (`message.quick_reply_shortcut_id`) |
| **IsNotQuickReply** | پیام‌هایی که با quick‑reply فرستاده **نشده‌اند** |
| **IsMentioned** | پیام‌هایی که ربات/کاربر شما در آن‌ها **منشن** شده است (`message.mentioned === true`) |
| **IsNotMentioned** | پیام‌هایی که ربات/کاربر شما را منشن **نکرده‌اند** |
| **IsSilent** | پیام‌های بی‌صدا (`message.silent === true`، بدون نوتیفیکیشن) |
| **IsNotSilent** | پیام‌هایی که نوتیفیکیشن **دارند** |
| **IsPost** | **پست‌های** کانال (`message.post === true`) |
| **IsNotPost** | پیام‌هایی که پست کانال **نیستند** |
| **IsSuggest** | **پست‌های پیشنهادی** کانال (`message.suggested_post`) |
| **IsNotSuggest** | پیام‌هایی که پست پیشنهادی کانال **نیستند** |
| **IsPinned** | پیام‌هایی که در یک چت **پین** شده‌اند (`message.pinned === true`) |
| **IsNotPinned** | پیام‌هایی که پین **نشده‌اند** |
| **IsForwarded** | پیام‌هایی که **فوروارد** شده‌اند (`message.fwd_from` تنظیم شده) |
| **IsNotForwarded** | پیام‌هایی که فوروارد **نشده‌اند** |
| **IsBusiness** | پیام‌های «بیزینس» (دارای `connection_id`) |
| **IsNotBusiness** | پیام‌های **بدون** `connection_id` |
| **IsPrivate** | آپدیت‌هایی که از چت‌های **خصوصی** می‌آیند (1: 1) |
| **IsNotPrivate** | آپدیت‌هایی که در چت خصوصی **نیستند** (گروه‌ها، کانال‌ها) |
| **IsGroup** | آپدیت‌های یک **گروه معمولی** |
| **IsNotGroup** | آپدیت‌هایی که در گروه معمولی **نیستند** |
| **IsSuperGroup** | آپدیت‌های یک **سوپرگروه** |
| **IsNotSuperGroup** | آپدیت‌هایی که در سوپرگروه **نیستند** |
| **IsChannel** | آپدیت‌های یک **کانال** (broadcast) |
| **IsNotChannel** | آپدیت‌هایی که در کانال **نیستند** |
| **IsBot** | آپدیت‌های چت خصوصی با یک **ربات** |
| **IsNotBot** | آپدیت‌هایی که در چت خصوصی با ربات **نیستند** |
| **IsSelf** | آپدیت‌های چت خودتان (**Saved Messages**) |
| **IsNotSelf** | آپدیت‌هایی که در چت خودتان **نیستند** |
| **HasEntity** | پیام‌هایی که **انتیتی متنی** دارند (`message.entities`) |
| **HasNotEntity** | پیام‌های **بدون** انتیتی متنی |
| **HasReaction** | پیام‌های دارای **ری‌اکشن** (`message.reactions`) |
| **HasNotReaction** | پیام‌های **بدون** ری‌اکشن |
| **HasReplyMarkup** | پیام‌هایی که **reply markup از نوع inline** دارند (`message.reply_markup`) |
| **HasNotReplyMarkup** | پیام‌های **بدون** کیبورد inline |
| **HasPhoto** | پیام‌های دارای **عکس** |
| **HasNotPhoto** | پیام‌های **بدون** عکس |
| **HasGeo** | پیام‌های دارای **موقعیت مکانی خام** (`MessageMediaGeo`) |
| **HasNotGeo** | پیام‌های **بدون** مدیای موقعیت مکانی خام |
| **HasGeoLive** | پیام‌های دارای **موقعیت مکانی زنده** (`MessageMediaGeoLive`) |
| **HasNotGeoLive** | پیام‌های **بدون** موقعیت مکانی زنده |
| **HasContact** | پیام‌های دارای **کارت مخاطب** |
| **HasNotContact** | پیام‌های **بدون** کارت مخاطب |
| **HasDocument** | پیام‌های دارای **سند** (هر فایلی) |
| **HasNotDocument** | پیام‌های **بدون** سند |
| **HasWebPage** | پیام‌های دارای **پیش‌نمایش صفحه‌ی وب** |
| **HasNotWebPage** | پیام‌های **بدون** پیش‌نمایش صفحه‌ی وب |
| **HasVenue** | پیام‌های دارای **مکان** (`MessageMediaVenue`) |
| **HasNotVenue** | پیام‌های **بدون** مکان |
| **HasGame** | پیام‌های دارای **بازی** |
| **HasNotGame** | پیام‌های **بدون** بازی |
| **HasInvoice** | پیام‌های دارای **صورت‌حساب** (پرداخت) |
| **HasNotInvoice** | پیام‌های **بدون** صورت‌حساب |
| **HasPoll** | پیام‌های دارای **نظرسنجی** |
| **HasNotPoll** | پیام‌های **بدون** نظرسنجی |
| **HasDice** | پیام‌های دارای **تاس** |
| **HasNotDice** | پیام‌های **بدون** تاس |
| **HasStory** | پیام‌های دارای آپدیت **استوری** |
| **HasNotStory** | پیام‌های **بدون** آپدیت استوری |
| **Message** | هر آپدیت **پیام معمولی** |
| **NotMessage** | هر آپدیتی **به جز** پیام معمولی |
| **Callback** | هر **callback query** (`UpdateBotCallbackQuery`) |
| **NotCallback** | آپدیت‌ها **به جز** callback query ها |
| **Inline** | هر **inline query** (`UpdateBotInlineQuery`) |
| **NotInline** | آپدیت‌ها **به جز** inline query ها |

?> نکته، فیلترهای چت (`IsPrivate`, `IsGroup`, `IsSuperGroup`, `IsChannel`, `IsBot`, `IsSelf`) به چت آپدیت نگاه می‌کنند نه به فرستنده‌ی آن، چت با ربات و Saved Messages هم چت خصوصی هستند

- نوع چت به شکل متن هم در دسترس است (`private`, `group`, `supergroup`, `channel`)، برای پیام‌ها در `$update->message->type` و برای callback query ها و inline query ها در `$update->type`

---

### استفاده از interface ها :id=usage-of-interfaces

!> بعضی از این مثال‌ها غیرواقعی هستند و شاید اصلا اتفاق نیفتاده باشند، این‌ها فقط برای تمرین و یادگیری است

```php

/**
 * Incoming plain-text private messages only
 */
function onPrivateText(Incoming & IsPrivate & IsNotMedia $update) : void {
	// Fires when a user sends a text-only message in a 1:1 chat
}

/**
 * web-page preview in channel or PM
 */
function onPreviewShared((HasWebPage & IsPrivate) | (HasWebPage & IsChannel) $update) : void {
	// Fires when a link with preview is sent to you or your channel
}

/**
 * Incoming group messages that are replies and contain documents
 */
function onGroupReplyDocument(Incoming & IsGroup & IsReply & HasDocument $update) : void {
	// Fires when someone replies to a message in a basic group with a file
}

/**
 * Invoice or poll in channels
 */
function onSaleOrSurvey((HasInvoice & IsChannel) | (HasPoll & IsChannel) $update) : void {
	// Fires when invoices or polls publish in channels
}

/**
 * Outgoing channel posts with any media
 */
function onOwnChannelMedia(Outgoing & IsChannel & IsMedia $update) : void {
	// Fires when *you* post media to one of your channels
}

/**
 * Inline queries from non‑private chats (eg, groups, channels)
 */
function onGroupInline(Inline & IsNotPrivate $update) : void {
	// Fires when someone invokes your bot inline outside a 1:1 chat
}

/**
 * Incoming private messages with live‑location updates
 */
function onPrivateLiveLocation(Incoming & IsPrivate & HasGeoLive $update) : void {
	// Fires when a user shares or updates their live location in a private chat
}

/**
 * Outgoing private messages that include contact cards
 */
function onOwnContactShare(Outgoing & IsPrivate & HasContact $update) : void {
	// Fires when you share someone’s contact in a private chat
}

/**
 * Mention in channel or supergroup
 */
function onMentionInChannels((Incoming & IsMentioned & IsChannel) | (Incoming & IsMentioned & IsSuperGroup) $update) : void {
	// Fires when the bot is mentioned in a channel or supergroup
}

/**
 * Incoming private messages with inline keyboards
 */
function onPrivateInlineKeyboard(Incoming & IsPrivate & HasReplyMarkup $update) : void {
	// Fires when someone sends a message in private that includes an inline keyboard
}

```

---

## attribute های فیلتر آپدیت :id=update-filter-attributes

namespace این‌ها `Tak\Liveproto\Filters\Filter\__X__` است

| **کلاس فیلتر** | **کاربرد** | **پارامترهای constructor** | **رفتار / مقدار برگشتی** |
| :---: | :---: | :---: | :---: |
| **Update** | بر اساس نوع TL مشخص آپدیت ورودی مطابقت می‌دهد. وقتی از آن استفاده کنید که فقط می‌خواهید مثلا `UpdateNewMessage`, `UpdateBotCallbackQuery` و غیره را پردازش کنید | `string ...$updates` یک یا چند نام کوتاه کلاس (e.g. `"UpdateNewMessage"`, `"UpdateBotCallbackQuery"`) | اگر نام کلاس آپدیت (بدون حساسیت به حروف بزرگ و کوچک) یکی از نام‌های داده‌شده باشد آبجکت `$update` را برمی‌گرداند، در غیر این صورت `false` برمی‌گرداند |
| **Command** | پیام‌ها را برای دستورهای ربات (e.g. `/start`, `/help`) فیلتر می‌کند و آرگومان‌های آن‌ها را می‌گیرد | `object \| array \| string ...$commands` نام دستور (بدون اسلش) به تنهایی از پیشوند `/` استفاده می‌کند، یا نام دستور به عنوان کلید و پیشوند آن به عنوان مقدار (می‌تواند آرایه یا حتی تکی باشد، و می‌تواند رشته یا enum از نوع [`CommandType`](fa/enums.md#CommandType) باشد) | در داخل regex هایی مثل `^(?<prefix>\/)(?<command>NAME)(?<space>\s*)(?<parameter>.*)` می‌سازد، سپس کار را به **Regex** می‌سپارد. در صورت موفقیت آرایه‌ی match های گرفته‌شده را برمی‌گرداند، اگر هیچ دستوری مطابقت نداشته باشد `false` |
| **Chats** | پردازش را به آپدیت‌های چت‌ها یا کاربران مشخص محدود می‌کند. برای whitelist / blacklist کردن چت‌ها مفید است. | `int ...$ids` یک یا چند شناسه‌ی peer تلگرام (شناسه‌ی خالص کاربر / چت / کانال، بدون `-` یا `-100`) | چت **و** فرستنده‌ی آپدیت (`$update->message->peer_id` و `$update->message->from_id`، یا فرستنده‌ی callback و غیره) را با لیست مقایسه می‌کند، اگر مطابقتی باشد `true` و در غیر این صورت `false` برمی‌گرداند |
| **Regex** | الگوهای دلخواه regex پی‌اچ‌پی را روی محتوای متنی انواع مختلف آپدیت اعمال می‌کند (متن پیام، inline query، داده‌ی callback، پیش‌نویس، کپشن استوری) | `string ...$patterns` یک یا چند الگوی PCRE (e.g. `'/foo/i'`) | همه‌ی الگوها را در `$update->regex->patterns` ذخیره می‌کند، آن‌ها را روی property مناسب اجرا می‌کند و اگر هر کدام مطابقت داشته باشد آرایه‌ی ادغام‌شده‌ی capture ها را برمی‌گرداند، در غیر این صورت `false` برمی‌گرداند |

> نتیجه‌ی فیلترهای `Command` و `Regex` در آپدیت نگه داشته می‌شود

```php
#[Filter(new NewMessage(new Command('ban')))]
function ban(Incoming $update) : void {
	/* For the message "/ban 123456 spam" */
	var_dump($update->regex->matched['command']); // ban
	var_dump($update->regex->matched['parameter']); // 123456 spam
}
```

?> نکته، دستور از ابتدای متن مطابقت داده می‌شود و به حروف بزرگ و کوچک حساس است، با کلمه‌ی طولانی‌تری که با آن شروع شود هم مطابقت دارد (`/starting` برای `start`)، وقتی به قاعده‌ی دقیق نیاز دارید از فیلتر `Regex` استفاده کنید

---

### استفاده از attribute ها :id=usage-of-attributes

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\NewMessage;
use Tak\Liveproto\Filters\Events\MessageEdited;
use Tak\Liveproto\Filters\Events\CallbackQuery;
use Tak\Liveproto\Filters\Events\InlineQuery;

use Tak\Liveproto\Filters\Filter\Regex;
use Tak\Liveproto\Filters\Filter\Chats;
use Tak\Liveproto\Filters\Filter\Command;
use Tak\Liveproto\Filters\Filter\Update;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;
use Tak\Liveproto\Filters\Interfaces\IsSuperGroup;
use Tak\Liveproto\Filters\Interfaces\IsSelf;
use Tak\Liveproto\Filters\Interfaces\Inline;

use Tak\Liveproto\Enums\CommandType;

/*
 * A new message should be included wherever the `/start` command is required
 */
/*
 * The update must be incoming and be in a private chat
 */
#[Filter(new NewMessage(new Command('start')))]
function newMessage(Incoming & IsPrivate $update) : void {
	list($message,$entities) = $update->markdown('👋 **__Hello__** , _welcome to ||the bot developed with||_ [LiveProto](https://t.me/LiveProtoChat) !');
	$replymarkup = $update->replyInlineMarkup(rows : array(
		$update->keyboardInlineButtonRow(buttons : array(
			$update->keyboardInlineButton(text : 'callback button',type : $update->inlineButtonTypeCallback(data : 'test callback')),$update->keyboardInlineButton(text : 'url button',type : $update->inlineButtonTypeUrl(url : 'https://telegram.org'))
		)),
		$update->keyboardInlineButtonRow(buttons : array(
			$update->keyboardInlineButton(text : 'switch button',type : $update->inlineButtonTypeSwitchInline(query : 'switch query'))
		)),
	));
	$update->reply(message : $message,entities : $entities,reply_markup : $replymarkup);
}

/*
 * The update must be an inline query and the query must match according to regex `~^switch\s(.+)$~`
 */
/*
 * The update should be in private chat and also somewhere I can see it ( IsSelf )
 */
#[Filter(new InlineQuery(new Regex('~^switch\s(?<sth>.+)$~')))]
function inlineQuery(IsSelf | IsPrivate $update) : void {
	$sth = $update->regex->matched['sth'];
	$me = $update->get_me();
	/*
	Or you can do that...
	$me = $update->getClient()->get_me();
	*/
	list($message,$entities) = $update->html('😉 Your input : <q>'.htmlspecialchars($sth,ENT_HTML5).'</q>');
	$replymarkup = $update->replyInlineMarkup(rows : array(
		$update->keyboardInlineButtonRow(buttons : array(
			$update->keyboardInlineButton(text : 'Hi',type : $update->inlineButtonTypeCallback(data : '/Hello World')),$update->keyboardInlineButton(text : 'go to bot',type : $update->inlineButtonTypeUrl(url : 'https://t.me/'.$me->username))
		)),
		$update->keyboardInlineButtonRow(buttons : array(
			$update->keyboardInlineButton(text : 'switch button',type : $update->inlineButtonTypeSwitchInline(query : 'switch query',same_peer : true))
		)),
	));
	$results = array(
		$update->inputBotInlineResult(
			id : 'first',
			type : 'article',
			title : 'Test One',
			description : 'Hello World !',
			send_message : $update->inputBotInlineMessageText(message : $message,entities : $entities,reply_markup : $replymarkup)
		),
		$update->inputBotInlineResult(
			id : 'second',
			type : 'article',
			title : 'Test Two',
			description : 'Bye World !',
			send_message : $update->inputBotInlineMessageText(message : $message,entities : $entities)
		)
	);
	$update->answerInline(results : $results,cache : 0,switch_text : 'Start Bot');
}

/*
 * The update must be a callback query type and contain a `/Hello` command
 * OR
 * The update must be a callback query type and the data must match the regex `~(.+)\scallback$~`
 */
/*
 * The update must be inline and the event must be in private chat
 */
#[Filter(new CallbackQuery(new Command('Hello')))]
#[Filter(new CallbackQuery(new Regex('~(.+)\scallback$~')))]
function callbackQuery(IsPrivate | Inline $update) : void {
	if(isset($update->regex->matched['command']) and $update->regex->matched['parameter'] === 'World'){
		$update->answerCallback(cache : 10,message : 'Hello buddy 🙃',alert : true);
	} else {
		$me = $update->get_me();
		$update->answerCallback(cache : 0,url : 'https://t.me/'.$me->username.'?start=xxx');
	}
}

/*
 * The message must be from `7605884183` ID (@TakNone)
 * AND
 * must also be edited
 * AND
 * must be one of the commands `!pin`, `@pinned`, `/pinned`
 */
/*
 * The update must be incoming and be in a super group
 */
#[Filter(new MessageEdited(new Command(pin : CommandType::EXCLAMATION,pinned : ['@','/']),new Chats(7605884183)))]
function messageEdited(Incoming & IsSuperGroup $update) : void {
	$update->pin();
}

#[Filter(new Update('updateDeleteMessages'))]
function deleteMessages(object $update) : void {
	$client = $update->getClient();
	$peer = $client->get_input_peer('me');
	$text = '⚠️ Someone deleted some message';
	$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
}

```

---

## میدل‌ورها :id=middlewares

میدل‌ور به شما اجازه می‌دهد آپدیت‌های ورودی را قبل از رسیدن به هندلر نهایی رهگیری، بررسی و فیلتر کنید. برای منطق‌های مشترک مثل احراز هویت، محدودیت نرخ و بررسی نقش‌ها عالی است

دو روش برای پیاده‌سازی میدل‌ور در LiveProto وجود دارد: **Stacked Attributes** (اعلانی) و **Inline Fluent Builder** (تابعی)

- میدل‌ور همان آرگومان‌هایی را می‌گیرد که قرار است هندلر بگیرد
- باید آن‌ها را به شکل `array` برگرداند، چه تغییر کرده باشند چه نه، و آن‌ها به میدل‌ور بعدی و در پایان به هندلر داده می‌شوند
- اگر هر چیز دیگری برگرداند یا exception پرتاب کند، هندلر برای آن آپدیت فراخوانی نمی‌شود

---

### نوشتن یک میدل‌ور :id=writing-a-middleware

کلاس میدل‌ور از `Tak\Liveproto\Filters\Middleware` ارث‌بری می‌کند، یک attribute است و یک متود `process` دارد

```php
namespace App\Middleware;

use Tak\Liveproto\Filters\Middleware;

use Attribute;

#[Attribute(Attribute::TARGET_CLASS | Attribute::TARGET_METHOD | Attribute::TARGET_FUNCTION | Attribute::IS_REPEATABLE)]
final class RoleMiddleware extends Middleware {
	public function __construct(private readonly string $role){
	}
	public function process(mixed ...$args) : array {
		$update = current($args);
		$admins = array(7605884183);
		if($this->role === 'admin' and in_array($update->getPeerId(),$admins) === false){
			throw new \Exception('Only the admins can use it');
		}
		return $args;
	}
}
```

?> نکته، میدل‌وری که روی یک کلاس باشد روی همه‌ی هندلرهای آن اعمال می‌شود، قبل از میدل‌ورهای خود متود

---

### Stacked Attributes (سبک اعلانی) :id=stacked-attributes-declarative-style

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;

// An example of the middlewares you are going to write //

use App\Middleware\AuthMiddleware;
use App\Middleware\RateLimitMiddleware;
use App\Middleware\RoleMiddleware;

final class AdminCommands {
	#[Filter(new NewMessage())]
	#[AuthMiddleware]
	#[RateLimitMiddleware]
	#[RoleMiddleware('admin')]
	public function deleteDatabase(Incoming $update) : void {
		$update->reply('Database successfully purged !');
	}
}

$client->addHandler(new AdminCommands());

$client->start(); // You must start the client to receive updates
```

---

### Inline Fluent Builder (سبک تابعی) :id=inline-fluent-builder-functional-style

```php
$client->addHandler(function(object $update) : void {
	var_dump($update->props);
})->middleware(function(object $update) : array {
	$update->checked = true;
	$update->props = ['You can make any changes you want to the update'];
	if(time() % 2 === 0){
		return array($update);
	} else {
		throw new Exception('Condition not met, skipping handler');
	}
});

$client->start(); // You must start the client to receive updates
```

---

## گرفتن یک آپدیت :id=fetch-one-update

فرض کنید می‌خواهید منتظر یک آپدیت بمانید و بعد کارتان را انجام دهید، خب این هم یک راه

```php
/*
 * We wait for 10 seconds to receive update `updateNewEncryptedMessage` or `updateEncryption`
 */
$async = $client->fetchUpdate(updates : array('updateNewEncryptedMessage','updateEncryption'),timeout : 10);

var_dump($async->await());


/*
 * Accept an update whose date is between 10 seconds before and 10 seconds after the current time
 */
function acceptor(object $update) : bool {
	if(isset($update->date)){
		$now = time();
		return boolval(($update->date < $now + 10) and ($update->date > $now - 10));
	} else {
		return false;
	}
}
 /*
 * We wait for 10 seconds to receive update `updateEncryption` and a callback that filters updates
 */
$async = $client->fetchUpdate(updates : array('updateEncryption'),callback : acceptor(...),timeout : 10);

var_dump($async->await());
```

- آپدیتی که اینجا می‌گیرید خام است و باند متود ندارد
- وقتی زمان تمام شود `await()` یک exception پرتاب می‌کند، و `$async->cancel()` انتظار را متوقف می‌کند
- داخل یک هندلر مفید است، مثلا برای اینکه منتظر پیام بعدی همان کاربر بمانید، پارامترها را در [Client](fa/client.md) بخوانید

---

> [!TIP]
> می‌دانم مدیریت آپدیت‌ها با چیزهای آماده‌ی کتابخانه شاید برایتان کمی سخت و گیج‌کننده باشد، اگر سوالی دارید می‌توانید آن را در [گروه](https://t.me/LiveProtoChat) بپرسید
