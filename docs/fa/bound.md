# باند متودها

?> نکته، اینجا می‌خواهیم درباره‌ی متودهای مربوط به [هندلرهای آپدیت](fa/handlers.md) صحبت کنیم، اگر از attribute های اختصاصی هندلر در کتابخانه استفاده کنید، متودهای آماده‌ای در اختیارتان می‌گذارند که کار را برایتان آسان‌تر می‌کند. با این حال استفاده از آن‌ها کاملا اختیاری است

---

```php
use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;

#[Filter(new NewMessage())]
function newMessage(Incoming $update) : void {
	$update->reply('I got your message in the chat '.$update->getPeerId());
	$update->reaction('👍');
}
```

- باند متود روی خود آپدیت فراخوانی می‌شود و از قبل چت و پیام را می‌شناسد، پس فقط چیزهای باقی‌مانده را به آن می‌دهید
- علاوه بر آن‌ها، هر [متود کتابخانه](fa/methods.md) را هم می‌توان روی آپدیت فراخوانی کرد، مثل `$update->get_me()`، و `$update->getClient()` کلاینت را به شما می‌دهد
- `$update->class` نام آپدیت خام است، مثل `updateNewChannelMessage`
- نوع چت به شکل متن (`private`, `group`, `supergroup`, `channel`) برای پیام‌ها در `$update->message->type` و برای callback query ها و inline query ها در `$update->type` قرار دارد
- `$update->message->format()` entity های پیام را برمی‌گرداند و هر کدام بخشی از متن را که پوشش می‌دهد در `text` دارد

---

### getPeer

