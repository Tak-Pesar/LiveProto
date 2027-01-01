# 处理更新

> [!TIP]
> 好，现在来看看如何处理收到的更新，以及如何使用事件过滤器。这一部分非常有意思 :)

首先，让我告诉你如何把一个函数或者类中的方法加入到更新接收者列表中

---

## 工作原理 :id=how-it-works

处理器可以是一个函数、一个闭包或者类的一个 public 方法，有三样东西决定它是否会因某个更新而被调用

- **事件**，例如 `new NewMessage()`，它选择更新的种类，并为更新提供[绑定方法](zh/bound.md)
- 你放在事件内部的 **attribute 过滤器**，例如 `new Command('start')` 或 `new Chats(777000)`
- 你写成参数类型的**接口过滤器**，例如 `Incoming & IsPrivate`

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

- 同一个事件内的所有过滤器都必须匹配
- 当一个处理器有多个 `#[Filter]` attribute 时，只要其中一个匹配即可，会使用第一个匹配的
- 对于类型，`&` 表示全部满足，`|` 表示满足其一
- 每个处理器都在自己的协程中运行，所以一个缓慢的处理器不会阻塞其他处理器，处理器内部的错误会写入 PHP 的错误日志，客户端继续运行
- 带有 `#[Filter]` attribute 的函数会由 `$client->start()` 自动找到并添加，当类本身带有 `#[Filter]` attribute 时类也是如此，其余的都通过 `$client->addHandler` 添加

---

## 自定义事件类型 :id=custom-event-types

它们的命名空间是 `Tak\Liveproto\Filters\Events\__X__`

### CallbackQuery

这个对象表示来自 inline 键盘中 callback 按钮的一条传入 callback query

当用户按下带有 `callback_data` 字段的 inline 按钮时，就会发送一条传入的 callback query

### ChosenInlineResult

表示 inline query 的某个结果被用户选中并发送给了聊天对象

当用户*选中*你的机器人的某个 inline query 结果并把它发送到聊天中时，会发送这个对象

### InlineQuery

这个对象表示一条传入的 inline query。当用户发送空查询时，你的机器人可以返回一些默认或热门的结果

表示一条传入的 inline query，当用户在任意聊天中输入 `@LiveProtoBot ...` 时发送

### NewMessage

这个对象表示一条消息

表示新收到的任意类型消息的更新

### NewScheduledMessage

这个对象表示一条消息

当一条定时消息（通过带 `schedule_date` 的 `sendMessage` 设置）真正被发出时触发

### MessageEdited

这个对象表示一条消息

当消息被编辑（文本或媒体说明）时发送

### NewJoinRequest

表示发送到某个聊天的加入请求

当用户请求加入开启了“批准新成员”的**频道**或**群组**时发生

### NewStory

表示来自 peer 的一条新动态

当有人在其频道 / 账号 / 群组的资料页发布动态时，你会收到这个事件

### Precheckout

这个对象包含一条传入的 pre-checkout query 的信息

---

## 订阅更新 :id=subscribe-for-updates

这里有几种方式，下面逐一介绍

?> 注意：建议你先阅读[绑定方法](zh/bound.md)，了解可以对更新做些什么！

---

### 函数 :id=function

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

### 闭包 :id=closure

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

### 类方法 :id=class-methods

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

?> 注意：只有带 `#[Filter]` attribute 的 public 方法才会成为处理器，如果你在类本身上加了 `#[Filter]` attribute，就不需要 `addHandler` 了，因为 `start` 会创建对象并添加它

---

!> 请注意，没有事件类型的处理器<mark>没有绑定方法</mark>，是完全原始的！

