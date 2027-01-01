# Обработка обновлений

> [!TIP]
> Итак, теперь посмотрим, как обрабатывать входящие обновления и как работать с фильтром событий. Этот раздел очень интересный :)

Для начала расскажу, как добавить функцию или метод класса в список получателей обновлений

---

## Как это работает :id=how-it-works

Обработчик это функция, замыкание или публичный метод класса, и три вещи определяют, будет ли он вызван для обновления

- **Событие**, например `new NewMessage()`, оно выбирает вид обновления и даёт ему [привязанные методы](ru/bound.md)
- **Фильтры-атрибуты**, которые вы помещаете внутрь события, например `new Command('start')` или `new Chats(777000)`
- **Фильтры-интерфейсы**, которые вы пишете как тип параметра, например `Incoming & IsPrivate`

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

- Все фильтры внутри одного события должны совпасть
- Если у обработчика несколько атрибутов `#[Filter]`, достаточно одного из них, используется первый совпавший
- Для типов `&` означает все сразу, а `|` означает любой из них
- Каждый обработчик выполняется в собственной корутине, поэтому медленный обработчик не останавливает остальные, ошибка внутри обработчика записывается в лог ошибок PHP, а клиент продолжает работать
- Функции с атрибутом `#[Filter]` находит и добавляет сам `$client->start()`, то же происходит с классом, если атрибут `#[Filter]` стоит на самом классе, всё остальное добавляется через `$client->addHandler`

---

## Собственные типы событий :id=custom-event-types

Их пространство имён: `Tak\Liveproto\Filters\Events\__X__`

### CallbackQuery

Этот объект представляет входящий callback query от callback-кнопки inline-клавиатуры

Входящий callback query отправляется, когда пользователь нажимает inline-кнопку с полем `callback_data`

### ChosenInlineResult

Представляет результат inline query, который пользователь выбрал и отправил собеседнику

Этот объект отправляется, когда пользователь *выбирает* один из результатов inline query вашего бота и отправляет его в чат

### InlineQuery

Этот объект представляет входящий inline query. Когда пользователь отправляет пустой запрос, ваш бот может вернуть какие-нибудь результаты по умолчанию или популярные результаты

Представляет входящий inline query, отправляется, когда пользователь набирает `@LiveProtoBot ...` в любом чате

### NewMessage

Этот объект представляет сообщение

Обновление, представляющее новое полученное сообщение любого вида

### NewScheduledMessage

Этот объект представляет сообщение

Срабатывает, когда отложенное сообщение (заданное через `sendMessage` с `schedule_date`) действительно публикуется

### MessageEdited

Этот объект представляет сообщение

Отправляется, когда сообщение отредактировано (текст или подпись к медиа)

### NewJoinRequest

Представляет заявку на вступление, отправленную в чат

Возникает, когда пользователь подаёт заявку на вступление в **канал** или **группу**, где включено «одобрение новых участников»

### NewStory

Представляет новую историю от peer

Вы получите это событие, когда кто-то публикует историю в профиле своего канала / аккаунта / группы

### Precheckout

Этот объект содержит информацию о входящем pre-checkout query

---

## Подписка на обновления :id=subscribe-for-updates

Здесь есть несколько способов, с которыми я вас познакомлю

?> Примечание: рекомендую сначала изучить [привязанные методы](ru/bound.md), чтобы понять, что можно делать с обновлениями !

---

### Функция :id=function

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

### Замыкание :id=closure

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

### Методы класса :id=class-methods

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

?> Примечание: обработчиками становятся только публичные методы с атрибутом `#[Filter]`, а если поставить атрибут `#[Filter]` на сам класс, `addHandler` не нужен, потому что `start` создаёт объект и добавляет его

---

!> Обратите внимание, что у обработчиков без типа события <mark>нет привязанных методов</mark>, они полностью raw !

