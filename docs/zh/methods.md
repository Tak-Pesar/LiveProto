# 方法

?> 注意：本节只介绍为了方便你使用原始 API 而提供的方法，我把它们称为自定义方法

---

## update_password()

把账号密码更新为新密码，或者移除密码

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 如果参数 `$new` 的值为 null，`2FA` 将被移除

##### <pre>参数</pre>
- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 当前密码（如果需要），为 null 时使用会话中保存的密码

- new(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要设置的新密码

- hint(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于找回密码的提示

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于重置密码的恢复邮箱

##### <pre>返回值</pre>
Bool

##### <pre>示例</pre>
```php
$client->update_password(password : 'oldPass',new : 'newPass',hint : 'MyHint',email : 'user@example.com');
```

---

## send_email_code()

向指定邮箱发送验证码

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- email(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 接收验证码的邮箱地址

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('默认值 : EmailPurpose::LOGINSETUP')">可选</kbd> :
  - 邮箱验证请求的用途，[`EmailPurpose`](zh/enums.md#EmailPurpose) 的枚举值之一

##### <pre>返回值</pre>
[SentEmailCode](https://tl.liveproto.dev/type/account.SentEmailCode) 的实例

##### <pre>示例</pre>
```php
$client->send_email_code(email : 'user@example.com');
```

---

## verify_email()

使用给定的验证码验证邮箱

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- code(<small>string</small>,<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 发送到邮箱的验证码

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('默认值 : EmailPurpose::LOGINSETUP')">可选</kbd> :
  - 进行邮箱验证的用途，[`EmailPurpose`](zh/enums.md#EmailPurpose) 的枚举值之一

##### <pre>返回值</pre>
[EmailVerified](https://tl.liveproto.dev/type/account.EmailVerified) 的实例

##### <pre>示例</pre>
```php
$client->verify_email(code : 123456);
```

---

## send_code()

向给定的手机号发送确认码

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- phone_number(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 接收确认码的手机号

- ...settings(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [codeSettings](https://tl.liveproto.dev/constructor/codeSettings) 构造器

##### <pre>返回值</pre>
[SentCode](https://tl.liveproto.dev/type/auth.SentCode) 的实例

##### <pre>示例</pre>
```php
$client->send_code(phone_number : '+1234567890');

$client->send_code(phone_number : '+8884567890', unknown_number : true);
```

---

## sign_in()

以已有的用户或机器人身份登录 Telegram

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- code(<small>string</small>,<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - Telegram 发送的确认码。如果你通过应用把它发送出去，它会立即失效

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 2FA 密码，抛出 `SESSION_PASSWORD_NEEDED` 异常时需要

- bot_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于以机器人身份登录

- web_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于通过 Telegram 网页版登录

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - Telegram 发送到账号登录邮箱的确认码，当确认码通过邮件送达时使用

##### <pre>返回值</pre>
[auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization) 的实例

##### <pre>示例</pre>
```php
$client->sign_in(code : 12345);

$client->sign_in(email : '123456');

$client->sign_in(password : 'HelloWorld');

$client->sign_in(bot_token : '4839574812:AAFD39kkdpWt3ywyRZergyOLMaJhac60qc');
```

---

## sign_up()

此方法用于创建新账号，并且你的客户端必须是[官方](zh/configuration.md#Params)客户端

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- first_name(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 为你的账号设置名字

- last_name(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 为你的账号设置姓氏

##### <pre>返回值</pre>
[auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization) 的实例

##### <pre>示例</pre>
```php
$client->sign_up(first_name : 'Tak', last_name : 'None');
```

---

## resend_code()

重新发送确认码

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>返回值</pre>
[SentCode](https://tl.liveproto.dev/type/auth.SentCode) 的实例

##### <pre>示例</pre>
```php
$client->resend_code();
```

---

## cancel_code()

取消确认码

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>返回值</pre>
Bool

##### <pre>示例</pre>
```php
$client->cancel_code();
```

---

## reset_login_email()

重置登录邮箱

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>返回值</pre>
[SentCode](https://tl.liveproto.dev/type/auth.SentCode) 的实例

##### <pre>示例</pre>
```php
$client->reset_login_email();
```

---

## firebase_sms()

此方法用于通过短信发送确认码，并且你的客户端必须是[官方](zh/configuration.md#Params)客户端

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- safety(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - Android SafetyNet token，两个参数都为 null 时会发送一个默认 token

- push(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - iOS push secret

##### <pre>返回值</pre>
Bool

##### <pre>示例</pre>
```php
$client->firebase_sms();
```

---

## log_out()

退出当前会话

可用于：
- [x] 用户
- [x] 机器人

##### <pre>返回值</pre>
[auth.LoggedOut](https://tl.liveproto.dev/type/auth.LoggedOut) 的实例

##### <pre>示例</pre>
```php
$client->log_out();
```

---

## login_token()

生成一个登录 token，它以二维码形式展示，由已登录的客户端扫描

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('默认值 : array()')">可选</kbd> :
  - 已登录用户的 ID 列表，用于避免同一个用户登录两次

##### <pre>返回值</pre>
形如 `tg://login?token=base64encodedtoken` 的字符串

##### <pre>示例</pre>
```php
$client->login_token();
```

---

## accept_token()

接受嵌在二维码中的登录 token

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- token(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 二维码中的登录 token，可以是 `tg://login?token=...` 链接，也可以是原始 token

##### <pre>返回值</pre>
[Authorization](https://tl.liveproto.dev/type/Authorization) 的实例

##### <pre>示例</pre>
```php
$client->accept_token(token : 'tg://login?token=base64encodedtoken');
```

---

## wait_token()

等待登录 token 被另一个客户端接受，然后完成登录

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('默认值 : array()')">可选</kbd> :
  - 已登录用户的 ID 列表，用于避免同一个用户登录两次

- timeout(<small>int</small>) <kbd onclick = "alert('默认值 : 30')">可选</kbd> :
  - 最长等待时间，单位为秒

##### <pre>返回值</pre>
Void

##### <pre>示例</pre>
```php
$token = $client->login_token();

echo 'Show this link as a QR code : ' , $token , PHP_EOL;

$client->wait_token(timeout : 60);
```

---

## create_reply_markup()

根据普通键盘、inline 键盘、移除键盘请求或 force-reply 请求创建 Telegram reply markup。键盘的行和按钮会被转换为对应的 MTProto reply markup 对象

可用于：
- [ ] 用户
- [x] 机器人

> [!NOTE]
> 一次只能创建一种 markup。如果提供了多个选项，优先级依次为键盘、inline 键盘、移除键盘、force reply

##### <pre>参数</pre>
- keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 包含普通回复键盘按钮的二维数组。每个内层数组表示一行按钮

- inline_keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 包含 inline 键盘按钮的二维数组。每个内层数组表示一行 inline 按钮

- remove_keyboard(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，创建移除键盘的 markup，指示 Telegram 客户端移除当前显示的自定义键盘

- force_reply(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，创建 force-reply markup，要求 Telegram 客户端向用户显示回复界面

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 直接传给所生成的 Telegram reply markup 构造器的附加参数 ( e.g. `resize` , `single_use` , `placeholder` )

##### <pre>返回值</pre>
[ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) 的实例

##### <pre>示例</pre>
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

把 Bot API 风格的按钮定义数组转换为 Telegram 键盘按钮行对象

可用于：
- [ ] 用户
- [x] 机器人

> [!NOTE]
> 支持所有常见的 Telegram 按钮类型，包括 URL、callback、web app、login URL、request user、request chat、request contact、request location、inline query、支付、copy text 等

##### <pre>参数</pre>
- buttons(<small>array</small>) <kbd style="color : red">必填</kbd> :
  - 按钮定义数组。每个按钮必须是一个关联数组，至少包含 text 字段以及该按钮类型所需的属性

- inline(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 决定是否把按钮创建为 inline 键盘按钮。为 false 时生成普通的回复键盘按钮

##### <pre>返回值</pre>
[KeyboardButtonRow](https://tl.liveproto.dev/constructor/keyboardButtonRow) 或 [KeyboardInlineButtonRow](https://tl.liveproto.dev/constructor/keyboardInlineButtonRow) 的实例

##### <pre>示例</pre>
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

点击消息 reply markup 中的某个按钮，可以通过位置、文本、callback data、query 或过滤函数来查找按钮

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- message(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 包含该按钮的消息对象，[Message](https://tl.liveproto.dev/type/Message) 的实例

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮所在的行索引，未提供 `j` 时它是按钮在所有行中依次计数的索引，两者都从 0 开始

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮所在的列索引

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要点击的按钮的文本

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮的 callback data

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - switch inline 按钮的 query

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于筛选按钮的函数，它会依次接收每个按钮，第一个使其返回 true 的按钮会被点击

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于那些需要 2FA 的按钮，为 null 时使用会话中保存的密码

- contact(<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于分享联系人，包含 `phone` 和 `firstname` 的数组（`lastname` 和 `vcard` 可选），为 null 时分享你自己的联系人

- geo(<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于分享位置，包含 `lat` 和 `long` 的数组

- poll(<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于 request-poll 按钮的投票信息。数组必须包含 question 和 answers

- platform(<small>string</small>) <kbd onclick = "alert('默认值 : android')">可选</kbd> :
  - 打开 WebView 或 Simple WebView 按钮时传给 Telegram 的客户端平台

- chat(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 当按钮需要选择或切换到另一个聊天时使用的 peer，例如 request-peer 或 switch-inline 按钮

##### <pre>返回值</pre>
与所选按钮关联的 Telegram 方法返回的结果，例如消息、callback 应答、URL 授权结果、支付表单、inline query 结果或其他 MTProto 对象

##### <pre>示例</pre>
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

在 reply markup 中查找按钮但不点击它，可以通过位置、文本、callback data、query 或过滤函数来查找按钮

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 没有按钮匹配时会抛出异常

##### <pre>参数</pre>
- reply_markup(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 消息的 reply markup，[ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) 的实例

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮所在的行索引，未提供 `j` 时它是按钮在所有行中依次计数的索引，两者都从 0 开始

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮所在的列索引

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮的文本

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 按钮的 callback data

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - switch inline 按钮的 query

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于筛选按钮的函数，它会依次接收每个按钮，第一个使其返回 true 的按钮会被返回

##### <pre>返回值</pre>
[KeyboardButton](https://tl.liveproto.dev/type/KeyboardButton) 或 [KeyboardInlineButton](https://tl.liveproto.dev/type/KeyboardInlineButton) 的实例

##### <pre>示例</pre>
```php
$button = $client->get_button(reply_markup : $message->reply_markup,text : 'Click me');

echo 'Button type : ' , $button->type->getClass() , PHP_EOL;
```

---

## get_dialogs()

获取对话列表（聊天、群组、频道等...）

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用作分页偏移的 peer

- offset(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 要跳过的对话数量，只对置顶的对话生效

- offset_id(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 消息 ID 偏移，用于相对某条特定消息进行获取

- offset_date(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 用于分页的日期（unix 时间戳）偏移

- limit(<small>int</small>) <kbd onclick = "alert('默认值 : 100')">可选</kbd> :
  - 一次请求 / 一批中最多获取的对话数量

- saved(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，将使用 getSavedDialogs 或 getPinnedSavedDialogs ( pinned = true) 方法

- pinned(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，只通过 getPinnedDialogs 或 getPinnedSavedDialogs ( saved = true ) 方法获取置顶的对话

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 hash 生成器（Closure 或索引数组），用于消息集合的缓存 / 校验

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 透传给底层调用的其他可变参数 ( e.g. , folder_id )

##### <pre>返回值</pre>
一个迭代器，产出的对象带有属性 `dialog`（[Dialog](https://tl.liveproto.dev/type/Dialog) 或 [SavedDialog](https://tl.liveproto.dev/type/SavedDialog)）、`message`（[Message](https://tl.liveproto.dev/type/Message)）和 `peer`（[User](https://tl.liveproto.dev/type/User) 或 [Chat](https://tl.liveproto.dev/type/Chat)）

##### <pre>示例</pre>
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

把原始 dialogs 结果中的每个对话与它的最新消息和它的 peer 配对

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- results(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - [messages.getDialogs](https://tl.liveproto.dev/method/messages.getDialogs) 或 [messages.getSavedDialogs](https://tl.liveproto.dev/method/messages.getSavedDialogs) 的结果

##### <pre>返回值</pre>
对象数组，每个对象带有属性 `dialog` , `message` 和 `peer`

##### <pre>示例</pre>
```php
$results = $client->messages->getDialogs(offset_date : 0,offset_id : 0,offset_peer : $client->inputPeerEmpty(),limit : 10,hash : 0);

foreach($client->parse_dialogs($results) as $item){
	echo 'Peer id : ' , $client->get_peer_id($item->dialog->peer) , PHP_EOL;
}
```

---

## get_difference()

获取更新差异（消息、编辑等...）

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 此方法返回一个生成器，请使用 foreach 进行迭代

##### <pre>参数</pre>
- pts(<small>int</small>) <kbd onclick = "alert('默认值 : 1')">可选</kbd> :
  - 最后已知的 PTS (Persistent Timestamp)

- date(<small>int</small>) <kbd onclick = "alert('默认值 : 1')">可选</kbd> :
  - 最后已知的更新日期

- qts(<small>int</small>) <kbd onclick = "alert('默认值 : 1')">可选</kbd> :
  - 最后已知的 QTS (Queue Timestamp)

- total_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : 0x7fffffff')">可选</kbd> :
  - 告诉服务器：当远端 pts 过大、差异超过 `pts_total_limit` 时不要返回差异

- pts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 一次差异中最多返回的 pts 更新数量（`pts_limit`）

- qts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 一次差异中最多返回的 qts 更新数量（`qts_limit`）

- deep(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 当差异过长时，是否查找仍然可用的最旧 pts，而不是直接跳到最新状态

##### <pre>返回值</pre>
一个 [Generator](https://www.php.net/manual/en/class.generator)，持续产出 [updates.Difference](https://tl.liveproto.dev/type/updates.Difference) 的实例，直到没有新的差异为止

##### <pre>示例</pre>
```php
foreach($client->get_difference() as $difference){
	var_dump($difference);
}
```

---

## get_channel_difference()

获取某个特定频道的增量更新（消息、编辑及其他事件）

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 此方法返回一个生成器，请使用 foreach 进行迭代

##### <pre>参数</pre>
- channel(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - 频道的标识，可以是频道 ID、username 字符串或 Channel 对象，它会被传给 [get_input_channel](zh/methods.md#get_input_channel)

- filter(<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 过滤器必须是 [ChannelMessagesFilter](https://tl.liveproto.dev/type/ChannelMessagesFilter) 类型

- pts(<small>int</small>) <kbd onclick = "alert('默认值 : 1')">可选</kbd> :
  - 该频道当前的 pts 状态，使用最后收到的 pts 可以从上次中断的地方继续

- limit(<small>int</small>) <kbd onclick = "alert('默认值 : 0x7fffffff')">可选</kbd> :
  - 每次请求最多获取的更新数量（Telegram 可能会施加自己的限制）

##### <pre>返回值</pre>
一个 [Generator](https://www.php.net/manual/en/class.generator)，持续产出 [updates.ChannelDifference](https://tl.liveproto.dev/type/updates.ChannelDifference) 的实例（包含消息、其他更新、用户、聊天），直到没有新的更新为止

##### <pre>示例</pre>
```php
foreach($client->get_channel_difference('@LiveProto') as $channelDifference){
	var_dump($channelDifference);
}
```

---

## inputify_file_location()

用于获取媒体的 input file location，下载该媒体时需要它

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- media(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 媒体可以是 photo , document , encryptedFile , stickerSet，或者 user , chat , channel（用于它们的头像）

- thumb_size(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要下载的缩略图尺寸（仅适用于照片和文档）

##### <pre>返回值</pre>
[InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation) 的实例

##### <pre>示例</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$inputFileLocation = $client->inputify_file_location(media : $document);
```

---

## perform_download()

按照请求的传输方式执行下载。委托给 file、stream 或 browser 下载处理逻辑，并返回与传输方式对应的结果

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- destination(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - 下载的目标。对于 TransferKind::FILE 是文件（或目录）的路径，对于 TransferKind::BROWSER 是发送给浏览器的文件名，对于 TransferKind::STREAM 会被忽略并改为返回一个生成器

- size(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 文件的总大小，单位为字节（未知 / 流式时为负数 / 零）

- dc_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 存储该文件的数据中心 ID（用于切换连接）

- location(<small>InputFileLocation</small>) <kbd style="color : red">必填</kbd> :
  - 指向 Telegram 上远程文件的 [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation) 对象

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的回调，调用时传入进度百分比（float）。在某些实现中返回 false（或回调结果为 false）可以取消

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密密钥，在文件字节被加密时使用（secret 或 CDN 加密文件）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的初始化向量，用于解密

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 决定文件的传输方式：TransferKind::FILE（保存到本地文件）、TransferKind::STREAM（逐块产出）或 TransferKind::BROWSER（以 HTTP 下载的形式输出），参见 [`TransferKind`](zh/enums.md#TransferKind)

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 MIME 类型，用于设置/推断文件扩展名，或为浏览器下载设置 Content-Type

##### <pre>返回值</pre>
TransferKind::FILE 时返回本地路径（string），TransferKind::STREAM 时返回 [Generator](https://www.php.net/manual/en/class.generator)，TransferKind::BROWSER 时返回 HTTP 状态码整数 (e.g. 200/206)

##### <pre>示例</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

$client->perform_download(destination : '/tmp/out.bin',size : 0x100000000,dc_id : 2,location : $inputFileLocation);
```

---

## apply_raw_buffer()

把原始字节缓冲区应用到请求的传输方式上：把字节写入文件、为 stream 产出字节，或为 browser 传输发送 HTTP 下载响应

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- destination(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - 目标路径 (string) 或取决于传输方式的其他接收方。如果提供的是目录，会自动生成文件名

- bytes(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 将被写入、产出或发送给客户端的原始字节

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的回调，调用时传入 100。如果回调返回 / await 得到 false，操作会被视为已取消

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密密钥，如果提供，字节在应用之前会先被解密

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密 IV，与 key 一起使用

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 如何处理这些字节：FILE（保存）、STREAM（产出）或 BROWSER（发送 HTTP 响应）

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 MIME 类型，可用于确定保存文件的扩展名或浏览器的 Content-Type

##### <pre>返回值</pre>
TransferKind::FILE 时返回已保存文件的路径字符串；TransferKind::STREAM 时产出字节 (Generator)；TransferKind::BROWSER 时返回 HTTP 状态码 int 或 null（HEAD 请求或被取消时）

##### <pre>示例</pre>
```php
$bytes = random_bytes(0xa00000);

$client->apply_raw_buffer(destination : './save.bin',bytes : $bytes);
```

---

## download_chunks()

从 Telegram 分块下载文件（支持 CDN 和并行请求）。以偏移量为键产出字节块。专为使用多连接和 CDN 处理的高性能下载而设计

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- size(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 文件总大小，单位为字节（大小未知 / 流式时为负数 / 零）

- dc_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 存储该媒体的数据中心 id

- location(<small>InputFileLocation</small>) <kbd style="color : red">必填</kbd> :
  - 指向 Telegram 上远程文件的 [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation) 对象

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的回调，用于接收进度百分比（float）

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密密钥，在分块被加密时使用（CDN 或 secret 文件）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密 IV，与 key 一起使用

- offset(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 开始下载的字节偏移

- limit(<small>int</small>) <kbd onclick = "alert('默认值 : 1024')">可选</kbd> :
  - 对齐之前每次调用请求的最大分块大小（单位 KB），只在大小未知时使用

##### <pre>返回值</pre>
[Generator](https://www.php.net/manual/en/class.generator) 的实例，以偏移量为键产出字节字符串 ( int => string )

##### <pre>示例</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

foreach($client->download_chunks(size : 0x100000000,dc_id : 2,location : $inputFileLocation) as $offset => $bytes){
	// write $bytes at $offset //
}
```

---

## download_browser()

按照 Range 请求把文件流式输出给 HTTP 客户端。发送正确的 HTTP 头并直接输出字节缓冲区。返回 HTTP 状态码（200 或 206 等），在 HEAD / 取消 / 出错时返回 null

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 展示给浏览器的文件名（留空则根据 file location 生成名称）

- mime_type(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 用于设置 Content-Type 头并确定文件扩展名的 MIME 类型

- size(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 远程文件的总大小，单位为字节

- dc_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 文件所在的数据中心 id

- location(<small>InputFileLocation</small>) <kbd style="color : red">必填</kbd> :
  - 文件的远程 input location

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的进度回调，用于接收流式传输的进度

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密密钥，用于加密的分块

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密 IV

##### <pre>返回值</pre>
已发送字节时为 HTTP 状态码整数（200 或 206），HEAD 请求或下载被取消 / 失败时为 null

##### <pre>示例</pre>
```php
$status = $client->download_browser(path : 'compressed',mime_type : 'application/zip',size : 100 * 1024 * 1024,dc_id : 4,location : $location);

if($status === 206){
	/* partial content was served */
}
```

---

## download_file()

通过消费 download_chunks 生成器并把分块写入本地文件，把完整文件下载到磁盘。在可能的情况下会确保设置文件扩展名

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 目标文件路径（可以是目录 - 会自动生成文件名）

- mime_type(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 没有扩展名时用于推断文件扩展名的 MIME 类型

- size(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 远程文件的总大小，单位为字节

- dc_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 存储该文件的数据中心 id

- location(<small>InputFileLocation</small>) <kbd style="color : red">必填</kbd> :
  - 远程 file location 对象

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的进度回调，在下载并写入分块的过程中以百分比值调用

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密密钥，用于加密的下载

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的解密 IV

##### <pre>返回值</pre>
一个字符串，包含已下载文件最终的本地路径（可能带有新追加的扩展名）

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@LiveProto');
$photo_id = $client->get_peer($peer)->photo->photo_id;
$location = $client->inputPeerPhotoFileLocation(peer : $peer,photo_id : $photo_id,big : true);

$client->download_file(path : __DIR__.DIRECTORY_SEPARATOR.'file',mime_type : 'image/jpeg',size : 2 * 1024 * 1024,dc_id : 3,location : $location);
```

---

## download_photo()

下载 photo 媒体对象

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - Photo 或 message media photo 对象

- big(<small>bool</small>) <kbd onclick = "alert('默认值 : true')">可选</kbd> :
  - 是否下载大尺寸

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 加密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 初始化向量（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
```php
$full = $client->get_full_peer('@LiveProto');

$client->download_photo(to : './file.jpg',file : $full->chat_photo);
```

---

## download_profile_photo()

下载 user , chat 或 channel 的头像

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 带有头像的 User、Chat 或 Channel 对象，或者它们的 full 对象 ( UserFull , ChatFull , ChannelFull )

- big(<small>bool</small>) <kbd onclick = "alert('默认值 : true')">可选</kbd> :
  - 是否下载大尺寸

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的初始化向量（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
```php
$peer = $client->get_peer('@LiveProto');

$client->download_profile_photo(to : './file.jpeg',file : $peer);
```

---

## download_document()

下载 document 或它的缩略图

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - Document 或 message media document 对象

- thumb(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 是否下载 document 的缩略图而不是完整的 document

- big(<small>bool</small>) <kbd onclick = "alert('默认值 : true')">可选</kbd> :
  - 是否下载大尺寸

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的初始化向量（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$client->download_document(to : './file.tgs',file : $document);
```

---

## download_web_document()

根据 URL 下载 web document

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 包含 URL 和 metadata 的 WebDocument 对象

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的初始化向量（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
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

以 vCard 形式下载联系人信息

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 包含 vCard 的 media contact 对象

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的初始化向量（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
```php
$mediaContact = $client->inputMediaContact(phone_number : '+123456789',first_name : 'Live',last_name : 'Proto',vcard : strval(null));

$client->download_contact(to : './file.vcard',file : $mediaContact);
```

---

## download_secret_file()

下载并解密 secret / 加密文件

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- to(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - destination 的别名，指定传输的数据应写入或交付到哪里

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - encrypted file 对象、decrypted message 对象或 `updateNewEncryptedMessage` 更新

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的加密密钥（可用时从消息的媒体中获取）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于解密的加密 iv（可用时从消息的媒体中获取）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
```php
$encryptedMessage = $client->fetchUpdate(array('updateNewEncryptedMessage','updateEncryption'),callback : fn(object $update) : bool => boolval(isset($update->message->file) and $update->message->file->getClass() === 'encryptedFile'),timeout : 100)->await();

$path = $client->download_secret_file(to : './file',file : $encryptedMessage);

/* If you have not chosen any extension for your file, we will choose one for you and include it in the output */
echo 'Path : ' , $path , PHP_EOL;
```

---

## download_media()

自动下载正确类型的媒体 ( photo , document , ... )

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 建议你只在必要时才使用其他下载方法。最简单也是最好的方式就是使用这个方法

##### <pre>参数</pre>
- destination(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - 传输的目标输出。它的含义取决于所选的 [`TransferKind`](zh/enums.md#TransferKind)

- media(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 媒体对象 ( photo , document , contact , web document , secret file , user / chat / channel 的头像 , ... )

- thumb(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 是否下载 document 的缩略图而不是完整的 document

- big(<small>bool</small>) <kbd onclick = "alert('默认值 : true')">可选</kbd> :
  - 是否下载大尺寸

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 下载进度的回调

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密密钥（如果需要）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 解密 iv（如果需要）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 定义下载的数据如何交付（保存到文件、流式输出或直接发送给浏览器）

##### <pre>返回值</pre>
传输的结果，因传输方式而异（路径、生成器或 HTTP 状态码）

##### <pre>示例</pre>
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

生成 Telegram 消息的 diff 实体，用来描述两个文本字符串之间的变化

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 在需要高效编辑消息时很有用。生成的实体描述了文本中被插入、删除和替换的部分

##### <pre>参数</pre>
- oldText(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 修改之前的原始文本

- newText(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 修改之后的新文本

##### <pre>返回值</pre>
[MessageEntity](https://tl.liveproto.dev/type/MessageEntity) diff 对象的数组

##### <pre>示例</pre>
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

把 Markdown 格式的字符串解析为 Telegram 的文本 + entities 数组

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- text(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 你的 Markdown 格式文本

##### <pre>返回值</pre>
包含两项的数组：纯文本，以及从 Markdown 解析出的 [MessageEntity](https://tl.liveproto.dev/type/MessageEntity) 数组

##### <pre>示例</pre>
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

转义字符串中 Markdown 的特殊字符

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- text(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要转义的文本

##### <pre>返回值</pre>
转义后的字符串

##### <pre>示例</pre>
```php
$escaped = $client->markdown_escape('~~Strike~~');

list($text,$entities) = $client->markdown('How do we create a string like ~~Strike~~ ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## html()

把 HTML 格式的字符串解析为 Telegram 的文本 + entities 数组

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- text(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 你的 HTML 格式文本

##### <pre>返回值</pre>
包含两项的数组：纯文本，以及从 HTML 解析出的 [MessageEntity](https://tl.liveproto.dev/type/MessageEntity) 数组

##### <pre>示例</pre>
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

转义字符串中 HTML 的特殊字符

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- text(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要转义的文本

##### <pre>返回值</pre>
转义后的字符串

##### <pre>示例</pre>
```php
$escaped = $client->html_escape('<s>strikethrough</s>');

list($text,$entities) = $client->html('How do we create a string like <s>strikethrough</s> ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## format_entities()

为每个消息实体添加它所覆盖的那部分文本

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- text(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 这些实体所属的纯文本

- entities(<small>array</small>) <kbd style="color : red">必填</kbd> :
  - [MessageEntity](https://tl.liveproto.dev/type/MessageEntity) 对象的数组

##### <pre>返回值</pre>
复制后的实体数组，每个实体都有 `text` 属性，带有 `url` 的实体还有一个用于请求该地址的 `open` 闭包

##### <pre>示例</pre>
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

用于从 message media 获取媒体的 input

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- messageMedia(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 必须是 [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) 类型的对象

##### <pre>返回值</pre>
[InputMedia](https://tl.liveproto.dev/type/InputMedia) 的实例

##### <pre>示例</pre>
```php
$messageMedia = $client->messageMediaDice(value : 6,emoticon : '🎲');

$inputMedia = $client->get_input_media($messageMedia);

$peer = $client->get_input_peer('@TakNone');

$caption = 'Hello World 🌎';

$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : $caption,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## inputify_media()

用于从媒体获取任意媒体的 input

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- media(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 媒体可以是 photo , document , geoPoint , webDocument 或 game

##### <pre>返回值</pre>
[InputPhoto](https://tl.liveproto.dev/type/InputPhoto), [InputDocument](https://tl.liveproto.dev/type/InputDocument), [InputGeoPoint](https://tl.liveproto.dev/type/InputGeoPoint), [InputWebDocument](https://tl.liveproto.dev/type/InputWebDocument) 或 [InputGame](https://tl.liveproto.dev/type/InputGame) 的实例

##### <pre>示例</pre>
```php
$photo = $client->photoEmpty(id : 123456789);

$inputPhoto = $client->inputify_media(media : $photo);
```

---

## get_message_media()

用于根据已上传的 input media 获取 message media

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- inputMedia(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 必须是 [InputMedia](https://tl.liveproto.dev/type/InputMedia) 类型的对象

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 表示 peer 的用户名、用户 ID 或对象，为 null 时使用你自己的 peer（对机器人来说是空 peer）

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [uploadMedia](https://tl.liveproto.dev/method/messages.uploadMedia)

##### <pre>返回值</pre>
[MessageMedia](https://tl.liveproto.dev/type/MessageMedia) 的实例

##### <pre>示例</pre>
```php
$inputFile = $client->upload_file(path : './file.png');

$inputMedia = $client->inputMediaUploadedPhoto(file : $inputFile);

$messageMedia = $client->get_message_media(inputMedia : $inputMedia);
```

---

## get_input_media_uploaded()

上传本地文件并返回可直接发送的 input media

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 对于文档，mime 类型会从文件中检测，文件名会作为 attribute 添加，除非你传入自己的 `attributes`

##### <pre>参数</pre>
- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 文件在本地磁盘上的路径

- file_type(<small>FileType</small>) <kbd style="color : red">必填</kbd> :
  - 指定如何处理该文件，`FileType::PHOTO` 会创建 uploaded photo，其他枚举值都会创建 uploaded document，使用 [`FileType`](zh/enums.md#FileType) 枚举

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [inputMediaUploadedPhoto](https://tl.liveproto.dev/constructor/inputMediaUploadedPhoto) 或 [inputMediaUploadedDocument](https://tl.liveproto.dev/constructor/inputMediaUploadedDocument) ( e.g. , attributes , spoiler , ttl_seconds )

##### <pre>返回值</pre>
[InputMedia](https://tl.liveproto.dev/type/InputMedia) 的实例

##### <pre>示例</pre>
```php
use Tak\Liveproto\Enums\FileType;

$inputMedia = $client->get_input_media_uploaded(path : './photo.jpg',file_type : FileType::PHOTO,spoiler : true);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : 'The caption',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## decode_vector_thumbnail()

把矢量缩略图（photoPathSize）的字节转换为 SVG 图片

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- bytes(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - [photoPathSize](https://tl.liveproto.dev/constructor/photoPathSize) 的 `bytes`

##### <pre>返回值</pre>
包含 SVG 图片的字符串

##### <pre>示例</pre>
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

把 stripped 缩略图（photoStrippedSize）的字节转换为 JPEG 图片

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 如果这些字节不是 stripped 缩略图，则原样返回

##### <pre>参数</pre>
- stripped(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - [photoStrippedSize](https://tl.liveproto.dev/constructor/photoStrippedSize) 的 `bytes`

##### <pre>返回值</pre>
包含 JPEG 图片的字符串

##### <pre>示例</pre>
```php
foreach($message->media->photo->sizes as $size){
	if($size->getClass() === 'photoStrippedSize'){
		file_put_contents('./preview.jpg',$client->get_stripped_thumbnail($size->bytes));
	}
}
```

---

## from_file_id()

解析 Telegram Bot API 风格的 file_id，并把它转换为内部的文件表示

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 结果中的 `download` 闭包接受参数 ( `$destination` , `$progresscallback` , `$key` , `$iv` , `$transfer_kind` , `$mime_type` )，它们会被传给 [perform_download](zh/methods.md#perform_download) 方法

##### <pre>参数</pre>
- file_id(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 从 Bot API 收到的 file_id 字符串 (e.g., in a message)

##### <pre>返回值</pre>
表示解码后的内部文件引用的对象，带有属性 `file_type` , `dc_id` , `id` , `access_hash` , `file_reference` , `input_location` , `version` , `sub_version` 以及 `download` 闭包

##### <pre>示例</pre>
```php
$fileObject = $client->from_file_id('AgACAgUAAxkBAA..');

echo 'File type : ' , $fileObject->file_type , PHP_EOL;
echo 'File data center id : ' , $fileObject->dc_id , PHP_EOL;

$realpath = $fileObject->download(destination : './file');

echo 'File downloaded in : ' , $realpath;
```

---

## to_file_id()

把内部的 MTProto 文件引用编码为 Telegram Bot API 风格的 `file_id` 字符串

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- file_type(<small>FileType</small>) <kbd style="color : red">必填</kbd> :
  - 枚举形式的 file ID 类型 ( e.g. Photo , Document )，类型为 [`FileType`](zh/enums.md#FileType)

- dc_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 存储该文件的数据中心 ID

- input_location(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 内部的 location 对象 ( e.g. `InputDocumentFileLocation` , `inputWebDocument` , ... )，包含 `volume_id` , `local_id` , `secret` , `url` 等标识参数

- version(<small>int</small>) <kbd onclick = "alert('默认值 : 4')">可选</kbd> :
  - file_id 的版本，必须与 Bot API 期望的版本一致

- sub_version(<small>int</small>) <kbd onclick = "alert('默认值 : 54')">可选</kbd> :
  - file_id 的子版本，由 Telegram 内部使用

##### <pre>返回值</pre>
表示 Bot API `file_id` 的 URL-safe base64 字符串

##### <pre>示例</pre>
```php
$file_id = 'AgACAgUAAxkBAA..';

$fileObject = $client->from_file_id($file_id);

$generated = $client->to_file_id($fileObject->file_type,$fileObject->dc_id,$fileObject->input_location,$fileObject->version,$fileObject->sub_version);

var_dump($file_id === $generated);
```

---

## edit_inline()

编辑之前通过 inline 模式发送的 inline 机器人消息

可用于：
- [ ] 用户
- [x] 机器人

> [!NOTE]
> 支持编辑文本、媒体、entities 和 reply markup

##### <pre>参数</pre>
- id(<small>InputBotInlineMessageID</small>) <kbd style="color : red">必填</kbd> :
  - 要编辑的 inline 消息的标识

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 新的消息文本

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于格式化的解析模式，支持的值：HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要附加的新媒体。可以是本地文件路径，也可以是 [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) 类型的对象

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 一个 [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) 对象，或者一个以 [create_reply_markup](zh/methods.md#create_reply_markup) 的参数为键的数组，例如 `['inline_keyboard'=>$rows]` 或 `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('默认值 : FileType::DOCUMENT')">可选</kbd> :
  - 上传本地媒体文件时使用的文件类型，使用 [`FileType`](zh/enums.md#FileType) 枚举

- uploaded(<small>array</small>) <kbd onclick = "alert('默认值 : array()')">可选</kbd> :
  - 传给 [get_input_media_uploaded](zh/methods.md#get_input_media_uploaded) 的附加上传参数

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 转发给底层 [`editInlineBotMessage`](https://tl.liveproto.dev/method/messages.editInlineBotMessage) 的其他可变参数

##### <pre>返回值</pre>
一个布尔值，表示 inline 消息是否编辑成功

##### <pre>示例</pre>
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

执行机器人的 inline query 并返回结果

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 结果中的 `click` 闭包还接受附加参数 (mixed ...$args)，它们会被传给 [click_inline](zh/methods.md#click_inline) 方法

##### <pre>参数</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要查询的机器人的用户名、ID 或实体

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - inline query 字符串

- offset(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 分页结果的偏移

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 结果将被发送到的 peer（聊天）

- geo_point(<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 查询可选的地理位置

##### <pre>返回值</pre>
包含 inline query 结果的 [BotResults](https://tl.liveproto.dev/type/messages.BotResults) 实例，带有 `click` 辅助方法

##### <pre>示例</pre>
```php
$results = $client->inline_query(bot : '@like',query : 'Do you enjoy working with LiveProto ?');

$resultSent = $results->click(index : 0); // Clicks the first result

$resultSent =  $results->click(type : 'article'); // Click on the first result with the type article

$resultSent = $results->click(type : 'article',index : 1); // Click on the second result with the type article

$resultSent->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_prepared_inline_message()

获取机器人的某个预备好的 inline 消息结果，并可以通过它的 `click` 辅助方法把它发送到聊天中

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 结果中的 `click` 闭包还接受附加参数 (mixed ...$args)，它们会被传给 [click_inline](zh/methods.md#click_inline) 方法

##### <pre>参数</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 你想获取其 inline 结果的机器人的用户名、ID 或实体

- id(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 已预备好的 inline 结果的 ID [PreparedInlineMessage](https://core.telegram.org/bots/api#preparedinlinemessage)

##### <pre>返回值</pre>
带有 `click` 闭包的 [PreparedInlineMessage](https://tl.liveproto.dev/type/messages.PreparedInlineMessage) 实例

##### <pre>示例</pre>
```php
$result = $client->get_prepared_inline_message(bot : '@like',id : 'some-result-id');

$result->click(peer : '@LiveProtoChat');
```

---

## click_inline()

把选中的 inline 结果点击（发送）到聊天中

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 最好不要直接使用这个函数，因为它的闭包是为 inline query 相关方法的输出准备的。结果中的 `click` 闭包还接受附加参数 (mixed ...$args)，它们会被传给 [click_button](zh/methods.md#click_button) 方法

##### <pre>参数</pre>
- query_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - inline query 会话的 ID

- id(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要发送的结果的 ID

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 结果将被发送到的目标 peer（聊天）

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [sendInlineBotResult](https://tl.liveproto.dev/method/messages.sendInlineBotResult)

##### <pre>返回值</pre>
[Updates](https://tl.liveproto.dev/type/Updates) 的实例，可能带有用于点击按钮的 `click` 闭包

##### <pre>示例</pre>
```php
$result = $client->click_inline(query_id : 123456789,id : 'result-id',peer : '@LiveProtoChat');

$result->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_input_peer()

返回给定 peer 标识对应的 input peer 对象 ( InputPeerUser , InputPeerChat , etc. )

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 表示 peer 的用户名、用户 ID、手机号、私有邀请链接、`me` 或对象

- hash(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 当 peer 没有保存在会话中时使用的 access hash（通常不需要）

##### <pre>返回值</pre>
[InputPeer](https://tl.liveproto.dev/type/InputPeer) 的实例

##### <pre>示例</pre>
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

定义一个在某个聊天的某条消息中见过的 min peer

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- message(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 消息对象，[Message](https://tl.liveproto.dev/type/Message) 的实例

##### <pre>返回值</pre>
[InputPeer](https://tl.liveproto.dev/type/InputPeer) 的实例

##### <pre>示例</pre>
```php
$inputPeer = $client->get_input_peer_from_message(message : $message);
```

---

## get_peer()

返回给定 peer 输入解析后的 peer 对象 (user, chat, or channel)

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 用户名、用户 ID 或 peer 对象

##### <pre>返回值</pre>
[User](https://tl.liveproto.dev/constructor/user), [Chat](https://tl.liveproto.dev/constructor/chat), 或 [Channel](https://tl.liveproto.dev/constructor/channel) 的实例

##### <pre>示例</pre>
```php
$peer = $client->get_peer('@example_user');
```

---

## get_full_peer()

获取完整的 peer 信息，包括完整的资料详情和设置

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要获取完整信息的 peer（用户名、ID 或对象）

##### <pre>返回值</pre>
[UserFull](https://tl.liveproto.dev/constructor/userFull) 或 [ChatFull](https://tl.liveproto.dev/constructor/chatFull) 或 [ChannelFull](https://tl.liveproto.dev/constructor/channelFull) 的实例

##### <pre>示例</pre>
```php
var_dump($client->get_full_peer('@LiveProto'));
```

---

## get_peer_id()

从 peer 输入中提取唯一标识（ID）

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - peer 输入（ID、用户名或对象）

##### <pre>返回值</pre>
表示 Telegram user/chat/channel ID 的整数

##### <pre>示例</pre>
```php
var_dump($client->get_peer_id('@LiveProto'));
```

---

## get_peer_type()

根据输入返回 peer 的类型（user、chat 或 channel）

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要分析的目标 peer

##### <pre>返回值</pre>
枚举 [`PeerType`](zh/enums.md#PeerType) 的实例

##### <pre>示例</pre>
```php
var_dump($client->get_peer_type('@LiveProto')); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)
```

---

## send_secret_message()

在端到端加密的私密聊天中发送带自毁计时器的文本消息

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 私密消息的接收者（用户 ID、用户名或 user 对象）

- message(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要在私密聊天中发送的文本内容

- ttl(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 消息的 time-to-live（自毁时间），单位为秒

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage)

##### <pre>返回值</pre>
[SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage) 的实例

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_message(peer : $peer,message : 'This will vanish soon!',ttl : 10);
```

---

## send_secret_file()

在私密聊天中发送带说明文字的文件，端到端加密

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 请改用 [send_secret_media](zh/methods.md#send_secret_media) 方法

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 文件的接收者（用户 ID、用户名或 user 对象）

- file(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要发送的文件对象，[InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例

- message(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 文件的说明文字或描述

- ttl(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 消息被查看后到自毁之前的时间，单位为秒

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage)

##### <pre>返回值</pre>
[SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage) 的实例

##### <pre>示例</pre>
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

在私密聊天中发送带加密和自毁功能的照片、视频、音频或文档

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 接收者（用户 ID、用户名或对象）

- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 媒体文件在本地文件系统中的路径

- caption(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 媒体的说明文字

- ttl(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 自毁计时器，单位为秒

##### <pre>返回值</pre>
[SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage) 的实例

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_media(peer : $peer,path : './file.unknown',caption : 'The caption',ttl : 10);
```

---

## start_secret_chat()

发起一个新的私密聊天会话（Diffie-Hellman 握手）

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 其他用户发起的私密聊天请求会被自动接受

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要与之开始私密聊天的用户（ID、用户名或对象）

##### <pre>返回值</pre>
[EncryptedChat](https://tl.liveproto.dev/type/EncryptedChat) 的实例

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->start_secret_chat(peer : $peer);
```

---

## close_secret_chat()

关闭一个活动中的私密聊天并销毁密钥

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要关闭其私密聊天的 peer

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [discardEncryption](https://tl.liveproto.dev/method/messages.discardEncryption)

##### <pre>返回值</pre>
Bool

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->close_secret_chat(peer : $peer);
```

---

## getTTL()

获取私密聊天中消息的 TTL，未设置时返回账号默认的 history TTL

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要获取其 TTL 的 peer

##### <pre>返回值</pre>
整数 TTL 值（秒）

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$ttl = $client->getTTL(peer : $peer);
```

---

## send_action()

在私密聊天中发送 service action（正在输入、设置 TTL、删除消息等）

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 私密聊天的 peer（用户 ID、用户名或 user 对象）

- action(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 必须是 [DecryptedMessageAction](https://tl.liveproto.dev/type/secret.DecryptedMessageAction) 类型的对象

##### <pre>返回值</pre>
Void

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$action = $client->secret->decryptedMessageActionSetMessageTTL(ttl_seconds : 60);

$client->send_action(peer : $peer,action : $action);
```

---

## get_secret_chat()

获取给定 peer 的私密聊天已保存的状态

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要获取其私密聊天的 peer

##### <pre>返回值</pre>
表示私密聊天状态的数组，与 [get_secret](zh/methods.md#get_secret) 相同

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$chat = $client->get_secret_chat(peer : $peer);

var_dump($chat);
```

---

## get_secret()

根据 ID 获取私密聊天已保存的状态

可用于：
- [x] 用户
- [ ] 机器人

> [!NOTE]
> 找不到私密聊天时会抛出异常

##### <pre>参数</pre>
- chat_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 私密聊天的 ID，或它所属用户的 ID

##### <pre>返回值</pre>
表示私密聊天状态的数组 ( `id` , `access_hash` , `peer` , `auth_key` , `layer` , `ttl` , ... )，其中 `rekey` 键是 [`RekeyState`](zh/enums.md#RekeyState) 的枚举值

##### <pre>示例</pre>
```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## remove_secret_chat()

删除某个特定 peer 的私密聊天数据

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 要删除其 secret 数据的 peer

##### <pre>返回值</pre>
Void

##### <pre>示例</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->remove_secret_chat(peer : $peer);
```

---

## perform_upload()

使用请求的传输方式执行上传。委托给 file、stream 或 callback 上传处理逻辑。返回值取决于所选的传输方式

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- source(<small>mixed</small>) <kbd style="color : red">必填</kbd> :
  - 要上传的内容来源。可以是本地路径或回调

- size(<small>int</small>) <kbd onclick = "alert('默认值 : -1')">可选</kbd> :
  - 内容的总大小，单位为字节。未知 / 流式来源请使用负数 / 零

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 上传使用的数据中心 id（为 null 时由客户端选择）

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的回调，调用时传入上传进度（float 类型的百分比）

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的加密密钥（用于 secret / 加密上传或 CDN 加密）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的加密初始化向量（IV）

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('默认值 : TransferKind::FILE')">可选</kbd> :
  - 数据的传输方式：file（读取文件）、stream（生成器）或 callback（调用它得到的输出），参见 [`TransferKind`](zh/enums.md#TransferKind)

##### <pre>返回值</pre>
[inputFile](https://tl.liveproto.dev/type/InputFile) 或 [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例，流式传输时根据 `transfer_kind` 返回 [Generator](https://www.php.net/manual/en/class.generator)

##### <pre>示例</pre>
```php
$client->perform_upload(source : '/temp/file.bin');
```

---

## upload_chunks()

使用多连接/并行方式分块上传数据，并支持 CDN/Big-file 处理。产出分块请求，最后根据加密情况和大小返回 InputFile/InputFileBig 或 InputEncryptedFile 的某个变体

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 此方法是一个生成器：调用方应把分块字节发送给它 `$generator->send($buffer)`。它负责分块、可选的 AES 加密、小文件的 md5 校验和，并在完成时创建正确的服务器端文件描述

##### <pre>参数</pre>
- size(<small>int</small>) <kbd onclick = "alert('默认值 : -1')">可选</kbd> :
  - 总大小，单位为字节。负数 / 零表示未知 / 流式。用于选择分块大小和 big-file 逻辑

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 执行上传的数据中心 ID。为 null 时使用客户端默认的 DC

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的回调，调用时传入进度百分比。返回 / await 得到 false 可以取消上传

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 AES 密钥，提供后分块会被加密（用于 secret 上传或 CDN 加密）

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 AES IV，与 `key` 一起用于加密

- offset(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 开始上传的字节偏移（适用于续传或按范围上传）

- limit(<small>int</small>) <kbd onclick = "alert('默认值 : 512')">可选</kbd> :
  - 请求分块的最大大小（KB），用于计算请求 / 发送的字节数，内部会进行对齐并乘以 1024

##### <pre>返回值</pre>
一个 [Generator](https://www.php.net/manual/en/class.generator)，产出当前偏移量，键为它期望的字节数（把分块字节发送给它）。完成时返回 [inputFile](https://tl.liveproto.dev/type/InputFile) 或 [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例

##### <pre>示例</pre>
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

便捷封装，把用户提供的 callable 产生的数据喂给 upload_chunks。该 callable 接收 ( offset , limit )，必须返回下一个要上传的分块字节

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- lambda(<small>callable</small>) <kbd style="color : red">必填</kbd> :
  - 用于提供每个分块的 callable。签名：function(offset,limit) : string | null - 返回 null 表示结束

- size(<small>int</small>) <kbd onclick = "alert('默认值 : -1')">可选</kbd> :
  - 总大小，单位为字节（流式时为 -1）

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的上传数据中心 ID

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的进度回调，接收百分比

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的加密密钥，用于上传流

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的加密 IV

##### <pre>返回值</pre>
返回底层 `upload_chunks` 生成器返回的内容 - 通常是 [inputFile](https://tl.liveproto.dev/type/InputFile) 或 [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例

##### <pre>示例</pre>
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

把文件上传到 Telegram 服务器

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 文件在本地磁盘上的路径

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 上传使用的数据中心 id（为 null 时由客户端选择）

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的函数，用于接收进度更新（百分比）

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 AES 加密密钥，用于需要加密文件的情况

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的加密初始化向量 (IV)

##### <pre>返回值</pre>
[inputFile](https://tl.liveproto.dev/type/InputFile) 或 [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例

##### <pre>示例</pre>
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

为私密聊天加密并上传文件，返回 metadata 和加密信息

可用于：
- [x] 用户
- [ ] 机器人

##### <pre>参数</pre>
- path(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要加密并上传的文件在本地磁盘上的路径

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 你传入的其他参数都会被传给 [upload_file](zh/methods.md#upload_file)

##### <pre>返回值</pre>
一个数组，包含 [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile) 的实例、key 和 iv

##### <pre>示例</pre>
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

向 peer 发送文本或媒体，长文本会被拆分并作为多条消息发送。支持解析模式（HTML / Markdown）、上传的媒体或已有的媒体对象，返回单个 Updates，或在发送了多条消息时返回 Updates 数组

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 消息文本会按 4096 字节分块。如果放在媒体说明中，这个值会减少到 1024 个字符，此时函数的输出将是对象数组

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 目标 peer（用户名、ID 或 peer 对象）

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可以是消息的文本，也可以是媒体的说明文字

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的格式化解析模式 ( e.g. , "HTML" , "Markdown" , "MarkdownV2" )，在支持的情况下方法会把它转换为 entities

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要上传的本地文件路径、已有的 [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) 类型对象，或者 null 表示没有媒体

- send_as(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 以指定的 peer 身份发送这条消息

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 一个 [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) 对象，或者一个以 [create_reply_markup](zh/methods.md#create_reply_markup) 的参数为键的数组，例如 `['inline_keyboard'=>$rows]` 或 `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('默认值 : FileType::DOCUMENT')">可选</kbd> :
  - 指定如何处理字符串形式的媒体 ( document , photo , etc.)，使用 [`FileType`](zh/enums.md#FileType) 枚举

- uploaded(<small>array</small>) <kbd onclick = "alert('默认值 : array()')">可选</kbd> :
  - 可选的上传相关 metadata / 选项数组，会被传给 [get_input_media_uploaded](zh/methods.md#get_input_media_uploaded) ( e.g. , attributes )

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 转发给底层 [`sendMessage`](https://tl.liveproto.dev/method/messages.sendMessage) / [`sendMedia`](https://tl.liveproto.dev/method/messages.sendMedia) 调用的其他可变参数 ( e.g. , schedule_date )

##### <pre>返回值</pre>
[Updates](https://tl.liveproto.dev/type/Updates) 的实例，发送了多条消息时为 [Updates](https://tl.liveproto.dev/type/Updates) 实例的数组

##### <pre>示例</pre>
```php
$client->send_content(peer : '@TakNone',message : 'Hello <b>world</b> !',parse_mode : 'HTML'); // send text only

$client->send_content(peer : '@TakNone',message : 'Choose one',reply_markup : ['inline_keyboard'=>[[['text'=>'Docs','url'=>'https://docs.liveproto.dev'],['text'=>'Click me','callback_data'=>'clicked']]]]); // send an inline keyboard ( bots )

$attributes = array($client->documentAttributeVideo(duration : 60,w : 512,h : 512)); // this is optional

$client->send_content(peer : '@LiveProtoChat',message : 'This is the media caption',media : './video.mp4',uploaded : ['attributes'=>$attributes]); // send an uploaded media ( path ) as a document with extra upload options
```

---

## edit_content()

编辑聊天、频道、群组或私聊中的一条已有消息

可用于：
- [x] 用户
- [x] 机器人

> [!NOTE]
> 支持编辑文本、媒体、格式化 entities 和 reply markup

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 消息所在的目标聊天

- id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - 要编辑的消息的标识

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 新的消息文本

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于格式化的解析模式，支持的值: HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 要附加的新媒体。可以是本地文件路径，也可以是 [MessageMedia](https://tl.liveproto.dev/type/MessageMedia) 类型的对象

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 一个 [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) 对象，或者一个以 [create_reply_markup](zh/methods.md#create_reply_markup) 的参数为键的数组，例如 `['inline_keyboard'=>$rows]` 或 `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('默认值 : FileType::DOCUMENT')">可选</kbd> :
  - 上传本地媒体文件时使用的文件类型，使用 [`FileType`](zh/enums.md#FileType) 枚举

- uploaded(<small>array</small>) <kbd onclick = "alert('默认值 : array()')">可选</kbd> :
  - 传给 [get_input_media_uploaded](zh/methods.md#get_input_media_uploaded) 的附加上传参数

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 转发给底层 [`editMessage`](https://tl.liveproto.dev/method/messages.editMessage) 的其他可变参数

##### <pre>返回值</pre>
[Updates](https://tl.liveproto.dev/type/Updates) 的实例

##### <pre>示例</pre>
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

发送 draft 类型的 typing action，向用户展示消息草稿而不真正发送消息

可用于：
- [ ] 用户
- [x] 机器人

> [!NOTE]
> 使用 sendMessageTextDraftAction 和 messages.setTyping。适用于 AI 助手、输入预览和协同编辑等场景

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 草稿要显示在其中的目标聊天

- draft_id(<small>int</small>) <kbd style="color : red">必填</kbd> :
  - Telegram 用来跟踪草稿的唯一草稿标识，要更新同一份草稿请使用同一个标识

- message(<small>string</small>) <kbd style="color : red">必填</kbd> :
  - 要显示的草稿文本

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用于格式化的解析模式，支持的值：HTML, Markdown

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 转发给底层 [`setTyping`](https://tl.liveproto.dev/method/messages.setTyping) 的其他可变参数

##### <pre>返回值</pre>
一个布尔值或布尔值数组，表示 draft action 是否送达成功

##### <pre>示例</pre>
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

使用多种可选过滤条件获取消息（ID、文本查询、回复、日期、ID 范围等），返回一个迭代器，产出符合条件的消息对象

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 目标 peer（用户名、ID 或 peer 对象），如果省略，请求不会限定在某一个聊天内（全局搜索、按 ID 获取消息、已发送的媒体）

- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 用作分页偏移的 peer

- offset(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 要跳过的消息数量，用于分页

- offset_id(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 消息 ID 偏移，用于相对某条特定消息进行获取

- offset_date(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 用于分页的日期（unix 时间戳）偏移

- limit(<small>int</small>) <kbd onclick = "alert('默认值 : 100')">可选</kbd> :
  - 一次请求 / 一批中最多获取的消息数量

- min_id(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 包含的最小消息 ID（过滤掉更早的消息）

- max_id(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 包含的最大消息 ID（过滤掉更新的消息）

- min_date(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 包含的最小 unix 日期（时间戳）

- max_date(<small>int</small>) <kbd onclick = "alert('默认值 : 0')">可选</kbd> :
  - 包含的最大 unix 日期（时间戳）

- unread_mentions(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，只包含带有未读提及的消息

- unread_reactions(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，只包含带有未读回应的消息

- recent_locations(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，包含最近的位置消息（用于列出实时位置）

- posts(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，使用 `query` 或 `hashtag` 参数搜索公开频道的帖子

- search(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，调用会执行搜索（影响 query / filter 的解释方式）

- saved(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，获取 `peer` 的 saved dialog 中的消息（你的 Saved Messages）

- scheduled(<small>bool</small>) <kbd onclick = "alert('默认值 : false')">可选</kbd> :
  - 如果为 true，获取 `peer` 的定时消息

- id(<small>array&lt;int&gt;</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的消息 ID 列表，用于精确获取，提供后调用会返回这些消息（int 的 Vector）

- filter(<small>object&lt;MessagesFilter&gt;</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的过滤器对象（[`MessagesFilter`](https://tl.liveproto.dev/type/MessagesFilter)），用于限定消息类型（照片、视频、GIF 等）

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 执行文本搜索时使用的查询文本（仅在 `search` / `posts` 为 true 或特殊情况下使用）

- reply_to(<small>int</small>,<small>bool</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 如果设置为某条消息的 id，获取对该消息的回复；如果与 `id` 一起使用并为 true，获取这些 ID 所回复的消息

- shortcut_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 quick reply shortcut 标识，用于获取该 shortcut 的消息

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('默认值 : null')">可选</kbd> :
  - 可选的 hash 生成器（Closure 或索引数组），用于消息集合的缓存 / 校验

- ...args(<small>mixed</small>) <kbd onclick = "alert('默认值 : empty')">可选</kbd> :
  - 透传给底层调用的其他可变参数

##### <pre>返回值</pre>
一个迭代器，产出 [Message](https://tl.liveproto.dev/type/Message) 的实例

##### <pre>示例</pre>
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

解析并返回可用于 API 方法的 input channel 对象

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- channel(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 频道标识（用户名、ID 或频道实体）

##### <pre>返回值</pre>
[InputChannel](https://tl.liveproto.dev/type/InputChannel) 的实例

##### <pre>示例</pre>
```php
$inputChannel = $client->get_input_channel('@Telegram');
```

---

## get_input_channel_from_message()

定义一个在某个聊天的某条消息中见过的 min channel

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- message(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 消息对象，[Message](https://tl.liveproto.dev/type/Message) 的实例

##### <pre>返回值</pre>
[InputChannel](https://tl.liveproto.dev/type/InputChannel) 的实例

##### <pre>示例</pre>
```php
$inputChannel = $client->get_input_channel_from_message(message : $message);
```

---

## get_input_user()

解析并返回可用于 API 方法的 input user 对象

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- user(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 用户标识（用户名、ID 或完整的 user 对象）

##### <pre>返回值</pre>
[InputUser](https://tl.liveproto.dev/type/InputUser) 的实例

##### <pre>示例</pre>
```php
$inputPeer = $client->get_input_peer('me');

$inputUser = $client->get_input_user('@LiveProtoBot');

$client->messages->startBot(bot : $inputUser,peer : $inputPeer,start_param : 'love',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## get_input_user_from_message()

定义一个在某个聊天的某条消息中见过的 min user

可用于：
- [x] 用户
- [x] 机器人

##### <pre>参数</pre>
- message(<small>object</small>) <kbd style="color : red">必填</kbd> :
  - 消息对象，[Message](https://tl.liveproto.dev/type/Message) 的实例

##### <pre>返回值</pre>
[InputUser](https://tl.liveproto.dev/type/InputUser) 的实例

##### <pre>示例</pre>
```php
$inputUser = $client->get_input_user_from_message(message : $message);
```

---

## get_me()

返回当前已授权的用户或机器人

可用于：
- [x] 用户
- [x] 机器人

##### <pre>返回值</pre>
[User](https://tl.liveproto.dev/constructor/user) 的实例

##### <pre>示例</pre>
```php
var_dump($client->get_me());
```

---

## is_bot()

检查当前客户端是否以机器人身份授权

可用于：
- [x] 用户
- [x] 机器人

##### <pre>返回值</pre>
如果客户端是机器人返回 true，是用户则返回 false

##### <pre>示例</pre>
```php
var_dump($client->is_bot());
```

---

?> 注意：你刚才读到的只是库创建的自定义方法，并不是可以直接调用的方法！[调用原始函数](zh/invoking.md)
