# متودها

?> نکته، در این بخش فقط متودهایی را معرفی کرده‌ایم که برای راحتی کار شما با raw api هستند، و من آن‌ها را متودهای اختصاصی می‌نامم

---

## update_password()

رمز عبور حساب را با رمز جدید به‌روز می‌کند یا آن را حذف می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> اگر مقدار پارامتر `$new` برابر null باشد، `2FA` حذف می‌شود

##### <pre>آرگومان‌ها</pre>
- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - رمز عبور فعلی (در صورت نیاز)، وقتی null باشد از رمز عبور ذخیره‌شده در نشست استفاده می‌شود

- new(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - رمز عبور جدیدی که باید تنظیم شود

- hint(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - راهنمای رمز عبور برای بازیابی

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - ایمیل بازیابی برای ریست کردن رمز عبور

##### <pre>مقدار برگشتی</pre>
Bool

##### <pre>مثال</pre>
```php
$client->update_password(password : 'oldPass',new : 'newPass',hint : 'MyHint',email : 'user@example.com');
```

---

## send_email_code()

یک کد تایید به ایمیل داده‌شده می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- email(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - آدرس ایمیلی که کد تایید به آن فرستاده می‌شود

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('پیش‌فرض : EmailPurpose::LOGINSETUP')">اختیاری</kbd> :
  - هدف درخواست تایید ایمیل، یکی از case های [`EmailPurpose`](fa/enums.md#EmailPurpose)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentEmailCode](https://tl.liveproto.dev/type/account.SentEmailCode)

##### <pre>مثال</pre>
```php
$client->send_email_code(email : 'user@example.com');
```

---

## verify_email()

یک ایمیل را با کد داده‌شده تایید می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- code(<small>string</small>,<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - کد تاییدی که به ایمیل فرستاده شده است

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('پیش‌فرض : EmailPurpose::LOGINSETUP')">اختیاری</kbd> :
  - هدفی که تایید ایمیل برای آن انجام می‌شود، یکی از case های [`EmailPurpose`](fa/enums.md#EmailPurpose)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [EmailVerified](https://tl.liveproto.dev/type/account.EmailVerified)

##### <pre>مثال</pre>
```php
$client->verify_email(code : 123456);
```

---

## send_code()

کد تایید را به شماره تلفن داده‌شده می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- phone_number(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - شماره تلفنی که کد به آن فرستاده می‌شود

- ...settings(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به constructor با نام [codeSettings](https://tl.liveproto.dev/constructor/codeSettings) داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>مثال</pre>
```php
$client->send_code(phone_number : '+1234567890');

$client->send_code(phone_number : '+8884567890', unknown_number : true);
```

---

## sign_in()

با یک کاربر یا ربات موجود وارد تلگرام می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- code(<small>string</small>,<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کدی که تلگرام فرستاده است. اگر آن را از طریق اپلیکیشن فرستاده باشید بلافاصله منقضی می‌شود

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - رمز عبور 2FA، وقتی exception با نام `SESSION_PASSWORD_NEEDED` پرتاب شود لازم است

- bot_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - برای ورود به عنوان ربات استفاده می‌شود

- web_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - برای ورود از طریق وب تلگرام استفاده می‌شود

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کدی که تلگرام به ایمیل ورود حساب فرستاده است، وقتی استفاده می‌شود که کد از طریق ایمیل تحویل داده شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization)

##### <pre>مثال</pre>
```php
$client->sign_in(code : 12345);

$client->sign_in(email : '123456');

$client->sign_in(password : 'HelloWorld');

$client->sign_in(bot_token : '4839574812:AAFD39kkdpWt3ywyRZergyOLMaJhac60qc');
```

---

## sign_up()

این متود برای ساخت یک حساب جدید استفاده می‌شود و کلاینت شما باید [رسمی](fa/configuration.md#Params) باشد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- first_name(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - یک نام برای حساب خود تنظیم کنید

- last_name(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - یک نام خانوادگی برای حساب خود تنظیم کنید

##### <pre>مقدار برگشتی</pre>
یک نمونه از [auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization)

##### <pre>مثال</pre>
```php
$client->sign_up(first_name : 'Tak', last_name : 'None');
```

---

## resend_code()

کد تایید را دوباره می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>مثال</pre>
```php
$client->resend_code();
```

---

## cancel_code()

کد تایید را لغو می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>مقدار برگشتی</pre>
Bool

##### <pre>مثال</pre>
```php
$client->cancel_code();
```

---

## reset_login_email()

ایمیل ورود را ریست می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>مثال</pre>
```php
$client->reset_login_email();
```

---

## firebase_sms()

این متود برای ارسال کد از طریق SMS استفاده می‌شود و کلاینت شما باید [رسمی](fa/configuration.md#Params) باشد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- safety(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - توکن Android SafetyNet، وقتی هر دو پارامتر null باشند یک توکن پیش‌فرض فرستاده می‌شود

- push(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار push secret در iOS

##### <pre>مقدار برگشتی</pre>
Bool

##### <pre>مثال</pre>
```php
$client->firebase_sms();
```

---

## log_out()

از نشست فعلی خارج می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>مقدار برگشتی</pre>
یک نمونه از [auth.LoggedOut](https://tl.liveproto.dev/type/auth.LoggedOut)

##### <pre>مثال</pre>
```php
$client->log_out();
```

---

## login_token()

یک توکن ورود می‌سازد که به شکل QR code نمایش داده می‌شود و یک کلاینت واردشده آن را اسکن می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('پیش‌فرض : array()')">اختیاری</kbd> :
  - لیست شناسه‌ی کاربرانی که از قبل وارد شده‌اند، تا با یک کاربر دو بار وارد نشوید

##### <pre>مقدار برگشتی</pre>
رشته‌ای مثل `tg://login?token=base64encodedtoken`

##### <pre>مثال</pre>
```php
$client->login_token();
```

---

## accept_token()

یک توکن ورود را که در QR code قرار دارد می‌پذیرد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- token(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - توکن ورود داخل QR code، به شکل لینک `tg://login?token=...` یا خود توکن خام

##### <pre>مقدار برگشتی</pre>
یک نمونه از [Authorization](https://tl.liveproto.dev/type/Authorization)

##### <pre>مثال</pre>
```php
$client->accept_token(token : 'tg://login?token=base64encodedtoken');
```

---

## wait_token()

منتظر می‌ماند تا توکن ورود توسط کلاینت دیگری پذیرفته شود، سپس ورود را کامل می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('پیش‌فرض : array()')">اختیاری</kbd> :
  - لیست شناسه‌ی کاربرانی که از قبل وارد شده‌اند، تا با یک کاربر دو بار وارد نشوید

- timeout(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 30')">اختیاری</kbd> :
  - بیشترین زمان انتظار به ثانیه

##### <pre>مقدار برگشتی</pre>
Void

##### <pre>مثال</pre>
```php
$token = $client->login_token();

echo 'Show this link as a QR code : ' , $token , PHP_EOL;

$client->wait_token(timeout : 60);
```

---

## create_reply_markup()

یک reply markup تلگرام از کیبورد معمولی، کیبورد inline، درخواست حذف کیبورد یا درخواست force-reply می‌سازد. ردیف‌ها و دکمه‌های کیبورد به آبجکت‌های reply markup متناظر در MTProto تبدیل می‌شوند

قابل استفاده برای :
- [ ] کاربران
- [x] ربات‌ها

> [!NOTE]
> در هر بار فقط یک نوع markup می‌تواند ساخته شود. اگر چند گزینه داده شود، اولویت با کیبورد است، سپس کیبورد inline، سپس حذف کیبورد و سپس force reply

##### <pre>آرگومان‌ها</pre>
- keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک آرایه‌ی دوبعدی شامل دکمه‌های کیبورد معمولی. هر آرایه‌ی داخلی یک ردیف از دکمه‌ها است

- inline_keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک آرایه‌ی دوبعدی شامل دکمه‌های کیبورد inline. هر آرایه‌ی داخلی یک ردیف از دکمه‌های inline است

- remove_keyboard(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، یک markup حذف کیبورد می‌سازد که به کلاینت‌های تلگرام می‌گوید کیبورد سفارشی نمایش‌داده‌شده را حذف کنند

- force_reply(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، یک markup از نوع force-reply می‌سازد که از کلاینت تلگرام می‌خواهد رابط ریپلای را به کاربر نمایش دهد

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - پارامترهای اضافه‌ای که مستقیم به constructor ساخته‌شده‌ی reply markup تلگرام داده می‌شوند (e.g. `resize`, `single_use`, `placeholder`)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)

##### <pre>مثال</pre>
```php
$inputReplyMarkup = $client->create_reply_markup(
	keyboard : [
		[['text'=>'Hello','icon_custom_emoji_id'=>'5820916017458583465'],['text'=>'World','icon_custom_emoji_id'=>'5820916017458583465']]
	]
);

$inputReplyMarkup = $client->create_reply_markup(
	inline_keyboard : [
		[['text'=>'Website','url'=>'https://docs.liveproto.dev','icon_custom_emoji_id'=>'5820916017458583465','style'=>'danger']],
		[['text'=>'Channel','url'=>'https://liveproto.t.me','icon_custom_emoji_id'=>'5820916017458583465','style'=>'success']]
	]
);

$inputReplyMarkup = $client->create_reply_markup(
	remove_keyboard : true
);

$inputReplyMarkup = $client->create_reply_markup(
	force_reply : true
);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'Testing ReplyMarkups',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),reply_markup : $inputReplyMarkup);
```

---

## compose_row()

آرایه‌ای از تعریف دکمه‌ها به سبک Bot API را به یک آبجکت ردیف دکمه‌ی کیبورد تلگرام تبدیل می‌کند

قابل استفاده برای :
- [ ] کاربران
- [x] ربات‌ها

> [!NOTE]
> از همه‌ی انواع رایج دکمه‌های تلگرام پشتیبانی می‌کند، از جمله URL، callback، web app، login URL، request user، request chat، request contact، request location، inline query، پرداخت، copy text و موارد دیگر

##### <pre>آرگومان‌ها</pre>
- buttons(<small>array</small>) <kbd style="color : red">الزامی</kbd> :
  - آرایه‌ای از تعریف دکمه‌ها. هر دکمه باید یک آرایه‌ی associative باشد که دست‌کم یک فیلد text و property های مورد نیاز نوع دکمه‌ی خود را دارد

- inline(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - تعیین می‌کند دکمه‌ها به شکل دکمه‌های کیبورد inline ساخته شوند یا نه. وقتی false باشد دکمه‌های کیبورد معمولی ساخته می‌شوند

##### <pre>مقدار برگشتی</pre>
یک نمونه از [KeyboardButtonRow](https://tl.liveproto.dev/constructor/keyboardButtonRow) یا [KeyboardInlineButtonRow](https://tl.liveproto.dev/constructor/keyboardInlineButtonRow)

##### <pre>مثال</pre>
```php
$buttonRowOne = $client->compose_row([
	[
		'text'=>'Visit Website',
		'url'=>'https://docs.liveproto.dev',
		'style'=>'primary'
	],
	[
		'text'=>'Callback Button',
		'callback_data'=>'hello',
		'icon_custom_emoji_id'=>'5820916017458583465'
	]
],inline : true);

$buttonRowTwo = $client->compose_row([
	[
		'text'=>'Open Mini App',
		'web_app'=>[
			'url'=>'https://tl.liveproto.dev'
		]
	]
],inline : true);

$inputReplyMarkup = $client->replyInlineMarkup(rows : array($buttonRowOne,$buttonRowTwo));


$buttonRow = $client->compose_row([
	[
		'text'=>'Share Contact',
		'request_contact'=>true
	],
	[
		'text'=>'Share Location',
		'request_location'=>true
	]
],inline : false);

$inputReplyMarkup = $client->replyKeyboardMarkup(rows : array($buttonRow));


$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'Testing ReplyMarkups',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),reply_markup : $inputReplyMarkup);
```

---

## click_button()

روی یکی از دکمه‌های reply markup یک پیام کلیک می‌کند، دکمه با موقعیت، متن، callback data، query یا یک فیلتر پیدا می‌شود

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- message(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت پیامی که دکمه را دارد، یک نمونه از [Message](https://tl.liveproto.dev/type/Message)

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اندیس ردیف دکمه، وقتی `j` داده نشود اندیس دکمه با شمارش در همه‌ی ردیف‌ها است، هر دو از 0 شروع می‌شوند

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اندیس ستون دکمه

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - متن دکمه‌ای که باید کلیک شود

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار callback data دکمه

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار query یک دکمه‌ی switch inline

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - تابعی برای فیلتر کردن دکمه‌ها، هر دکمه را دریافت می‌کند و روی اولین دکمه‌ای که برای آن true برگرداند کلیک می‌شود

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - این برای دکمه‌هایی است که به 2FA نیاز دارند، وقتی null باشد از رمز عبور ذخیره‌شده در نشست استفاده می‌شود

- contact(<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - برای اشتراک‌گذاری مخاطب، آرایه‌ای شامل `phone` و `firstname` (`lastname` و `vcard` اختیاری هستند)، وقتی null باشد مخاطب خود شما به اشتراک گذاشته می‌شود

- geo(<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - برای اشتراک‌گذاری موقعیت مکانی، آرایه‌ای شامل `lat` و `long`

- poll(<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اطلاعات نظرسنجی که برای دکمه‌ی request-poll استفاده می‌شود. آرایه باید شامل question و answers باشد

- platform(<small>string</small>) <kbd onclick = "alert('پیش‌فرض : android')">اختیاری</kbd> :
  - پلتفرم کلاینت که هنگام باز کردن دکمه‌ی WebView یا Simple WebView به تلگرام داده می‌شود

- chat(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - peer ای که وقتی دکمه به انتخاب یا رفتن به چت دیگری نیاز دارد استفاده می‌شود، مثل دکمه‌های request-peer یا switch-inline

##### <pre>مقدار برگشتی</pre>
نتیجه‌ای که متود تلگرام مربوط به دکمه‌ی انتخاب‌شده برمی‌گرداند، مثل یک پیام، پاسخ callback، نتیجه‌ی احراز URL، فرم پرداخت، نتیجه‌ی inline query یا آبجکت دیگری از MTProto

##### <pre>مثال</pre>
```php
$client->click_button(message : $message,i : 0,j : 1);

$client->click_button(message : $message,text : 'Click me');

$client->click_button(message : $message,data : 'Confirm');

$client->click_button(message : $message,filter : function(object $button) : bool {
	if(isset($button->text) and str_starts_with($button->text,'X...')){
		/* ✅ Yes, I want to click this button */
		return true;
	} else {
		/* ❌ No, this is not the button I want */
		return false;
	}
});

$client->click_button(message : $message,text : 'Share location',geo : ['lat'=>35.6892,'long'=>51.3890]);

$client->click_button(message : $message,text : 'Share contact',contact : ['phone'=>'+123456789','firstname'=>'Tak','lastname'=>'None']);
```

---

## get_button()

یک دکمه را در reply markup بدون کلیک کردن روی آن پیدا می‌کند، دکمه با موقعیت، متن، callback data، query یا یک فیلتر پیدا می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> وقتی هیچ دکمه‌ای مطابقت نداشته باشد یک exception پرتاب می‌شود

##### <pre>آرگومان‌ها</pre>
- reply_markup(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار reply markup یک پیام، یک نمونه از [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اندیس ردیف دکمه، وقتی `j` داده نشود اندیس دکمه با شمارش در همه‌ی ردیف‌ها است، هر دو از 0 شروع می‌شوند

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اندیس ستون دکمه

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - متن دکمه

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار callback data دکمه

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار query یک دکمه‌ی switch inline

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - تابعی برای فیلتر کردن دکمه‌ها، هر دکمه را دریافت می‌کند و اولین دکمه‌ای که برای آن true برگرداند برگردانده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [KeyboardButton](https://tl.liveproto.dev/type/KeyboardButton) یا [KeyboardInlineButton](https://tl.liveproto.dev/type/KeyboardInlineButton)

##### <pre>مثال</pre>
```php
$button = $client->get_button(reply_markup : $message->reply_markup,text : 'Click me');

echo 'Button type : ' , $button->type->getClass() , PHP_EOL;
```

---

## get_dialogs()

لیستی از دیالوگ‌ها را می‌گیرد (چت‌ها، گروه‌ها، کانال‌ها و غیره...)

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - peer ای که به عنوان offset برای صفحه‌بندی استفاده می‌شود

- offset(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - تعداد دیالوگ‌هایی که باید رد شوند، فقط روی دیالوگ‌های پین‌شده اعمال می‌شود

- offset_id(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset شناسه‌ی پیام که برای گرفتن نسبت به یک پیام مشخص استفاده می‌شود

- offset_date(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset تاریخ (unix timestamp) که برای صفحه‌بندی استفاده می‌شود

- limit(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 100')">اختیاری</kbd> :
  - بیشترین تعداد دیالوگ‌هایی که در یک درخواست / دسته گرفته می‌شود

- saved(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، از متود getSavedDialogs یا getPinnedSavedDialogs (pinned = true) استفاده می‌شود

- pinned(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، فقط دیالوگ‌های پین‌شده با متود getPinnedDialogs یا getPinnedSavedDialogs (saved = true) گرفته می‌شوند

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - تولیدکننده‌ی hash اختیاری (Closure یا آرایه‌ای از اندیس‌ها) که برای کش / اعتبارسنجی مجموعه‌ی پیام‌ها استفاده می‌شود

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر variadic اضافه‌ای که به فراخوانی‌های سطح پایین‌تر داده می‌شود (e.g., folder_id)

##### <pre>مقدار برگشتی</pre>
یک iterator که آبجکت‌هایی با property های `dialog` ([Dialog](https://tl.liveproto.dev/type/Dialog) یا [SavedDialog](https://tl.liveproto.dev/type/SavedDialog)), `message` ([Message](https://tl.liveproto.dev/type/Message)) و `peer` ([User](https://tl.liveproto.dev/type/User) یا [Chat](https://tl.liveproto.dev/type/Chat)) را yield می‌کند

##### <pre>مثال</pre>
```php
$dialogs = $client->get_dialogs(offset_peer : '@LiveProto',limit : 50);

$dialogs = $client->get_dialogs(offset_date : strtotime('- 2 days'));

$dialogs = $client->get_dialogs(pinned : true);

$dialogs = $client->get_dialogs(limit : 90,saved : true);

$dialogs = $client->get_dialogs(limit : 100,saved : true,pinned : true);

/*
 * Now let's look at the results of each of the above models
 * The results of all of them are in the form of an object that has the properties `message` , `dialog` and `peer`, It's very simple !
 */
foreach($dialogs as $item){
	try {
		echo json_encode($item->message,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
		echo json_encode($item->dialog,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
		echo json_encode($item->peer,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
	} catch(Throwable){
		var_dump($item);
	}
}
```

---

## parse_dialogs()

هر دیالوگ از یک نتیجه‌ی خام dialogs را با آخرین پیام و peer آن جفت می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- results(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - نتیجه‌ی [messages.getDialogs](https://tl.liveproto.dev/method/messages.getDialogs) یا [messages.getSavedDialogs](https://tl.liveproto.dev/method/messages.getSavedDialogs)

##### <pre>مقدار برگشتی</pre>
آرایه‌ای از آبجکت‌ها با property های `dialog`, `message` و `peer`

##### <pre>مثال</pre>
```php
$results = $client->messages->getDialogs(offset_date : 0,offset_id : 0,offset_peer : $client->inputPeerEmpty(),limit : 10,hash : 0);

foreach($client->parse_dialogs($results) as $item){
	echo 'Peer id : ' , $client->get_peer_id($item->dialog->peer) , PHP_EOL;
}
```

---

## get_difference()

تفاوت آپدیت‌ها را می‌گیرد (پیام‌ها، ویرایش‌ها و غیره...)

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> این متود یک generator برمی‌گرداند، برای پیمایش از foreach استفاده کنید

##### <pre>آرگومان‌ها</pre>
- pts(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 1')">اختیاری</kbd> :
  - آخرین PTS شناخته‌شده (Persistent Timestamp)

- date(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 1')">اختیاری</kbd> :
  - آخرین تاریخ آپدیت شناخته‌شده

- qts(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 1')">اختیاری</kbd> :
  - آخرین QTS شناخته‌شده (Queue Timestamp)

- total_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : 0x7fffffff')">اختیاری</kbd> :
  - به سادگی به سرور می‌گوید اگر difference بزرگ‌تر از `pts_total_limit` بود آن را برنگرداند، برای وقتی که pts سمت سرور خیلی بزرگ است

- pts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - بیشترین تعداد آپدیت‌های pts که در یک difference برگردانده می‌شود (`pts_limit`)

- qts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - بیشترین تعداد آپدیت‌های qts که در یک difference برگردانده می‌شود (`qts_limit`)

- deep(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اینکه وقتی difference خیلی طولانی است، به جای پریدن به جدیدترین state، قدیمی‌ترین pts ای که هنوز در دسترس است جستجو شود یا نه

##### <pre>مقدار برگشتی</pre>
یک [Generator](https://www.php.net/manual/en/class.generator) که تا وقتی difference جدیدی در دسترس باشد نمونه‌هایی از [updates.Difference](https://tl.liveproto.dev/type/updates.Difference) را yield می‌کند

##### <pre>مثال</pre>
```php
foreach($client->get_difference() as $difference){
	var_dump($difference);
}
```

---

## get_channel_difference()

آپدیت‌های تدریجی (پیام‌ها، ویرایش‌ها و رویدادهای دیگر) یک کانال مشخص را می‌گیرد

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> این متود یک generator برمی‌گرداند، برای پیمایش از foreach استفاده کنید

##### <pre>آرگومان‌ها</pre>
- channel(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی کانال می‌تواند channel ID، رشته‌ی username یا آبجکت Channel باشد، به [get_input_channel](fa/methods.md#get_input_channel) داده می‌شود

- filter(<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - فیلتر باید از نوع [ChannelMessagesFilter](https://tl.liveproto.dev/type/ChannelMessagesFilter) باشد

- pts(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 1')">اختیاری</kbd> :
  - مقدار pts فعلی این کانال، برای ادامه از جایی که متوقف شده‌اید از آخرین pts دریافت‌شده استفاده کنید

- limit(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0x7fffffff')">اختیاری</kbd> :
  - بیشترین تعداد آپدیت‌هایی که در هر درخواست گرفته می‌شود (تلگرام ممکن است محدودیت‌های خودش را اعمال کند)

##### <pre>مقدار برگشتی</pre>
یک [Generator](https://www.php.net/manual/en/class.generator) که تا وقتی آپدیت جدیدی در دسترس باشد نمونه‌هایی از [updates.ChannelDifference](https://tl.liveproto.dev/type/updates.ChannelDifference) را yield می‌کند (شامل پیام‌ها، آپدیت‌های دیگر، کاربران، چت‌ها)

##### <pre>مثال</pre>
```php
foreach($client->get_channel_difference('@LiveProto') as $channelDifference){
	var_dump($channelDifference);
}
```

---

## inputify_file_location()

برای گرفتن input file location یک مدیا استفاده می‌شود که برای دانلود آن لازم است

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- media(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مدیا می‌تواند photo, document, encryptedFile, stickerSet یا یک user, chat, channel باشد (برای عکس پروفایل آن‌ها)

- thumb_size(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اندازه‌ی thumbnail برای دانلود thumbnail (فقط برای عکس‌ها و سندها)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation)

##### <pre>مثال</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$inputFileLocation = $client->inputify_file_location(media : $document);
```

---

## perform_download()

دانلود را مطابق با transfer kind درخواست‌شده انجام می‌دهد. کار را به هندلرهای دانلود file، stream یا browser می‌سپارد و نتیجه‌ای مخصوص همان transfer kind برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- destination(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - مقصد دانلود. برای TransferKind::FILE مسیر فایل (یا یک پوشه) است، برای TransferKind::BROWSER نام فایلی است که به مرورگر فرستاده می‌شود، برای TransferKind::STREAM نادیده گرفته می‌شود و به جای آن یک generator برگردانده می‌شود

- size(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - حجم کل فایل به بایت (یا منفی / صفر وقتی نامشخص / در حال استریم است)

- dc_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی دیتاسنتری که فایل در آن ذخیره شده است (برای تغییر اتصال استفاده می‌شود)

- location(<small>InputFileLocation</small>) <kbd style="color : red">الزامی</kbd> :
  - یک آبجکت [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation) که به فایل روی سرورهای تلگرام اشاره می‌کند

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback اختیاری که با درصد پیشرفت (float) فراخوانی می‌شود. برای لغو در بعضی پیاده‌سازی‌ها false برگردانید (یا callback ای که نتیجه‌اش false شود)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی اختیاری که وقتی بایت‌های فایل رمزنگاری شده‌اند استفاده می‌شود (فایل‌های secret یا رمزنگاری‌شده‌ی CDN)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector اختیاری که برای رمزگشایی استفاده می‌شود

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - تعیین می‌کند فایل چطور منتقل شود: TransferKind::FILE (ذخیره در فایل محلی)، TransferKind::STREAM (yield کردن chunk ها) یا TransferKind::BROWSER (استریم به شکل دانلود HTTP)، [`TransferKind`](fa/enums.md#TransferKind) را ببینید

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - نوع MIME اختیاری که برای تنظیم/حدس پسوند فایل یا تنظیم Content-Type در دانلودهای مرورگر استفاده می‌شود

##### <pre>مقدار برگشتی</pre>
برای TransferKind::FILE مسیر محلی (string) را برمی‌گرداند، برای TransferKind::STREAM یک [Generator](https://www.php.net/manual/en/class.generator)، و برای TransferKind::BROWSER یک عدد صحیح وضعیت HTTP (e.g. 200/206)

##### <pre>مثال</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

$client->perform_download(destination : '/tmp/out.bin',size : 0x100000000,dc_id : 2,location : $inputFileLocation);
```

---

## apply_raw_buffer()

یک بافر بایت خام را روی transfer kind درخواست‌شده اعمال می‌کند: بایت‌ها را در فایل می‌نویسد، برای stream بایت‌ها را yield می‌کند، یا برای انتقال‌های browser یک پاسخ دانلود HTTP می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- destination(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر مقصد (string) یا گیرنده‌ی دیگری بسته به transfer kind. اگر یک پوشه داده شود نام فایل ساخته می‌شود

- bytes(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - بایت‌های خامی که نوشته، yield یا برای کلاینت فرستاده می‌شوند

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback اختیاری که با مقدار 100 فراخوانی می‌شود. اگر callback مقدار false برگرداند / await کند عملیات لغوشده در نظر گرفته می‌شود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی اختیاری، اگر داده شود بایت‌ها قبل از اعمال رمزگشایی می‌شوند

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV رمزگشایی اختیاری که همراه با key استفاده می‌شود

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - نحوه‌ی رفتار با بایت‌ها: FILE (ذخیره)، STREAM (yield) یا BROWSER (ارسال پاسخ HTTP)

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - نوع MIME اختیاری که می‌تواند برای تعیین پسوند فایل‌های ذخیره‌شده یا Content-Type مرورگر استفاده شود

##### <pre>مقدار برگشتی</pre>
برای TransferKind::FILE مسیر فایل ذخیره‌شده را به شکل string برمی‌گرداند؛ برای TransferKind::STREAM بایت‌ها را yield می‌کند (Generator)؛ برای TransferKind::BROWSER یک عدد صحیح وضعیت HTTP یا null برمی‌گرداند (در صورت HEAD یا لغو)

##### <pre>مثال</pre>
```php
$bytes = random_bytes(0xa00000);

$client->apply_raw_buffer(destination : './save.bin',bytes : $bytes);
```

---

## download_chunks()

یک فایل را به شکل chunk از تلگرام دانلود می‌کند (از CDN و درخواست‌های موازی پشتیبانی می‌کند). chunk های بایت را با کلید offset آن‌ها yield می‌کند. برای دانلودهای پرسرعت با چند اتصال و مدیریت CDN طراحی شده است

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- size(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - حجم کل فایل به بایت (یا منفی / صفر برای حجم نامشخص / استریم)

- dc_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی دیتاسنتری که مدیا در آن ذخیره شده است

- location(<small>InputFileLocation</small>) <kbd style="color : red">الزامی</kbd> :
  - یک آبجکت [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation) که به فایل روی سرورهای تلگرام اشاره می‌کند

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback اختیاری برای دریافت درصد پیشرفت (float)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی اختیاری که وقتی chunk ها رمزنگاری شده‌اند استفاده می‌شود (فایل‌های CDN یا secret)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV رمزگشایی اختیاری که همراه با key استفاده می‌شود

- offset(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset بایت که دانلود از آن شروع می‌شود

- limit(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 1024')">اختیاری</kbd> :
  - بیشترین اندازه‌ی chunk (به KB) که در هر فراخوانی قبل از تراز شدن درخواست می‌شود، فقط وقتی استفاده می‌شود که حجم نامشخص باشد

##### <pre>مقدار برگشتی</pre>
یک نمونه از [Generator](https://www.php.net/manual/en/class.generator) که رشته‌های بایت را با کلید offset آن‌ها yield می‌کند (int => string)

##### <pre>مثال</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

foreach($client->download_chunks(size : 0x100000000,dc_id : 2,location : $inputFileLocation) as $offset => $bytes){
	// write $bytes at $offset //
}
```

---

## download_browser()

یک فایل را با رعایت درخواست‌های Range برای کلاینت HTTP استریم می‌کند. هدرهای HTTP مناسب را می‌فرستد و بافرهای بایت را مستقیم چاپ می‌کند. کد وضعیت HTTP (200 یا 206 و غیره) یا در صورت HEAD / لغو / خطا مقدار null را برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - نام فایلی که به مرورگر نشان داده می‌شود (یا خالی برای ساختن نام از روی file location)

- mime_type(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - نوع MIME که برای تنظیم هدر Content-Type و تعیین پسوند فایل استفاده می‌شود

- size(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - حجم کل فایل روی سرور به بایت

- dc_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی دیتاسنتر فایل

- location(<small>InputFileLocation</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار input location فایل روی سرور

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback پیشرفت اختیاری برای به‌روزرسانی پیشرفت استریم

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی اختیاری برای chunk های رمزنگاری‌شده

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV رمزگشایی اختیاری

##### <pre>مقدار برگشتی</pre>
یک عدد صحیح کد وضعیت HTTP (200 یا 206) وقتی بایت‌ها فرستاده شده باشند، یا null برای درخواست‌های HEAD یا وقتی دانلود لغو شده / شکست خورده باشد

##### <pre>مثال</pre>
```php
$status = $client->download_browser(path : 'compressed',mime_type : 'application/zip',size : 100 * 1024 * 1024,dc_id : 4,location : $location);

if($status === 206){
	/* partial content was served */
}
```

---

## download_file()

یک فایل کامل را با مصرف generator متود download_chunks و نوشتن chunk ها در یک فایل محلی روی دیسک دانلود می‌کند. در صورت امکان پسوند فایل را تنظیم می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر فایل مقصد (می‌تواند یک پوشه باشد - نام فایل ساخته می‌شود)

- mime_type(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - نوع MIME که اگر پسوندی وجود نداشته باشد برای تشخیص پسوند فایل استفاده می‌شود

- size(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - حجم کل فایل روی سرور به بایت

- dc_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی دیتاسنتری که فایل در آن ذخیره شده است

- location(<small>InputFileLocation</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت file location سمت سرور

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback پیشرفت اختیاری که هنگام دانلود و نوشتن chunk ها با مقادیر درصد فراخوانی می‌شود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی اختیاری برای دانلودهای رمزنگاری‌شده

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV رمزگشایی اختیاری

##### <pre>مقدار برگشتی</pre>
یک رشته شامل مسیر محلی نهایی فایل دانلودشده (ممکن است پسوند تازه اضافه‌شده را داشته باشد)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@LiveProto');
$photo_id = $client->get_peer($peer)->photo->photo_id;
$location = $client->inputPeerPhotoFileLocation(peer : $peer,photo_id : $photo_id,big : true);

$client->download_file(path : __DIR__.DIRECTORY_SEPARATOR.'file',mime_type : 'image/jpeg',size : 2 * 1024 * 1024,dc_id : 3,location : $location);
```

---

## download_photo()

یک آبجکت مدیا از نوع photo را دانلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت Photo یا message media photo

- big(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : true')">اختیاری</kbd> :
  - اینکه اندازه‌ی بزرگ دانلود شود یا نه

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزنگاری (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$full = $client->get_full_peer('@LiveProto');

$client->download_photo(to : './file.jpg',file : $full->chat_photo);
```

---

## download_profile_photo()

عکس پروفایل یک user, chat یا channel را دانلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت User، Chat یا Channel که عکس پروفایل دارد، یا آبجکت‌های full آن‌ها (UserFull, ChatFull, ChannelFull)

- big(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : true')">اختیاری</kbd> :
  - اینکه اندازه‌ی بزرگ دانلود شود یا نه

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector برای رمزگشایی (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$peer = $client->get_peer('@LiveProto');

$client->download_profile_photo(to : './file.jpeg',file : $peer);
```

---

## download_document()

یک document یا thumbnail آن را دانلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت Document یا message media document

- thumb(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اینکه به جای کل document فقط thumbnail آن دانلود شود یا نه

- big(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : true')">اختیاری</kbd> :
  - اینکه اندازه‌ی بزرگ دانلود شود یا نه

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector برای رمزگشایی (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$client->download_document(to : './file.tgs',file : $document);
```

---

## download_web_document()

یک web document را از URL آن دانلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت WebDocument شامل URL و metadata

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector برای رمزگشایی (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('me');
$status = $client->payments->getStarsStatus(peer : $peer);
if($status->subscriptions){
	$subscription = $status->subscriptions[0];
	if($subscription->photo){
		$client->download_web_document(to : './file.unknown',file : $subscription->photo);
	}
}
```

---

## download_contact()

اطلاعات مخاطب را به شکل vCard دانلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت media contact شامل vCard

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector برای رمزگشایی (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$mediaContact = $client->inputMediaContact(phone_number : '+123456789',first_name : 'Live',last_name : 'Proto',vcard : strval(null));

$client->download_contact(to : './file.vcard',file : $mediaContact);
```

---

## download_secret_file()

یک فایل secret / رمزنگاری‌شده را دانلود و رمزگشایی می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- to(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - نام مستعار destination، مشخص می‌کند داده‌ی منتقل‌شده کجا نوشته یا تحویل داده شود

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت encrypted file یا آبجکت decrypted message یا آپدیت `updateNewEncryptedMessage`

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزنگاری برای رمزگشایی (وقتی در دسترس باشد از مدیای پیام گرفته می‌شود)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار iv رمزنگاری برای رمزگشایی (وقتی در دسترس باشد از مدیای پیام گرفته می‌شود)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$encryptedMessage = $client->fetchUpdate(array('updateNewEncryptedMessage','updateEncryption'),callback : fn(object $update) : bool => boolval(isset($update->message->file) and $update->message->file->getClass() === 'encryptedFile'),timeout : 100)->await();

$path = $client->download_secret_file(to : './file',file : $encryptedMessage);

/* If you have not chosen any extension for your file, we will choose one for you and include it in the output */
echo 'Path : ' , $path , PHP_EOL;
```

---

## download_media()

نوع درست مدیا را به شکل خودکار دانلود می‌کند (photo, document, ...)

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> پیشنهاد می‌کنم فقط در صورت نیاز از متودهای دیگر دانلود استفاده کنید. آسان‌ترین و بهترین راه استفاده از همین متود است

##### <pre>آرگومان‌ها</pre>
- destination(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - خروجی مقصد برای انتقال. معنای آن به [`TransferKind`](fa/enums.md#TransferKind) انتخاب‌شده بستگی دارد

- media(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت مدیا (photo, document, contact, web document, secret file, عکس پروفایل یک user / chat / channel, ...)

- thumb(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اینکه به جای کل document فقط thumbnail آن دانلود شود یا نه

- big(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : true')">اختیاری</kbd> :
  - اینکه اندازه‌ی بزرگ دانلود شود یا نه

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback برای پیشرفت دانلود

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزگشایی (در صورت نیاز)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار iv رمزگشایی (در صورت نیاز)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - مشخص می‌کند داده‌ی دانلودشده چطور تحویل داده شود (ذخیره در فایل، استریم یا ارسال مستقیم به مرورگر)

##### <pre>مقدار برگشتی</pre>
نتیجه‌ی انتقال که بسته به transfer kind متفاوت است (مسیر، generator یا کد وضعیت HTTP)

##### <pre>مثال</pre>
```php
$stickerSet = $client->inputStickerSetDice(emoticon : '🎯');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : './file.tgs',media : $document,progresscallback : function(float $percentage) : mixed {
	echo $percentage , '%' , PHP_EOL;
	return true; // If you return false, the download will stop
});
```

---

## parse_diff()

انتیتی‌های diff پیام تلگرام را می‌سازد که تغییرات بین دو رشته‌ی متنی را توصیف می‌کنند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> برای ویرایش بهینه‌ی پیام‌ها مفید است. انتیتی‌های ساخته‌شده بخش‌های اضافه‌شده، حذف‌شده و جایگزین‌شده‌ی متن را توصیف می‌کنند

##### <pre>آرگومان‌ها</pre>
- oldText(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن اصلی قبل از تغییرات

- newText(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن به‌روزشده بعد از تغییرات

##### <pre>مقدار برگشتی</pre>
آرایه‌ای از آبجکت‌های diff از نوع [MessageEntity](https://tl.liveproto.dev/type/MessageEntity)

##### <pre>مثال</pre>
```php
$entities = $client->parse_diff(
	oldText : 'Hello world',
	newText : 'hello Telegram'
);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'hello Telegram',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## markdown()

یک رشته با قالب Markdown را به آرایه‌ی متن + entities تلگرام parse می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- text(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن شما با قالب Markdown

##### <pre>مقدار برگشتی</pre>
آرایه‌ای با دو عضو، متن ساده و آرایه‌ی [MessageEntity](https://tl.liveproto.dev/type/MessageEntity) که از Markdown به دست آمده است

##### <pre>مثال</pre>
````php
list($text,$entities) = $client->markdown('
Thank you for using the [LiveProto 🌱](https://t.me/LiveProto) library

```php
print \'I ❤️ LiveProto\';
```

~~Strike~~

__Underline__

"Blockquote"

**Bold**

_Italic_

`Code`

||Spoiler||

[👍](tg://emoji?id=5368324170671202286)

[22:45 tomorrow](tg://time?unix=1647531900&format=wDT)

#Markdown
');

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
````

---

## markdown_escape()

کاراکترهای خاص Markdown را در یک رشته escape می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- text(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متنی که باید escape شود

##### <pre>مقدار برگشتی</pre>
یک رشته‌ی escape شده

##### <pre>مثال</pre>
```php
$escaped = $client->markdown_escape('~~Strike~~');

list($text,$entities) = $client->markdown('How do we create a string like ~~Strike~~ ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## html()

یک رشته با قالب HTML را به آرایه‌ی متن + entities تلگرام parse می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- text(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن شما با قالب HTML

##### <pre>مقدار برگشتی</pre>
آرایه‌ای با دو عضو، متن ساده و آرایه‌ی [MessageEntity](https://tl.liveproto.dev/type/MessageEntity) که از HTML به دست آمده است

##### <pre>مثال</pre>
```php
list($text,$entities) = $client->html('
Thank you for using the <a href = "https://t.me/LiveProto">LiveProto 🌱</a> library

<b>bold</b>, <strong>bold</strong>

<i>italic</i>, <em>italic</em>

<u>underline</u>, <ins>underline</ins>

<s>strikethrough</s>, <strike>strikethrough</strike>, <del>strikethrough</del>

<span class = "tg-spoiler">spoiler</span>, <tg-spoiler>spoiler</tg-spoiler>

<b>bold <i>italic bold <s>italic bold strikethrough <span class = "tg-spoiler">italic bold strikethrough spoiler</span></s> <u>underline italic bold</u></i> bold</b>

<a href = "http://www.example.com/">inline URL</a>

<a href = "tg://user?id=123456789">inline mention of a user</a>

<tg-emoji emoji-id = "5820916017458583465">🌱</tg-emoji>

<tg-time unix = "1647531900" format = "wDT">22:45 tomorrow</tg-time>

<code>inline fixed-width code</code>

<pre>pre-formatted fixed-width code block</pre>

<pre><code class = "language-python">pre-formatted fixed-width code block written in the Python programming language</code></pre>

<blockquote>
Block quotation started
Block quotation continued
The last line of the block quotation
</blockquote>

<blockquote expandable>
Expandable block quotation started
Expandable block quotation continued
Expandable block quotation continued
Hidden by default part of the block quotation started
Expandable block quotation continued
The last line of the block quotation
</blockquote>
');

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## html_escape()

کاراکترهای خاص HTML را در یک رشته escape می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- text(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متنی که باید escape شود

##### <pre>مقدار برگشتی</pre>
یک رشته‌ی escape شده

##### <pre>مثال</pre>
```php
$escaped = $client->html_escape('<s>strikethrough</s>');

list($text,$entities) = $client->html('How do we create a string like <s>strikethrough</s> ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## format_entities()

بخشی از متن را که هر message entity پوشش می‌دهد به همان انتیتی اضافه می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- text(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن ساده‌ای که انتیتی‌ها به آن تعلق دارند

- entities(<small>array</small>) <kbd style="color : red">الزامی</kbd> :
  - آرایه‌ای از آبجکت‌های [MessageEntity](https://tl.liveproto.dev/type/MessageEntity)

##### <pre>مقدار برگشتی</pre>
آرایه‌ای از انتیتی‌های کپی‌شده، هر کدام یک property با نام `text` دارد و آن‌هایی که `url` دارند یک closure با نام `open` هم دارند که آن را fetch می‌کند

##### <pre>مثال</pre>
```php
list($text,$entities) = $client->html('Thank you for using the <a href = "https://t.me/s/LiveProto">LiveProto 🌱</a> library');

$formatted = $client->format_entities(text : $text,entities : $entities);

foreach($formatted as $newEntity){
	echo 'Text : ' , $newEntity->text , PHP_EOL;
	if(isset($newEntity->url)){
		var_dump($newEntity->open());
	}
}
```

---

## get_input_media()

برای گرفتن input مدیا از message media استفاده می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- messageMedia(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - باید آبجکتی از نوع [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) باشد

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputMedia](https://tl.liveproto.dev/type/InputMedia)

##### <pre>مثال</pre>
```php
$messageMedia = $client->messageMediaDice(value : 6,emoticon : '🎲');

$inputMedia = $client->get_input_media($messageMedia);

$peer = $client->get_input_peer('@TakNone');

$caption = 'Hello World 🌎';

$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : $caption,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## inputify_media()

برای گرفتن input هر مدیایی از روی مدیا استفاده می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- media(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مدیا می‌تواند photo, document, geoPoint, webDocument یا game باشد

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputPhoto](https://tl.liveproto.dev/type/InputPhoto), [InputDocument](https://tl.liveproto.dev/type/InputDocument), [InputGeoPoint](https://tl.liveproto.dev/type/InputGeoPoint), [InputWebDocument](https://tl.liveproto.dev/type/InputWebDocument) یا [InputGame](https://tl.liveproto.dev/type/InputGame)

##### <pre>مثال</pre>
```php
$photo = $client->photoEmpty(id : 123456789);

$inputPhoto = $client->inputify_media(media : $photo);
```

---

## get_message_media()

برای گرفتن message media از input media آپلودشده استفاده می‌شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- inputMedia(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - باید آبجکتی از نوع [InputMedia](https://tl.liveproto.dev/type/InputMedia) باشد

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - نام کاربری، شناسه‌ی کاربر یا آبجکتی که نماینده‌ی peer است، وقتی null باشد از peer خود شما استفاده می‌شود (برای ربات‌ها یک peer خالی)

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [uploadMedia](https://tl.liveproto.dev/method/messages.uploadMedia) داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)

##### <pre>مثال</pre>
```php
$inputFile = $client->upload_file(path : './file.png');

$inputMedia = $client->inputMediaUploadedPhoto(file : $inputFile);

$messageMedia = $client->get_message_media(inputMedia : $inputMedia);
```

---

## get_input_media_uploaded()

یک فایل محلی را آپلود می‌کند و input media آن را آماده‌ی ارسال برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> برای document ها، نوع mime از روی فایل تشخیص داده می‌شود و نام فایل به عنوان attribute اضافه می‌شود، مگر اینکه `attributes` خودتان را بدهید

##### <pre>آرگومان‌ها</pre>
- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر فایل روی دیسک محلی

- file_type(<small>FileType</small>) <kbd style="color : red">الزامی</kbd> :
  - مشخص می‌کند با فایل چطور رفتار شود، `FileType::PHOTO` یک uploaded photo می‌سازد و هر case دیگری یک uploaded document می‌سازد، از enum با نام [`FileType`](fa/enums.md#FileType) استفاده می‌کند

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [inputMediaUploadedPhoto](https://tl.liveproto.dev/constructor/inputMediaUploadedPhoto) یا [inputMediaUploadedDocument](https://tl.liveproto.dev/constructor/inputMediaUploadedDocument) داده می‌شود (e.g., attributes, spoiler, ttl_seconds)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputMedia](https://tl.liveproto.dev/type/InputMedia)

##### <pre>مثال</pre>
```php
use Tak\Liveproto\Enums\FileType;

$inputMedia = $client->get_input_media_uploaded(path : './photo.jpg',file_type : FileType::PHOTO,spoiler : true);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : 'The caption',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## decode_vector_thumbnail()

بایت‌های یک thumbnail برداری (photoPathSize) را به تصویر SVG تبدیل می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- bytes(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار `bytes` یک [photoPathSize](https://tl.liveproto.dev/constructor/photoPathSize)

##### <pre>مقدار برگشتی</pre>
یک رشته شامل تصویر SVG

##### <pre>مثال</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0];

foreach($document->thumbs as $thumb){
	if($thumb->getClass() === 'photoPathSize'){
		file_put_contents('./outline.svg',$client->decode_vector_thumbnail($thumb->bytes));
	}
}
```

---

## get_stripped_thumbnail()

بایت‌های یک stripped thumbnail (photoStrippedSize) را به تصویر JPEG تبدیل می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> اگر بایت‌ها stripped thumbnail نباشند بدون تغییر برگردانده می‌شوند

##### <pre>آرگومان‌ها</pre>
- stripped(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار `bytes` یک [photoStrippedSize](https://tl.liveproto.dev/constructor/photoStrippedSize)

##### <pre>مقدار برگشتی</pre>
یک رشته شامل تصویر JPEG

##### <pre>مثال</pre>
```php
foreach($message->media->photo->sizes as $size){
	if($size->getClass() === 'photoStrippedSize'){
		file_put_contents('./preview.jpg',$client->get_stripped_thumbnail($size->bytes));
	}
}
```

---

## from_file_id()

یک file_id به سبک Telegram Bot API را parse می‌کند و آن را به نمایش داخلی فایل تبدیل می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> در نتیجه، closure با نام `download` پارامترهای (`$destination`, `$progresscallback`, `$key`, `$iv`, `$transfer_kind`, `$mime_type`) را می‌گیرد که به متود [perform_download](fa/methods.md#perform_download) داده می‌شوند

##### <pre>آرگومان‌ها</pre>
- file_id(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - رشته‌ی file_id که از Bot API دریافت شده است (e.g., in a message)

##### <pre>مقدار برگشتی</pre>
آبجکتی که نماینده‌ی file reference داخلی decode شده است، با property های `file_type`, `dc_id`, `id`, `access_hash`, `file_reference`, `input_location`, `version`, `sub_version` و closure با نام `download`

##### <pre>مثال</pre>
```php
$fileObject = $client->from_file_id('AgACAgUAAxkBAA..');

echo 'File type : ' , $fileObject->file_type , PHP_EOL;
echo 'File data center id : ' , $fileObject->dc_id , PHP_EOL;

$realpath = $fileObject->download(destination : './file');

echo 'File downloaded in : ' , $realpath;
```

---

## to_file_id()

یک file reference داخلی MTProto را به رشته‌ی `file_id` به سبک Telegram Bot API تبدیل (encode) می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- file_type(<small>FileType</small>) <kbd style="color : red">الزامی</kbd> :
  - نوع file ID به شکل enum (e.g. Photo, Document) از نوع [`FileType`](fa/enums.md#FileType)

- dc_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی دیتاسنتری که فایل در آن ذخیره شده است

- input_location(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت location داخلی (e.g. `InputDocumentFileLocation`, `inputWebDocument`, ...) شامل شناسه‌هایی مثل پارامترهای `volume_id`, `local_id`, `secret`, `url`

- version(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 4')">اختیاری</kbd> :
  - نسخه‌ی file_id، باید با نسخه‌ای که Bot API انتظار دارد یکی باشد

- sub_version(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 54')">اختیاری</kbd> :
  - نسخه‌ی فرعی file_id، تلگرام به شکل داخلی از آن استفاده می‌کند

##### <pre>مقدار برگشتی</pre>
یک رشته‌ی base64 از نوع URL-safe که نماینده‌ی `file_id` در Bot API است

##### <pre>مثال</pre>
```php
$file_id = 'AgACAgUAAxkBAA..';

$fileObject = $client->from_file_id($file_id);

$generated = $client->to_file_id($fileObject->file_type,$fileObject->dc_id,$fileObject->input_location,$fileObject->version,$fileObject->sub_version);

var_dump($file_id === $generated);
```

---

## edit_inline()

یک پیام inline ربات را که قبلا از طریق حالت inline فرستاده شده ویرایش می‌کند

قابل استفاده برای :
- [ ] کاربران
- [x] ربات‌ها

> [!NOTE]
> از ویرایش متن، مدیا، entities و reply markup پشتیبانی می‌کند

##### <pre>آرگومان‌ها</pre>
- id(<small>InputBotInlineMessageID</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی پیام inline که باید ویرایش شود

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - متن جدید پیام

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - حالت parse برای قالب‌بندی، مقادیر پشتیبانی‌شده: HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مدیای جدیدی که باید پیوست شود. می‌تواند مسیر یک فایل محلی یا آبجکتی از نوع [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) باشد

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک آبجکت [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)، یا آرایه‌ای که کلیدهای آن آرگومان‌های [create_reply_markup](fa/methods.md#create_reply_markup) هستند، مثل `['inline_keyboard'=>$rows]` یا `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('پیش‌فرض : FileType::DOCUMENT')">اختیاری</kbd> :
  - نوع فایلی که هنگام آپلود یک فایل مدیای محلی استفاده می‌شود، از enum با نام [`FileType`](fa/enums.md#FileType) استفاده می‌کند

- uploaded(<small>array</small>) <kbd onclick = "alert('پیش‌فرض : array()')">اختیاری</kbd> :
  - پارامترهای اضافه‌ی آپلود که به [get_input_media_uploaded](fa/methods.md#get_input_media_uploaded) داده می‌شوند

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - آرگومان‌های variadic اضافه که به متود سطح پایین‌تر [`editInlineBotMessage`](https://tl.liveproto.dev/method/messages.editInlineBotMessage) فرستاده می‌شوند

##### <pre>مقدار برگشتی</pre>
یک boolean که نشان می‌دهد پیام inline با موفقیت ویرایش شده است یا نه

##### <pre>مثال</pre>
```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\ChosenInlineResult;

#[Filter(new ChosenInlineResult())]
function chosenInline(object $update) : void {
	$client = $update->getClient();
	$client->edit_inline(
		id : $update->msg_id,
		message : 'Updated text',
		parse_mode : 'html'
	);
}
```

---

## inline_query()

یک inline query ربات را اجرا می‌کند و نتیجه‌ها را برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> در نتیجه، closure با نام `click` پارامترهای اضافه (mixed ...$args) هم می‌گیرد که به متود [click_inline](fa/methods.md#click_inline) داده می‌شوند

##### <pre>آرگومان‌ها</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - نام کاربری، شناسه یا entity رباتی که باید query شود

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - رشته‌ی inline query

- offset(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار offset برای نتیجه‌های صفحه‌بندی‌شده

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار peer (چت) که نتیجه‌ها به آن فرستاده می‌شوند

- geo_point(<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - موقعیت مکانی اختیاری برای query

##### <pre>مقدار برگشتی</pre>
یک نمونه از [BotResults](https://tl.liveproto.dev/type/messages.BotResults) شامل نتیجه‌های inline query، همراه با یک helper با نام `click`

##### <pre>مثال</pre>
```php
$results = $client->inline_query(bot : '@like',query : 'Do you enjoy working with LiveProto ?');

$resultSent = $results->click(index : 0); // Clicks the first result

$resultSent =  $results->click(type : 'article'); // Click on the first result with the type article

$resultSent = $results->click(type : 'article',index : 1); // Click on the second result with the type article

$resultSent->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_prepared_inline_message()

نتیجه‌ی یک پیام inline آماده‌شده را برای یک ربات می‌گیرد و اجازه می‌دهد با helper آن به نام `click` آن را به یک چت بفرستید

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> در نتیجه، closure با نام `click` پارامترهای اضافه (mixed ...$args) هم می‌گیرد که به متود [click_inline](fa/methods.md#click_inline) داده می‌شوند

##### <pre>آرگومان‌ها</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - نام کاربری، شناسه یا entity رباتی که نتیجه‌های inline آن را می‌خواهید

- id(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی نتیجه‌ی inline که آماده شده است [PreparedInlineMessage](https://core.telegram.org/bots/api#preparedinlinemessage)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [PreparedInlineMessage](https://tl.liveproto.dev/type/messages.PreparedInlineMessage) همراه با یک closure با نام `click`

##### <pre>مثال</pre>
```php
$result = $client->get_prepared_inline_message(bot : '@like',id : 'some-result-id');

$result->click(peer : '@LiveProtoChat');
```

---

## click_inline()

یک نتیجه‌ی inline انتخاب‌شده را در یک چت کلیک (ارسال) می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> بهتر است مستقیم از این تابع استفاده نکنید چون closure آن برای خروجی متودهای مربوط به inline query در نظر گرفته شده است. در نتیجه، closure با نام `click` پارامترهای اضافه (mixed ...$args) هم می‌گیرد که به متود [click_button](fa/methods.md#click_button) داده می‌شوند

##### <pre>آرگومان‌ها</pre>
- query_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی نشست inline query

- id(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی نتیجه‌ای که باید فرستاده شود

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار peer مقصد (چت) که نتیجه به آن فرستاده می‌شود

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [sendInlineBotResult](https://tl.liveproto.dev/method/messages.sendInlineBotResult) داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [Updates](https://tl.liveproto.dev/type/Updates)، احتمالا همراه با یک closure با نام `click` برای کلیک روی دکمه‌ها

##### <pre>مثال</pre>
```php
$result = $client->click_inline(query_id : 123456789,id : 'result-id',peer : '@LiveProtoChat');

$result->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_input_peer()

آبجکت input peer (InputPeerUser, InputPeerChat, etc.) را برای شناسه‌ی peer داده‌شده برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - نام کاربری، شناسه‌ی کاربر، شماره تلفن، لینک دعوت خصوصی، `me` یا آبجکتی که نماینده‌ی peer است

- hash(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار access hash که وقتی peer در نشست ذخیره نشده باشد استفاده می‌شود (معمولا لازم نیست)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputPeer](https://tl.liveproto.dev/type/InputPeer)

##### <pre>مثال</pre>
```php
$inputPeer = $client->get_input_peer(null); // inputPeerEmpty //

$inputPeer = $client->get_input_peer('me'); // inputPeerSelf //
$inputPeer = $client->get_input_peer('bot'); // inputPeerSelf //

$inputPeer = $client->get_input_peer('@username'); // inputPeerChannel //
$inputPeer = $client->get_input_peer('+42777'); // inputPeerUser //

$inputPeer = $client->get_input_peer(777000); // inputPeerUser //
```

---

## get_input_peer_from_message()

یک min peer را تعریف می‌کند که در یک پیام مشخص از یک چت مشخص دیده شده است

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- message(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت پیام، یک نمونه از [Message](https://tl.liveproto.dev/type/Message)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputPeer](https://tl.liveproto.dev/type/InputPeer)

##### <pre>مثال</pre>
```php
$inputPeer = $client->get_input_peer_from_message(message : $message);
```

---

## get_peer()

آبجکت peer حل‌شده (user, chat, or channel) را برای ورودی peer داده‌شده برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - نام کاربری، شناسه‌ی کاربر یا آبجکت peer

##### <pre>مقدار برگشتی</pre>
یک نمونه از [User](https://tl.liveproto.dev/constructor/user), [Chat](https://tl.liveproto.dev/constructor/chat), یا [Channel](https://tl.liveproto.dev/constructor/channel)

##### <pre>مثال</pre>
```php
$peer = $client->get_peer('@example_user');
```

---

## get_full_peer()

اطلاعات کامل peer را شامل جزئیات کامل پروفایل و تنظیمات می‌گیرد

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer ای که اطلاعات کامل آن گرفته می‌شود (نام کاربری، شناسه یا آبجکت)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [UserFull](https://tl.liveproto.dev/constructor/userFull) یا [ChatFull](https://tl.liveproto.dev/constructor/chatFull) یا [ChannelFull](https://tl.liveproto.dev/constructor/channelFull)

##### <pre>مثال</pre>
```php
var_dump($client->get_full_peer('@LiveProto'));
```

---

## get_peer_id()

شناسه‌ی یکتا (ID) را از یک ورودی peer استخراج می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - ورودی peer (شناسه، نام کاربری یا آبجکت)

##### <pre>مقدار برگشتی</pre>
یک عدد صحیح که نماینده‌ی شناسه‌ی user/chat/channel تلگرام است

##### <pre>مثال</pre>
```php
var_dump($client->get_peer_id('@LiveProto'));
```

---

## get_peer_type()

نوع peer را (user یا chat یا channel) بر اساس ورودی برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer مقصد برای بررسی

##### <pre>مقدار برگشتی</pre>
یک نمونه از enum با نام [`PeerType`](fa/enums.md#PeerType)

##### <pre>مثال</pre>
```php
var_dump($client->get_peer_type('@LiveProto')); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)
```

---

## send_secret_message()

یک پیام متنی را در یک گفتگوی محرمانه با رمزنگاری end-to-end و با تایمر خودتخریبی می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - گیرنده‌ی پیام محرمانه (شناسه‌ی کاربر، نام کاربری یا آبجکت user)

- message(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - محتوای متنی که در گفتگوی محرمانه فرستاده می‌شود

- ttl(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار time-to-live (خودتخریبی) پیام، به ثانیه

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage) داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_message(peer : $peer,message : 'This will vanish soon!',ttl : 10);
```

---

## send_secret_file()

یک فایل را همراه با کپشن در گفتگوی محرمانه می‌فرستد، با رمزنگاری end-to-end

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> لطفا به جای آن از متود [send_secret_media](fa/methods.md#send_secret_media) استفاده کنید

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - گیرنده‌ی فایل (شناسه‌ی کاربر، نام کاربری یا آبجکت user)

- file(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت فایلی که باید فرستاده شود، یک نمونه از [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

- message(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - کپشن یا توضیح فایل

- ttl(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - زمان به ثانیه تا پیام بعد از دیده شدن خودبه‌خود حذف شود

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage) داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$path = './file.unknown';

list($file,$key,$iv) = $client->upload_secret_file(path : $path);

$attributes = array($client->secret->documentAttributeFilename(file_name : $path));

$media = $client->secret->decryptedMessageMediaDocument(thumb : strval(null),thumb_w : 0,thumb_h : 0,mime_type : mime_content_type($path),size : filesize($path),key : $key,iv : $iv,attributes : $attributes,caption : 'The caption');

$client->send_secret_file(peer : $peer,file : $file,message : 'The caption',ttl : 10,media : $media);
```

---

## send_secret_media()

یک عکس، ویدیو، صدا یا سند را در گفتگوی محرمانه با رمزنگاری و خودتخریبی می‌فرستد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - گیرنده (شناسه‌ی کاربر، نام کاربری یا آبجکت)

- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر فایل مدیا در فایل‌سیستم محلی

- caption(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن کپشن مدیا

- ttl(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - تایمر خودتخریبی به ثانیه

##### <pre>مقدار برگشتی</pre>
یک نمونه از [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_media(peer : $peer,path : './file.unknown',caption : 'The caption',ttl : 10);
```

---

## start_secret_chat()

یک نشست گفتگوی محرمانه‌ی جدید را شروع می‌کند (هندشیک Diffie-Hellman)

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> گفتگوهای محرمانه‌ای که کاربران دیگر درخواست می‌دهند به شکل خودکار پذیرفته می‌شوند

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - کاربری که گفتگوی محرمانه با او شروع می‌شود (شناسه، نام کاربری یا آبجکت)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [EncryptedChat](https://tl.liveproto.dev/type/EncryptedChat)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->start_secret_chat(peer : $peer);
```

---

## close_secret_chat()

یک گفتگوی محرمانه‌ی فعال را می‌بندد و کلیدها را از بین می‌برد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer ای که گفتگوی محرمانه‌ی آن باید بسته شود

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [discardEncryption](https://tl.liveproto.dev/method/messages.discardEncryption) داده می‌شود

##### <pre>مقدار برگشتی</pre>
Bool

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->close_secret_chat(peer : $peer);
```

---

## getTTL()

مقدار TTL پیام‌های گفتگوی محرمانه را می‌گیرد، وقتی تنظیم نشده باشد history TTL پیش‌فرض حساب برگردانده می‌شود

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer ای که می‌خواهید TTL آن را بگیرید

##### <pre>مقدار برگشتی</pre>
مقدار TTL به شکل عدد صحیح (ثانیه)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$ttl = $client->getTTL(peer : $peer);
```

---

## send_action()

یک service action در گفتگوی محرمانه می‌فرستد (تایپ کردن، تنظیم TTL، حذف پیام‌ها و ...)

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer گفتگوی محرمانه (شناسه‌ی کاربر، نام کاربری یا آبجکت user)

- action(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - باید آبجکتی از نوع [DecryptedMessageAction](https://tl.liveproto.dev/type/secret.DecryptedMessageAction) باشد

##### <pre>مقدار برگشتی</pre>
Void

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$action = $client->secret->decryptedMessageActionSetMessageTTL(ttl_seconds : 60);

$client->send_action(peer : $peer,action : $action);
```

---

## get_secret_chat()

وضعیت ذخیره‌شده‌ی گفتگوی محرمانه را برای یک peer مشخص می‌گیرد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer ای که می‌خواهید گفتگوی محرمانه‌ی آن را بگیرید

##### <pre>مقدار برگشتی</pre>
آرایه‌ای که نماینده‌ی وضعیت گفتگوی محرمانه است، مثل [get_secret](fa/methods.md#get_secret)

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$chat = $client->get_secret_chat(peer : $peer);

var_dump($chat);
```

---

## get_secret()

وضعیت ذخیره‌شده‌ی یک گفتگوی محرمانه را با شناسه‌ی آن می‌گیرد

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

> [!NOTE]
> وقتی گفتگوی محرمانه پیدا نشود یک exception پرتاب می‌شود

##### <pre>آرگومان‌ها</pre>
- chat_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی گفتگوی محرمانه یا شناسه‌ی کاربری که به او تعلق دارد

##### <pre>مقدار برگشتی</pre>
آرایه‌ای که نماینده‌ی وضعیت گفتگوی محرمانه است (`id`, `access_hash`, `peer`, `auth_key`, `layer`, `ttl`, ...)، کلید `rekey` آن یک case از [`RekeyState`](fa/enums.md#RekeyState) است

##### <pre>مثال</pre>
```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## remove_secret_chat()

داده‌های گفتگوی محرمانه را برای یک peer مشخص حذف می‌کند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer ای که secret های آن باید حذف شوند

##### <pre>مقدار برگشتی</pre>
Void

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->remove_secret_chat(peer : $peer);
```

---

## perform_upload()

آپلود را با transfer kind درخواست‌شده انجام می‌دهد. کار را به هندلرهای آپلود file، stream یا callback می‌سپارد. مقدار برگشتی به transfer kind انتخاب‌شده بستگی دارد

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- source(<small>mixed</small>) <kbd style="color : red">الزامی</kbd> :
  - منبع محتوایی که باید آپلود شود. می‌تواند یک مسیر محلی یا callback باشد

- size(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : -1')">اختیاری</kbd> :
  - حجم کل محتوا به بایت. برای منبع‌های نامشخص / استریم از منفی / صفر استفاده کنید

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - شناسه‌ی دیتاسنتری که برای آپلود استفاده می‌شود (وقتی null باشد کلاینت یکی را انتخاب می‌کند)

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback اختیاری که با پیشرفت آپلود فراخوانی می‌شود (درصد به شکل float)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزنگاری اختیاری (برای آپلودهای secret / رمزنگاری‌شده یا رمزنگاری CDN استفاده می‌شود)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector (IV) اختیاری برای رمزنگاری

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('پیش‌فرض : TransferKind::FILE')">اختیاری</kbd> :
  - نحوه‌ی انتقال داده: file (خواندن)، stream (generator) یا callback (خروجی‌ای که از فراخوانی آن به دست می‌آید)، [`TransferKind`](fa/enums.md#TransferKind) را ببینید

##### <pre>مقدار برگشتی</pre>
یک نمونه از [inputFile](https://tl.liveproto.dev/type/InputFile) یا [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)، و هنگام استریم بسته به `transfer_kind` یک [Generator](https://www.php.net/manual/en/class.generator)

##### <pre>مثال</pre>
```php
$client->perform_upload(source : '/temp/file.bin');
```

---

## upload_chunks()

داده را به شکل chunk با چند اتصال/موازی آپلود می‌کند و از مدیریت CDN/Big-file پشتیبانی می‌کند. درخواست‌های chunk را yield می‌کند و در پایان بسته به رمزنگاری و حجم، یک InputFile/InputFileBig یا گونه‌ای از InputEncryptedFile برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> این متود یک generator است: فراخواننده باید بایت‌های chunk را به آن بفرستد `$generator->send($buffer)`. تکه‌تکه کردن، رمزنگاری اختیاری AES و checksum های md5 برای فایل‌های کوچک را مدیریت می‌کند و در پایان file descriptor مناسب سمت سرور را می‌سازد

##### <pre>آرگومان‌ها</pre>
- size(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : -1')">اختیاری</kbd> :
  - حجم کل به بایت. منفی / صفر یعنی نامشخص / استریم. برای انتخاب اندازه‌ی chunk ها و منطق big-file استفاده می‌شود

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - شناسه‌ی دیتاسنتری که آپلود روی آن انجام می‌شود. وقتی null باشد از DC پیش‌فرض کلاینت استفاده می‌شود

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback اختیاری که با درصد پیشرفت فراخوانی می‌شود. برگرداندن / await کردن false می‌تواند آپلود را لغو کند

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید AES اختیاری، وقتی داده شود chunk ها رمزنگاری می‌شوند (برای آپلودهای secret یا رمزنگاری CDN استفاده می‌شود)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV اختیاری AES که همراه با `key` برای رمزنگاری استفاده می‌شود

- offset(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset بایت که آپلود باید از آن شروع شود (برای ادامه دادن یا آپلودهای بازه‌ای مفید است)

- limit(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 512')">اختیاری</kbd> :
  - بیشترین اندازه‌ی chunk درخواست (KB) که برای محاسبه‌ی بایت‌های درخواست‌شده / فرستاده‌شده استفاده می‌شود، به شکل داخلی تراز و در 1024 ضرب می‌شود

##### <pre>مقدار برگشتی</pre>
یک [Generator](https://www.php.net/manual/en/class.generator) که offset فعلی را با کلید تعداد بایت‌هایی که انتظار دارد yield می‌کند (بایت‌های chunk را به آن بفرستید). در پایان یک نمونه از [inputFile](https://tl.liveproto.dev/type/InputFile) یا [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) برمی‌گرداند

##### <pre>مثال</pre>
```php
$path = './video.mp4';

$stream = fopen($path,'r');

$generator = $client->upload_chunks(size : filesize($path));

while($generator->valid()){
	$generator->send(fread($stream,$generator->key()));
}

$result = $generator->getReturn();

var_dump($result);
```

---

## upload_callback()

یک wrapper برای راحتی که داده‌های تولیدشده توسط یک callable از طرف کاربر را به upload_chunks می‌دهد. این callable مقادیر (offset, limit) را می‌گیرد و باید بایت‌های chunk بعدی برای آپلود را برگرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- lambda(<small>callable</small>) <kbd style="color : red">الزامی</kbd> :
  - یک callable که برای تامین هر chunk فراخوانی می‌شود. امضا: function(offset,limit): string | null - برای اعلام پایان null برگردانید

- size(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : -1')">اختیاری</kbd> :
  - حجم کل به بایت (یا -1 برای استریم)

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - شناسه‌ی دیتاسنتر اختیاری برای آپلودها

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک callback پیشرفت اختیاری که درصدها را دریافت می‌کند

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزنگاری اختیاری برای استریم آپلود

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار IV اختیاری که برای رمزنگاری استفاده می‌شود

##### <pre>مقدار برگشتی</pre>
هر چیزی را که generator زیرین `upload_chunks` برگرداند برمی‌گرداند - معمولا یک نمونه از [inputFile](https://tl.liveproto.dev/type/InputFile) یا [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

##### <pre>مثال</pre>
```php
$stream = fopen('./video.mp4','r');

$result = $client->upload_callback(function(int $offset,int $limit) use($stream) : string | null {
	if(fseek($stream,$offset,SEEK_SET) === 0){
		return fread($stream,$limit);
	} else {
		return null;
	}
});
```

---

## upload_file()

یک فایل را روی سرورهای تلگرام آپلود می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر فایل روی دیسک محلی

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - شناسه‌ی دیتاسنتری که برای آپلود استفاده می‌شود (وقتی null باشد کلاینت یکی را انتخاب می‌کند)

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک تابع اختیاری برای دریافت به‌روزرسانی‌های پیشرفت (درصد)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - کلید رمزنگاری AES اختیاری برای وقتی که فایل باید رمزنگاری شود

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار initialization vector (IV) اختیاری برای رمزنگاری

##### <pre>مقدار برگشتی</pre>
یک نمونه از [inputFile](https://tl.liveproto.dev/type/InputFile) یا [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

##### <pre>مثال</pre>
```php
$start = microtime(true);

$client->upload_file(path : './file.mp4',progresscallback : function(float $percent) use($start) : bool {
	$finish = microtime(true);

	echo 'Process progress percentage : ' , intval($percent) , '%' , PHP_EOL;

	/* If the output is false the process will stop , so I wrote a timeout example here for 2 minutes */
	return boolval($finish - $start < 2 * 60);
});
```

---

## upload_secret_file()

یک فایل را برای گفتگوهای محرمانه رمزنگاری و آپلود می‌کند و metadata و اطلاعات رمزنگاری را برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [ ] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- path(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - مسیر فایلی روی دیسک محلی که باید رمزنگاری و آپلود شود

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر اضافه‌ای که بدهید به [upload_file](fa/methods.md#upload_file) داده می‌شود

##### <pre>مقدار برگشتی</pre>
آرایه‌ای شامل یک نمونه از [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)، مقدار key و مقدار iv

##### <pre>مثال</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$path = './file.unknown';

list($file,$key,$iv) = $client->upload_secret_file(path : $path);

$attributes = array($client->secret->documentAttributeFilename(file_name : $path));

$media = $client->secret->decryptedMessageMediaDocument(thumb : strval(null),thumb_w : 0,thumb_h : 0,mime_type : mime_content_type($path),size : filesize($path),key : $key,iv : $iv,attributes : $attributes,caption : 'The caption');

$client->send_secret_file(peer : $peer,file : $file,message : 'The caption',ttl : 10,media : $media);
```

---

## send_content()

متن یا مدیا را به یک peer می‌فرستد، متن طولانی به چند بخش تقسیم و به شکل چند پیام فرستاده می‌شود. از حالت‌های parse (HTML / Markdown)، مدیای آپلودشده یا آبجکت‌های مدیای موجود پشتیبانی می‌کند و یک Updates تکی یا وقتی چند پیام فرستاده شده باشد آرایه‌ای از Updates برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> متن پیام به بخش‌های 4096 بایتی تقسیم می‌شود. اگر در کپشن مدیا قرار بگیرد این مقدار به 1024 کاراکتر کاهش پیدا می‌کند و در نتیجه خروجی تابع آرایه‌ای از آبجکت‌ها خواهد بود

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - مقدار peer مقصد (نام کاربری، شناسه یا آبجکت peer)

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - می‌تواند متن یک پیام یا کپشن یک مدیا باشد

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - حالت parse اختیاری برای قالب‌بندی (e.g., "HTML", "Markdown", "MarkdownV2") در صورت پشتیبانی، متود آن را به entities تبدیل می‌کند

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مسیر یک فایل محلی برای آپلود، یک آبجکت موجود از نوع [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)، یا null برای بدون مدیا

- send_as(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - این پیام را به عنوان peer مشخص‌شده می‌فرستد

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک آبجکت [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)، یا آرایه‌ای که کلیدهای آن آرگومان‌های [create_reply_markup](fa/methods.md#create_reply_markup) هستند، مثل `['inline_keyboard'=>$rows]` یا `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('پیش‌فرض : FileType::DOCUMENT')">اختیاری</kbd> :
  - مشخص می‌کند با مدیایی که رشته است چطور رفتار شود (document, photo, etc.) از enum با نام [`FileType`](fa/enums.md#FileType) استفاده می‌کند

- uploaded(<small>array</small>) <kbd onclick = "alert('پیش‌فرض : array()')">اختیاری</kbd> :
  - آرایه‌ی اختیاری از metadata / گزینه‌های مربوط به آپلود که به [get_input_media_uploaded](fa/methods.md#get_input_media_uploaded) داده می‌شود (e.g., attributes)

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - آرگومان‌های variadic اضافه که به فراخوانی‌های سطح پایین‌تر [`sendMessage`](https://tl.liveproto.dev/method/messages.sendMessage) / [`sendMedia`](https://tl.liveproto.dev/method/messages.sendMedia) فرستاده می‌شوند (e.g., schedule_date)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [Updates](https://tl.liveproto.dev/type/Updates) یا وقتی چند پیام فرستاده شده باشد آرایه‌ای از نمونه‌های [Updates](https://tl.liveproto.dev/type/Updates)

##### <pre>مثال</pre>
```php
$client->send_content(peer : '@TakNone',message : 'Hello <b>world</b> !',parse_mode : 'HTML'); // send text only

$client->send_content(peer : '@TakNone',message : 'Choose one',reply_markup : ['inline_keyboard'=>[[['text'=>'Docs','url'=>'https://docs.liveproto.dev'],['text'=>'Click me','callback_data'=>'clicked']]]]); // send an inline keyboard ( bots )

$attributes = array($client->documentAttributeVideo(duration : 60,w : 512,h : 512)); // this is optional

$client->send_content(peer : '@LiveProtoChat',message : 'This is the media caption',media : './video.mp4',uploaded : ['attributes'=>$attributes]); // send an uploaded media ( path ) as a document with extra upload options
```

---

## edit_content()

یک پیام موجود را در یک چت، کانال، گروه یا گفتگوی خصوصی ویرایش می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

> [!NOTE]
> از ویرایش متن، مدیا، entities قالب‌بندی و reply markup پشتیبانی می‌کند

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - چت مقصد که پیام در آن قرار دارد

- id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی پیامی که باید ویرایش شود

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - متن جدید پیام

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - حالت parse برای قالب‌بندی، مقادیر پشتیبانی‌شده: HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مدیای جدیدی که باید پیوست شود. می‌تواند مسیر یک فایل محلی یا آبجکتی از نوع [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) باشد

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - یک آبجکت [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)، یا آرایه‌ای که کلیدهای آن آرگومان‌های [create_reply_markup](fa/methods.md#create_reply_markup) هستند، مثل `['inline_keyboard'=>$rows]` یا `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('پیش‌فرض : FileType::DOCUMENT')">اختیاری</kbd> :
  - نوع فایلی که هنگام آپلود یک فایل مدیای محلی استفاده می‌شود، از enum با نام [`FileType`](fa/enums.md#FileType) استفاده می‌کند

- uploaded(<small>array</small>) <kbd onclick = "alert('پیش‌فرض : array()')">اختیاری</kbd> :
  - پارامترهای اضافه‌ی آپلود که به [get_input_media_uploaded](fa/methods.md#get_input_media_uploaded) داده می‌شوند

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - آرگومان‌های variadic اضافه که به متود سطح پایین‌تر [`editMessage`](https://tl.liveproto.dev/method/messages.editMessage) فرستاده می‌شوند

##### <pre>مقدار برگشتی</pre>
یک نمونه از [Updates](https://tl.liveproto.dev/type/Updates)

##### <pre>مثال</pre>
```php
$client->edit_content(
	peer : 'me',
	id : 123,
	message : '<b>Updated text</b>',
	parse_mode : 'html'
);
```

---

## send_message_draft()

یک typing action از نوع draft می‌فرستد که پیش‌نویس پیام را بدون ارسال واقعی پیام به کاربر نمایش می‌دهد

قابل استفاده برای :
- [ ] کاربران
- [x] ربات‌ها

> [!NOTE]
> از sendMessageTextDraftAction و messages.setTyping استفاده می‌کند. برای دستیارهای هوش مصنوعی، پیش‌نمایش تایپ و تجربه‌های ویرایش مشترک مفید است

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - چت مقصد که پیش‌نویس باید در آن نمایش داده شود

- draft_id(<small>int</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی یکتای پیش‌نویس که تلگرام برای پیگیری پیش‌نویس استفاده می‌کند، برای به‌روزرسانی همان پیش‌نویس از همان شناسه استفاده کنید

- message(<small>string</small>) <kbd style="color : red">الزامی</kbd> :
  - متن پیش‌نویسی که باید نمایش داده شود

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - حالت parse برای قالب‌بندی، مقادیر پشتیبانی‌شده: HTML, Markdown

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - آرگومان‌های variadic اضافه که به متود سطح پایین‌تر [`setTyping`](https://tl.liveproto.dev/method/messages.setTyping) فرستاده می‌شوند

##### <pre>مقدار برگشتی</pre>
یک boolean یا آرایه‌ای از boolean ها که نشان می‌دهد draft action با موفقیت تحویل داده شده است یا نه

##### <pre>مثال</pre>
```php
$client->send_message_draft(
	peer : '@TakNone',
	draft_id : 123456,
	message : 'Typing a *long* response...',
	parse_mode : 'markdown'
);
```

---

## fetch_messages()

پیام‌ها را با فیلترهای اختیاری زیاد می‌گیرد (شناسه‌ها، جستجوی متنی، ریپلای‌ها، تاریخ، بازه‌ی شناسه و غیره) یک iterator برمی‌گرداند که آبجکت‌های پیام مطابق با فیلترها را yield می‌کند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - مقدار peer مقصد (نام کاربری، شناسه یا آبجکت peer) اگر داده نشود درخواست به یک چت محدود نمی‌شود (جستجوی سراسری، پیام‌ها با شناسه، مدیای فرستاده‌شده)

- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - peer ای که به عنوان offset برای صفحه‌بندی استفاده می‌شود

- offset(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - تعداد پیام‌هایی که باید رد شوند، برای صفحه‌بندی استفاده می‌شود

- offset_id(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset شناسه‌ی پیام که برای گرفتن نسبت به یک پیام مشخص استفاده می‌شود

- offset_date(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - مقدار offset تاریخ (unix timestamp) که برای صفحه‌بندی استفاده می‌شود

- limit(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 100')">اختیاری</kbd> :
  - بیشترین تعداد پیام‌هایی که در یک درخواست / دسته گرفته می‌شود

- min_id(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - کمترین شناسه‌ی پیام (پیام‌های قدیمی‌تر را حذف می‌کند)

- max_id(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - بیشترین شناسه‌ی پیام (پیام‌های جدیدتر را حذف می‌کند)

- min_date(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - کمترین تاریخ unix (timestamp) که باید شامل شود

- max_date(<small>int</small>) <kbd onclick = "alert('پیش‌فرض : 0')">اختیاری</kbd> :
  - بیشترین تاریخ unix (timestamp) که باید شامل شود

- unread_mentions(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، فقط پیام‌هایی که منشن خوانده‌نشده دارند شامل می‌شوند

- unread_reactions(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، فقط پیام‌هایی که ری‌اکشن خوانده‌نشده دارند شامل می‌شوند

- recent_locations(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، پیام‌های اخیر موقعیت مکانی را شامل می‌شود (برای لیست کردن live location استفاده می‌شود)

- posts(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، پست‌های کانال‌های عمومی را با `query` یا پارامتر `hashtag` جستجو می‌کند

- search(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، فراخوانی یک جستجو انجام می‌دهد (روی نحوه‌ی تفسیر query / filter اثر دارد)

- saved(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، پیام‌های saved dialog مربوط به `peer` را می‌گیرد (Saved Messages شما)

- scheduled(<small>bool</small>) <kbd onclick = "alert('پیش‌فرض : false')">اختیاری</kbd> :
  - اگر true باشد، پیام‌های زمان‌بندی‌شده‌ی `peer` را می‌گیرد

- id(<small>array&lt;int&gt;</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - لیست اختیاری از شناسه‌ی پیام‌ها برای گرفتن دقیق همان‌ها، وقتی داده شود فراخوانی همان پیام‌ها را برمی‌گرداند (Vector از int ها)

- filter(<small>object&lt;MessagesFilter&gt;</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - آبجکت فیلتر اختیاری ([`MessagesFilter`](https://tl.liveproto.dev/type/MessagesFilter)) برای محدود کردن نوع پیام‌ها (عکس، ویدیو، گیف و غیره)

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - متن query که هنگام جستجوی متنی استفاده می‌شود (فقط وقتی `search` / `posts` برابر true باشد یا در موارد خاص استفاده می‌شود)

- reply_to(<small>int</small>,<small>bool</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - اگر روی شناسه‌ی یک پیام تنظیم شود، ریپلای‌های آن پیام را می‌گیرد، اگر همراه با `id` برابر true باشد، پیام‌هایی را می‌گیرد که آن شناسه‌ها به آن‌ها ریپلای شده‌اند

- shortcut_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - شناسه‌ی اختیاری quick reply shortcut برای گرفتن پیام‌های همان shortcut

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('پیش‌فرض : null')">اختیاری</kbd> :
  - تولیدکننده‌ی hash اختیاری (Closure یا آرایه‌ای از اندیس‌ها) که برای کش / اعتبارسنجی مجموعه‌ی پیام‌ها استفاده می‌شود

- ...args(<small>mixed</small>) <kbd onclick = "alert('پیش‌فرض : empty')">اختیاری</kbd> :
  - هر پارامتر variadic اضافه‌ای که به فراخوانی‌های سطح پایین‌تر داده می‌شود

##### <pre>مقدار برگشتی</pre>
یک iterator که نمونه‌هایی از [Message](https://tl.liveproto.dev/type/Message) را yield می‌کند

##### <pre>مثال</pre>
```php
$messages = $client->fetch_messages(peer : '@TakNone',unread_mentions : true);

$messages = $client->fetch_messages(posts : true,hashtag : 'liveproto');

$messages = $client->fetch_messages(peer : '@LiveProto',id : [13,22]);

$messages = $client->fetch_messages(peer : 'me',scheduled : true);

$messages = $client->fetch_messages(search : true,query : 'LiveProto');

$messages = $client->fetch_messages(peer : '@LiveProtoChat',reply_to : 23);

/*
 * Now let's look at the results of each of the above models
 * All of these results are of the Message type
 */
foreach($messages as $message){
	try {
		echo json_encode($message,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
	} catch(Throwable){
		var_dump($message);
	}
}
```

---

## get_input_channel()

یک آبجکت input channel را resolve می‌کند و برمی‌گرداند تا در متودهای API استفاده شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- channel(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی کانال (نام کاربری، شناسه یا entity کانال)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputChannel](https://tl.liveproto.dev/type/InputChannel)

##### <pre>مثال</pre>
```php
$inputChannel = $client->get_input_channel('@Telegram');
```

---

## get_input_channel_from_message()

یک min channel را تعریف می‌کند که در یک پیام مشخص از یک چت مشخص دیده شده است

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- message(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت پیام، یک نمونه از [Message](https://tl.liveproto.dev/type/Message)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputChannel](https://tl.liveproto.dev/type/InputChannel)

##### <pre>مثال</pre>
```php
$inputChannel = $client->get_input_channel_from_message(message : $message);
```

---

## get_input_user()

یک آبجکت input user را resolve می‌کند و برمی‌گرداند تا در متودهای API استفاده شود

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- user(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - شناسه‌ی کاربر (نام کاربری، شناسه یا آبجکت کامل user)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputUser](https://tl.liveproto.dev/type/InputUser)

##### <pre>مثال</pre>
```php
$inputPeer = $client->get_input_peer('me');

$inputUser = $client->get_input_user('@LiveProtoBot');

$client->messages->startBot(bot : $inputUser,peer : $inputPeer,start_param : 'love',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## get_input_user_from_message()

یک min user را تعریف می‌کند که در یک پیام مشخص از یک چت مشخص دیده شده است

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>آرگومان‌ها</pre>
- message(<small>object</small>) <kbd style="color : red">الزامی</kbd> :
  - آبجکت پیام، یک نمونه از [Message](https://tl.liveproto.dev/type/Message)

##### <pre>مقدار برگشتی</pre>
یک نمونه از [InputUser](https://tl.liveproto.dev/type/InputUser)

##### <pre>مثال</pre>
```php
$inputUser = $client->get_input_user_from_message(message : $message);
```

---

## get_me()

کاربر یا ربات احراز هویت‌شده‌ی فعلی را برمی‌گرداند

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>مقدار برگشتی</pre>
یک نمونه از [User](https://tl.liveproto.dev/constructor/user)

##### <pre>مثال</pre>
```php
var_dump($client->get_me());
```

---

## is_bot()

بررسی می‌کند که کلاینت فعلی به عنوان ربات احراز هویت شده است یا نه

قابل استفاده برای :
- [x] کاربران
- [x] ربات‌ها

##### <pre>مقدار برگشتی</pre>
اگر کلاینت ربات باشد true و اگر کاربر باشد false برمی‌گرداند

##### <pre>مثال</pre>
```php
var_dump($client->is_bot());
```

---

?> نکته، آنچه خواندید فقط متودهای اختصاصی ساخته‌شده توسط کتابخانه بودند، نه متودهایی که بتوانید مستقیم فراخوانی کنید ! [فراخوانی توابع خام](fa/invoking.md)