> برای گرفتن input peer استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | `null` | اگر مقدار `null` بماند، همان Peer ای را برمی‌گرداند که آپدیت به آن تعلق دارد. اگر هر مقدار دیگری بدهید به [`get_input_peer`](fa/methods.md#get_input_peer) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](fa/handlers.md#ChosenInlineResult)

- [`InlineQuery`](fa/handlers.md#InlineQuery)

- [`NewStory`](fa/handlers.md#NewStory)

- [`NewJoinRequest`](fa/handlers.md#NewJoinRequest)

- [`Precheckout`](fa/handlers.md#Precheckout)

</details>

---

### getPeerId

> برای گرفتن شناسه‌ی Peer استفاده می‌شود

> [!NOTE]
> این متود هیچ پارامتری ندارد

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](fa/handlers.md#ChosenInlineResult)

- [`InlineQuery`](fa/handlers.md#InlineQuery)

- [`NewStory`](fa/handlers.md#NewStory)

- [`NewJoinRequest`](fa/handlers.md#NewJoinRequest)

- [`Precheckout`](fa/handlers.md#Precheckout)

</details>

---

### respond

> برای ارسال پیام به همان Peer استفاده می‌شود

> [!TIP]
> پارامتر `peer` برای متود `send_content` از قبل پر شده است

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [send_content](fa/methods.md#send_content) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](fa/handlers.md#ChosenInlineResult)

- [`InlineQuery`](fa/handlers.md#InlineQuery)

- [`NewStory`](fa/handlers.md#NewStory)

- [`NewJoinRequest`](fa/handlers.md#NewJoinRequest)

- [`Precheckout`](fa/handlers.md#Precheckout)

</details>

---

### reply

> برای ریپلای کردن به یک پیام از همان Peer استفاده می‌شود

> [!TIP]
> پارامتر `peer` برای متود `send_content` از قبل پر شده است

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [send_content](fa/methods.md#send_content) داده می‌شود |
| `input_reply_to` | `array` | `array()` خالی | مقادیر این متغیر به [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo) داده می‌شوند، **به جز** مقادیر `reply_to_msg_id` و `peer` و `story_id` |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### forward

> برای فوروارد کردن پیام از Peer فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | <kbd style="color : red">الزامی</kbd> | مشخص می‌کند پیام به کدام Peer فوروارد شود |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [forwardMessages](https://tl.liveproto.dev/method/messages.forwardMessages) داده می‌شود، برای استوری‌ها به [sendMedia](https://tl.liveproto.dev/method/messages.sendMedia) داده می‌شوند |
| `input_reply_to` | `array` | `array()` خالی | مقادیر این متغیر به [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo) داده می‌شوند، **از جمله** مقادیر `reply_to_msg_id` یا `peer` و `story_id` |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### edit

> برای ویرایش یک پیام در Peer فعلی استفاده می‌شود

> [!TIP]
> پارامترهای `peer` و `id` برای متود `edit_content` از قبل پر شده‌اند
> پارامتر `id` برای متود `edit_inline` از قبل پر شده است

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [edit_content](fa/methods.md#edit_content) یا [edit_inline](fa/methods.md#edit_inline) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](fa/handlers.md#ChosenInlineResult)

</details>

---

### pin

> برای پین کردن پیام فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

</details>

---

### unpin

> برای برداشتن پین پیام فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `all` | `bool` | `false` | اگر true باشد، پین همه‌ی پیام‌های چت فعلی برداشته می‌شود |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage) داده می‌شود، اگر پارامتر `all` برابر `true` باشد به [unpinAllMessages](https://tl.liveproto.dev/method/messages.unpinAllMessages) داده می‌شوند |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

</details>

---

### delete

> برای حذف پیام فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `revoke` | `true` | `null` | اگر true باشد، پیام‌ها برای همه‌ی اعضای چت حذف می‌شوند |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

</details>

---

### reaction

> برای ری‌اکشن دادن به پیام فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `reaction` | `mixed` | <kbd style="color : red">الزامی</kbd> | اگر null باشد ری‌اکشن حذف می‌شود، اگر رشته باشد همان ایموجی به عنوان ری‌اکشن انتخاب می‌شود، اگر عدد صحیح باشد ایموجی سفارشی مربوط به آن انتخاب می‌شود، و اگر آرایه باشد لیستی از ری‌اکشن‌ها هم‌زمان اعمال می‌شود (استوری فقط یک ری‌اکشن می‌گیرد، پس آرایه در آنجا پذیرفته نمی‌شود) |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [sendReaction](https://tl.liveproto.dev/method/messages.sendReaction) یا برای استوری‌ها به [sendReaction](https://tl.liveproto.dev/method/stories.sendReaction) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### paidReaction

> برای ارسال یک یا چند ری‌اکشن پولی با Telegram Star استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `count` | `int` | `1` | تعداد ری‌اکشن‌هایی که می‌خواهید روی پیام اعمال کنید |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [sendPaidReaction](https://tl.liveproto.dev/method/messages.sendPaidReaction) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

</details>

---

### answerCallback

> برای تنظیم پاسخ callback وقتی کاربر دکمه‌ای را می‌زند استفاده می‌شود (فقط ربات‌ها)

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `cache` | `int` | <kbd style="color : red">الزامی</kbd> | مدت اعتبار کش |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [setBotCallbackAnswer](https://tl.liveproto.dev/method/messages.setBotCallbackAnswer) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`CallbackQuery`](fa/handlers.md#CallbackQuery)

</details>

---

### answerInline

> برای پاسخ دادن به یک inline query استفاده می‌شود (فقط ربات‌ها)

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `results` | `array` | <kbd style="color : red">الزامی</kbd> | Vector از [نتیجه‌ها](https://tl.liveproto.dev/type/InputBotInlineResult) برای inline query |
| `cache` | `int` | <kbd style="color : red">الزامی</kbd> | بیشترین زمان به ثانیه که نتیجه‌ی inline query می‌تواند روی سرور کش شود |
| `switch_text` | `string` | `null` | متن دکمه‌ای که کاربر را به چت خصوصی با ربات می‌برد و یک پیام start با پارامتر `start_parameter` برای ربات می‌فرستد، یا متن دکمه‌ی `webapp` |
| `switch_url` | `string` | `null` | آدرس URL مربوط به `webapp` |
| `start_param` | `string` | `null` | پارامتر مربوط به `/start parameter` |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [setInlineBotResults](https://tl.liveproto.dev/method/messages.setInlineBotResults) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`InlineQuery`](fa/handlers.md#InlineQuery)

</details>

---

### getLink

> برای گرفتن لینک استوری Peer فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [exportStoryLink](https://tl.liveproto.dev/method/stories.exportStoryLink) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### getStories

> برای گرفتن همه‌ی استوری‌های Peer فعلی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [getPeerStories](https://tl.liveproto.dev/method/stories.getPeerStories) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### hideRequest

> برای مخفی کردن درخواست‌های عضویت کاربران استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `approved` | `true` | `null` | اگر true باشد درخواست پذیرفته می‌شود، در غیر این صورت رد می‌شود |
| `all` | `bool` | `false` | اگر true باشد، همه‌ی درخواست‌ها مخفی می‌شوند |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [hideAllChatJoinRequests](https://tl.liveproto.dev/method/messages.hideAllChatJoinRequests) داده می‌شود، به شرط اینکه `all` برابر `true` باشد |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`NewJoinRequest`](fa/handlers.md#NewJoinRequest)

</details>

---

### getReply

> برای گرفتن پیام / استوری‌ای که به آن ریپلای شده است استفاده می‌شود، اگر پیام به چیزی ریپلای نشده باشد `false` برگردانده می‌شود

> [!NOTE]
> این متود هیچ پارامتری ندارد

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### screenshot

> به کاربر مقابل در یک چت خصوصی اطلاع می‌دهد که از چت اسکرین‌شات گرفته شده است

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `reply_to` | `array` | `array()` خالی | مقادیر این متغیر به [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo) داده می‌شوند، به جز مقادیر `reply_to_msg_id` |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### block

> برای بلاک کردن یک کاربر استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [block](https://tl.liveproto.dev/method/contacts.block) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### unblock

> برای آنبلاک کردن یک کاربر استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [unblock](https://tl.liveproto.dev/method/contacts.unblock) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### download

> برای دانلود مدیا استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `destination` | `string` | <kbd style="color : red">الزامی</kbd> | خروجی مقصد برای انتقال. معنای آن به `TransferKind` انتخاب‌شده بستگی دارد |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [download_media](fa/methods.md#download_media) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

- [`NewStory`](fa/handlers.md#NewStory)

</details>

---

### click

> برای کلیک کردن روی دکمه‌ی پیام استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [click_button](fa/methods.md#click_button) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### format

> یک رشته‌ی ساده را با مجموعه‌ای از entity های پیام قالب‌بندی می‌کند

> [!NOTE]
> این متود هیچ پارامتری ندارد

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### resolveSuggestion

> برای تایید / رد کردن پست‌های پیشنهادی استفاده می‌شود

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [toggleSuggestedPostApproval](https://tl.liveproto.dev/method/messages.toggleSuggestedPostApproval) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- پیام‌ها
  - [`NewMessage`](fa/handlers.md#NewMessage)
  - [`MessageEdited`](fa/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](fa/handlers.md#NewScheduledMessage)

</details>

---

### approve

> از این متود برای پاسخ دادن به pre-checkout query ها استفاده کنید

| پارامتر | نوع | پیش‌فرض | توضیح |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">اختیاری</kbd> | هر پارامتر اضافه‌ای که بدهید به [setBotPrecheckoutResults](https://tl.liveproto.dev/method/messages.setBotPrecheckoutResults) داده می‌شود |

<details>
<summary style="color : slateblue">متعلق به کدام هندلرهاست ؟!</summary>

- [`Precheckout`](fa/handlers.md#Precheckout)

</details>