?> Примечание: обработчик одного или нескольких raw-обновлений пишется с фильтром `Update`, например `#[Filter(new Update('updateUserStatus','updateUserTyping'))]`, имена это [конструкторы](https://tl.liveproto.dev/type/Update) типа `Update`

---

#### Получение всех raw-обновлений :id=get-all-raw-updates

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

## Интерфейсы фильтров обновлений :id=update-filter-interfaces

Их пространство имён: `Tak\Liveproto\Filters\Interfaces\__X__`

| Интерфейс фильтра | Чему соответствует |
| :---: | :---: |
| **Outgoing** | Сообщения, отправленные вами (`message.out === true`) |
| **Incoming** | Сообщения, полученные вами (`message.out === false`) |
| **IsMedia** | Любое сообщение, содержащее **любое** медиа (фото, видео, документ и т. д.) |
| **IsNotMedia** | Сообщения **без** медиа |
| **IsReply** | Сообщения, которые являются **ответами** (задан `message.reply_to`) |
| **IsNotReply** | Сообщения, которые **не** являются ответами |
| **IsViaBot** | Сообщения, отправленные **через другого бота** (задан `message.via_bot_id`) |
| **IsNotViaBot** | Сообщения, отправленные **не** через бота |
| **IsEdited** | Сообщения, которые были **отредактированы** (задан `message.edit_date`) |
| **IsNotEdited** | Сообщения, которые **не** редактировались |
| **IsHideEdited** | Сообщения со **скрытой** правкой (`message.edit_hide === true`) |
| **IsNotHideEdited** | Сообщения, у которых правки **видны** |
| **IsQuickReply** | Сообщения, использующие **быстрый ответ (quick‑reply)** (`message.quick_reply_shortcut_id`) |
| **IsNotQuickReply** | Сообщения, отправленные **не** через quick‑reply |
| **IsMentioned** | Сообщения, в которых ваш бот/пользователь был **упомянут** (`message.mentioned === true`) |
| **IsNotMentioned** | Сообщения, **не** упоминающие вашего бота/пользователя |
| **IsSilent** | Беззвучные сообщения (`message.silent === true`, без уведомления) |
| **IsNotSilent** | Сообщения, которые **вызывают** уведомления |
| **IsPost** | **Посты** канала (`message.post === true`) |
| **IsNotPost** | Сообщения, которые **не** являются постами канала |
| **IsSuggest** | **Предложенные посты** канала (`message.suggested_post`) |
| **IsNotSuggest** | Сообщения, которые **не** являются предложенными постами канала |
| **IsPinned** | Сообщения, **закреплённые** в чате (`message.pinned === true`) |
| **IsNotPinned** | Сообщения, которые **не** закреплены |
| **IsForwarded** | Сообщения, которые были **пересланы** (задан `message.fwd_from`) |
| **IsNotForwarded** | **Не** пересланные сообщения |
| **IsBusiness** | «Business»-сообщения (содержащие `connection_id`) |
| **IsNotBusiness** | Сообщения **без** `connection_id` |
| **IsPrivate** | Обновления из **личных** чатов (1: 1) |
| **IsNotPrivate** | Обновления **не** из личных чатов (группы, каналы) |
| **IsGroup** | Обновления в **обычной группе** |
| **IsNotGroup** | Обновления **не** в обычных группах |
| **IsSuperGroup** | Обновления в **супергруппе** |
| **IsNotSuperGroup** | Обновления **не** в супергруппах |
| **IsChannel** | Обновления в **канале** (broadcast) |
| **IsNotChannel** | Обновления **не** в каналах |
| **IsBot** | Обновления в личном чате с **ботом** |
| **IsNotBot** | Обновления **не** в личном чате с ботом |
| **IsSelf** | Обновления в вашем собственном чате (**Saved Messages**) |
| **IsNotSelf** | Обновления **не** в вашем собственном чате |
| **HasEntity** | Сообщения, содержащие **текстовые entities** (`message.entities`) |
| **HasNotEntity** | Сообщения **без** текстовых entities |
| **HasReaction** | Сообщения с **реакциями** (`message.reactions`) |
| **HasNotReaction** | Сообщения **без** реакций |
| **HasReplyMarkup** | Сообщения с **inline reply markup** (`message.reply_markup`) |
| **HasNotReplyMarkup** | Сообщения **без** inline-клавиатур |
| **HasPhoto** | Сообщения, содержащие **фото** |
| **HasNotPhoto** | Сообщения **без** фото |
| **HasGeo** | Сообщения, содержащие **геопозицию** (`MessageMediaGeo`) |
| **HasNotGeo** | Сообщения **без** медиа с геопозицией |
| **HasGeoLive** | Сообщения, содержащие **трансляцию геопозиции** (`MessageMediaGeoLive`) |
| **HasNotGeoLive** | Сообщения **без** трансляции геопозиции |
| **HasContact** | Сообщения, содержащие **карточку контакта** |
| **HasNotContact** | Сообщения **без** карточек контактов |
| **HasDocument** | Сообщения, содержащие **документ** (любой файл) |
| **HasNotDocument** | Сообщения **без** документов |
| **HasWebPage** | Сообщения, содержащие **предпросмотр веб-страницы** |
| **HasNotWebPage** | Сообщения **без** предпросмотра веб-страниц |
| **HasVenue** | Сообщения, содержащие **место** (`MessageMediaVenue`) |
| **HasNotVenue** | Сообщения **без** мест |
| **HasGame** | Сообщения, содержащие **игру** |
| **HasNotGame** | Сообщения **без** игр |
| **HasInvoice** | Сообщения, содержащие **счёт** (оплата) |
| **HasNotInvoice** | Сообщения **без** счетов |
| **HasPoll** | Сообщения, содержащие **опрос** |
| **HasNotPoll** | Сообщения **без** опросов |
| **HasDice** | Сообщения, содержащие бросок **кубика** |
| **HasNotDice** | Сообщения **без** бросков кубика |
| **HasStory** | Сообщения, содержащие обновление **истории** |
| **HasNotStory** | Сообщения **без** обновлений историй |
| **Message** | Любое обновление **обычного сообщения** |
| **NotMessage** | Любое обновление, **кроме** обычного сообщения |
| **Callback** | Любой **callback query** (`UpdateBotCallbackQuery`) |
| **NotCallback** | Обновления, **исключая** callback query |
| **Inline** | Любой **inline query** (`UpdateBotInlineQuery`) |
| **NotInline** | Обновления, **исключая** inline query |

?> Примечание: фильтры чатов (`IsPrivate`, `IsGroup`, `IsSuperGroup`, `IsChannel`, `IsBot`, `IsSelf`) смотрят на чат обновления, а не на отправителя, чат с ботом и Saved Messages тоже являются личными чатами

- Тип чата доступен и в виде текста (`private`, `group`, `supergroup`, `channel`), в `$update->message->type` для сообщений и в `$update->type` для callback query и inline query

---

### Использование интерфейсов :id=usage-of-interfaces

!> Некоторые из этих примеров нереалистичны и, возможно, вообще никогда не встречаются, они нужны исключительно для практики и обучения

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

## Атрибуты фильтров обновлений :id=update-filter-attributes

Их пространство имён: `Tak\Liveproto\Filters\Filter\__X__`

| **Класс фильтра** | **Назначение** | **Параметры конструктора** | **Поведение / возвращаемое значение** |
| :---: | :---: | :---: | :---: |
| **Update** | Сопоставляет по конкретному TL-типу входящего обновления. Используйте его, когда хотите обрабатывать только, скажем, `UpdateNewMessage`, `UpdateBotCallbackQuery` и т. д. | `string ...$updates` одно или несколько коротких имён классов (e.g. `"UpdateNewMessage"`, `"UpdateBotCallbackQuery"`) | Возвращает объект `$update`, если имя его класса (без учёта регистра) совпадает с одним из переданных имён, иначе возвращает `false` |
| **Command** | Отбирает сообщения с командами бота (e.g. `/start`, `/help`) и захватывает их аргументы | `object \| array \| string ...$commands` одно только имя команды (без слеша) использует префикс `/`, либо имя команды как ключ и её префикс как значение (это может быть массив или одиночное значение, строка или enum [`CommandType`](ru/enums.md#CommandType)) | Внутри строит регулярные выражения вида `^(?<prefix>\/)(?<command>NAME)(?<space>\s*)(?<parameter>.*)`, затем передаёт работу фильтру **Regex**. При успехе возвращает массив захваченных совпадений, `false`, если ни одна команда не совпала |
| **Chats** | Ограничивает обработку обновлениями от конкретных ID чатов или пользователей. Полезно для белых / чёрных списков чатов. | `int ...$ids` один или несколько peer ID Telegram («голые» ID пользователя / чата / канала, без `-` или `-100`) | Сверяет со списком чат **и** отправителя обновления (`$update->message->peer_id` и `$update->message->from_id`, либо отправителя callback и т. д.), возвращает `true` при совпадении, иначе `false` |
| **Regex** | Применяет произвольные регулярные выражения PHP к текстовому содержимому разных типов обновлений (текст сообщения, inline query, данные callback, черновик, подпись истории) | `string ...$patterns` один или несколько PCRE-шаблонов (e.g. `'/foo/i'`) | Сохраняет все шаблоны в `$update->regex->patterns`, применяет их к нужному свойству и, если хоть один совпал, возвращает объединённый массив захватов, иначе возвращает `false` |

> Результат фильтров `Command` и `Regex` сохраняется в обновлении

```php
#[Filter(new NewMessage(new Command('ban')))]
function ban(Incoming $update) : void {
	/* For the message "/ban 123456 spam" */
	var_dump($update->regex->matched['command']); // ban
	var_dump($update->regex->matched['parameter']); // 123456 spam
}
```

?> Примечание: команда сопоставляется с началом текста и чувствительна к регистру, она совпадает и с более длинным словом, которое с неё начинается (`/starting` для `start`), используйте фильтр `Regex`, когда нужно точное правило

---

### Использование атрибутов :id=usage-of-attributes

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

## Middleware :id=middlewares

Middleware позволяет перехватывать, проверять и фильтровать входящие обновления до того, как они дойдут до конечного обработчика. Это отлично подходит для сквозной логики вроде аутентификации, ограничения частоты запросов и проверки ролей

В LiveProto есть два способа реализовать middleware: **Stacked Attributes** (декларативный) и **Inline Fluent Builder** (функциональный)

- Middleware получает те же аргументы, которые получит обработчик
- Он должен вернуть их в виде `array`, изменёнными или нет, и они передаются следующему middleware, а в конце обработчику
- Если он возвращает что-то другое или выбрасывает исключение, обработчик для этого обновления не вызывается

---

### Написание middleware :id=writing-a-middleware

Класс middleware наследует `Tak\Liveproto\Filters\Middleware`, является атрибутом и имеет метод `process`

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

?> Примечание: middleware на классе применяется ко всем его обработчикам, раньше middleware самого метода

---

### Stacked Attributes (декларативный стиль) :id=stacked-attributes-declarative-style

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

### Inline Fluent Builder (функциональный стиль) :id=inline-fluent-builder-functional-style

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

## Получение одного обновления :id=fetch-one-update

Предположим, вы хотите дождаться обновления, а затем продолжить работу, вот один из способов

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

- Обновление, которое вы здесь получаете, является raw и не имеет привязанных методов
- Когда время истекает, `await()` выбрасывает исключение, а `$async->cancel()` прекращает ожидание
- Это удобно внутри обработчика, например, чтобы дождаться следующего сообщения того же пользователя, параметры описаны в [Client](ru/client.md)

---

> [!TIP]
> Понимаю, что обрабатывать обновления с помощью готовых средств библиотеки может быть немного сложно и запутанно, если у вас есть вопросы, можете задать их в [группе](https://t.me/LiveProtoChat)