?> 注意：针对一个或多个原始更新的处理器使用 `Update` 过滤器来编写，例如 `#[Filter(new Update('updateUserStatus','updateUserTyping'))]`，这些名称是 `Update` 类型的[构造器](https://tl.liveproto.dev/type/Update)

---

#### 获取所有原始更新 :id=get-all-raw-updates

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

## 更新过滤器接口 :id=update-filter-interfaces

它们的命名空间是 `Tak\Liveproto\Filters\Interfaces\__X__`

| 过滤器接口 | 匹配内容 |
| :---: | :---: |
| **Outgoing** | 你发送的消息（`message.out === true`） |
| **Incoming** | 你收到的消息（`message.out === false`） |
| **IsMedia** | 包含**任意**媒体（照片、视频、文档等）的消息 |
| **IsNotMedia** | **不含**任何媒体的消息 |
| **IsReply** | 属于**回复**的消息（设置了 `message.reply_to`） |
| **IsNotReply** | **不是**回复的消息 |
| **IsViaBot** | **通过其他机器人**发送的消息（设置了 `message.via_bot_id`） |
| **IsNotViaBot** | **不是**通过机器人发送的消息 |
| **IsEdited** | 已被**编辑**的消息（设置了 `message.edit_date`） |
| **IsNotEdited** | **未**被编辑的消息 |
| **IsHideEdited** | 编辑记录被**隐藏**的消息（`message.edit_hide === true`） |
| **IsNotHideEdited** | 编辑记录**可见**的消息 |
| **IsQuickReply** | 使用了**快捷回复（quick‑reply）**的消息（`message.quick_reply_shortcut_id`） |
| **IsNotQuickReply** | **不是**通过 quick‑reply 发送的消息 |
| **IsMentioned** | **提到**了你的机器人/用户的消息（`message.mentioned === true`） |
| **IsNotMentioned** | **没有**提到你的机器人/用户的消息 |
| **IsSilent** | 静音消息（`message.silent === true`，没有通知） |
| **IsNotSilent** | **会**触发通知的消息 |
| **IsPost** | 频道**帖子**（`message.post === true`） |
| **IsNotPost** | **不是**频道帖子的消息 |
| **IsSuggest** | 频道的**建议帖子**（`message.suggested_post`） |
| **IsNotSuggest** | **不是**频道建议帖子的消息 |
| **IsPinned** | 在聊天中被**置顶**的消息（`message.pinned === true`） |
| **IsNotPinned** | **未**被置顶的消息 |
| **IsForwarded** | 被**转发**的消息（设置了 `message.fwd_from`） |
| **IsNotForwarded** | **不是**转发的消息 |
| **IsBusiness** | “Business” 消息（包含 `connection_id`） |
| **IsNotBusiness** | **不含** `connection_id` 的消息 |
| **IsPrivate** | 来自**私聊**的更新（1 : 1） |
| **IsNotPrivate** | **不在**私聊中的更新（群组、频道） |
| **IsGroup** | **普通群组**中的更新 |
| **IsNotGroup** | **不在**普通群组中的更新 |
| **IsSuperGroup** | **超级群组**中的更新 |
| **IsNotSuperGroup** | **不在**超级群组中的更新 |
| **IsChannel** | **频道**（broadcast）中的更新 |
| **IsNotChannel** | **不在**频道中的更新 |
| **IsBot** | 与**机器人**的私聊中的更新 |
| **IsNotBot** | **不在**与机器人的私聊中的更新 |
| **IsSelf** | 你自己的聊天（**Saved Messages**）中的更新 |
| **IsNotSelf** | **不在**你自己的聊天中的更新 |
| **HasEntity** | 包含**文本实体**的消息（`message.entities`） |
| **HasNotEntity** | **不含**文本实体的消息 |
| **HasReaction** | 带有**回应（reaction）**的消息（`message.reactions`） |
| **HasNotReaction** | **没有**回应的消息 |
| **HasReplyMarkup** | 带有 **inline reply markup** 的消息（`message.reply_markup`） |
| **HasNotReplyMarkup** | **没有** inline 键盘的消息 |
| **HasPhoto** | 包含**照片**的消息 |
| **HasNotPhoto** | **不含**照片的消息 |
| **HasGeo** | 包含**原始地理位置**的消息（`MessageMediaGeo`） |
| **HasNotGeo** | **不含**原始地理位置媒体的消息 |
| **HasGeoLive** | 包含**实时位置**的消息（`MessageMediaGeoLive`） |
| **HasNotGeoLive** | **不含**实时位置的消息 |
| **HasContact** | 包含**联系人名片**的消息 |
| **HasNotContact** | **不含**联系人名片的消息 |
| **HasDocument** | 包含**文档**（任意文件）的消息 |
| **HasNotDocument** | **不含**文档的消息 |
| **HasWebPage** | 包含**网页预览**的消息 |
| **HasNotWebPage** | **不含**网页预览的消息 |
| **HasVenue** | 包含**地点**的消息（`MessageMediaVenue`） |
| **HasNotVenue** | **不含**地点的消息 |
| **HasGame** | 包含**游戏**的消息 |
| **HasNotGame** | **不含**游戏的消息 |
| **HasInvoice** | 包含**账单**（支付）的消息 |
| **HasNotInvoice** | **不含**账单的消息 |
| **HasPoll** | 包含**投票**的消息 |
| **HasNotPoll** | **不含**投票的消息 |
| **HasDice** | 包含**骰子**的消息 |
| **HasNotDice** | **不含**骰子的消息 |
| **HasStory** | 包含**动态**更新的消息 |
| **HasNotStory** | **不含**动态更新的消息 |
| **Message** | 任意**普通消息**更新 |
| **NotMessage** | 普通消息**以外**的任意更新 |
| **Callback** | 任意 **callback query**（`UpdateBotCallbackQuery`） |
| **NotCallback** | **不包括** callback query 的更新 |
| **Inline** | 任意 **inline query**（`UpdateBotInlineQuery`） |
| **NotInline** | **不包括** inline query 的更新 |

?> 注意：聊天过滤器（`IsPrivate` , `IsGroup` , `IsSuperGroup` , `IsChannel` , `IsBot` , `IsSelf`）看的是更新所在的聊天而不是发送者，与机器人的聊天和 Saved Messages 也属于私聊

- 聊天类型也可以以文本形式获取（`private` , `group` , `supergroup` , `channel`），对于消息在 `$update->message->type` 中，对于 callback query 和 inline query 在 `$update->type` 中

---

### 接口的用法 :id=usage-of-interfaces

!> 其中一些示例并不现实，可能根本不会发生，它们纯粹是为了练习和学习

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

## 更新过滤器 Attribute :id=update-filter-attributes

它们的命名空间是 `Tak\Liveproto\Filters\Filter\__X__`

| **过滤器类** | **用途** | **构造函数参数** | **行为 / 返回值** |
| :---: | :---: | :---: | :---: |
| **Update** | 按传入更新的具体 TL 类型进行匹配。当你只想处理例如 `UpdateNewMessage`, `UpdateBotCallbackQuery` 等更新时使用 | `string ...$updates` 一个或多个类的短名称 (e.g. `"UpdateNewMessage"`, `"UpdateBotCallbackQuery"`) | 如果更新的类名（不区分大小写）是所给名称之一，返回 `$update` 对象，否则返回 `false` |
| **Command** | 过滤出机器人命令消息 (e.g. `/start`, `/help`) 并捕获它们的参数 | `object \| array \| string ...$commands` 只写命令名（不带斜杠）时使用 `/` 前缀，或者以命令名为键、以其前缀为值（可以是数组，也可以是单个值，可以是字符串或 [`CommandType`](zh/enums.md#CommandType) 枚举） | 内部会构建类似 `^(?<prefix>\/)(?<command>NAME)(?<space>\s*)(?<parameter>.*)` 的正则，然后交给 **Regex** 处理。成功时返回捕获到的匹配数组，没有命令匹配时返回 `false` |
| **Chats** | 把处理范围限制在特定聊天或用户 ID 的更新上。适合对聊天做白名单 / 黑名单。 | `int ...$ids` 一个或多个 Telegram peer ID（纯粹的用户 / 聊天 / 频道 ID，不带 `-` 或 `-100`） | 用列表检查更新的聊天**和**发送者（`$update->message->peer_id` 和 `$update->message->from_id`，或 callback 的发送者等），有匹配时返回 `true`，否则返回 `false` |
| **Regex** | 把任意 PHP 正则表达式应用到各种更新类型的文本内容上（消息文本、inline query、callback 数据、草稿、动态说明） | `string ...$patterns` 一个或多个 PCRE 表达式 (e.g. `'/foo/i'`) | 把所有表达式保存在 `$update->regex->patterns` 中，对相应的属性执行匹配，只要有一个匹配就返回合并后的捕获数组，否则返回 `false` |

> `Command` 和 `Regex` 过滤器的结果会保存在更新对象中

```php
#[Filter(new NewMessage(new Command('ban')))]
function ban(Incoming $update) : void {
	/* For the message "/ban 123456 spam" */
	var_dump($update->regex->matched['command']); // ban
	var_dump($update->regex->matched['parameter']); // 123456 spam
}
```

?> 注意：命令从文本开头开始匹配并且区分大小写，以它开头的更长的单词也会匹配（`start` 会匹配 `/starting`），需要精确规则时请使用 `Regex` 过滤器

---

### Attribute 的用法 :id=usage-of-attributes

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

## 中间件 :id=middlewares

中间件让你可以在传入的更新到达最终处理器之前对其进行拦截、检查和过滤。它非常适合身份验证、速率限制、角色检查这类横切逻辑

在 LiveProto 中有两种实现中间件的方式：**Stacked Attributes**（声明式）和 **Inline Fluent Builder**（函数式）

- 中间件接收的参数与处理器将要接收的参数相同
- 它必须把这些参数以 `array` 的形式返回，无论是否修改过，它们会被传给下一个中间件，最后传给处理器
- 如果它返回其他任何内容或抛出异常，处理器就不会为该更新被调用

---

### 编写中间件 :id=writing-a-middleware

中间件类继承 `Tak\Liveproto\Filters\Middleware`，它是一个 attribute，并且有一个 `process` 方法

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

?> 注意：类上的中间件会应用到它的所有处理器，并且先于方法自身的中间件执行

---

### Stacked Attributes（声明式风格） :id=stacked-attributes-declarative-style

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

### Inline Fluent Builder（函数式风格） :id=inline-fluent-builder-functional-style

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

## 获取单个更新 :id=fetch-one-update

假设你想等待一个更新，然后再继续你的工作，下面就是一种方式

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

- 这里得到的更新是原始的，没有绑定方法
- 超时后 `await()` 会抛出异常，`$async->cancel()` 则停止等待
- 它在处理器内部很有用，例如等待同一用户的下一条消息，参数说明请参阅 [Client](zh/client.md)

---

> [!TIP]
> 我知道使用库中预置的东西来处理更新对你来说可能有些困难和费解，如果你有任何问题，可以在[群组](https://t.me/LiveProtoChat)里提问
