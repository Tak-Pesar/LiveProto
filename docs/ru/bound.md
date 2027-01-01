# Привязанные методы

?> Примечание: здесь речь пойдёт о методах, связанных с [обработчиками обновлений](ru/handlers.md), если вы используете собственные атрибуты обработчиков библиотеки, они предоставляют встроенные методы, которые упрощают работу. При этом пользоваться ими совершенно необязательно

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

- Привязанный метод вызывается на самом обновлении и уже знает чат и сообщение, поэтому вы передаёте только то, что осталось
- Кроме них, на обновлении можно вызвать и любой [метод библиотеки](ru/methods.md), например `$update->get_me()`, а `$update->getClient()` возвращает клиент
- `$update->class` это имя raw-обновления, например `updateNewChannelMessage`
- Тип чата в виде текста (`private`, `group`, `supergroup`, `channel`) находится в `$update->message->type` для сообщений и в `$update->type` для callback query и inline query
- `$update->message->format()` возвращает entities сообщения, и у каждой из них в `text` лежит часть текста, которую она покрывает

---

### getPeer

> Используется для получения input peer

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | `null` | Если значение остаётся `null`, возвращается peer, которому принадлежит обновление. Если передать любое другое значение, оно будет передано в [`get_input_peer`](ru/methods.md#get_input_peer) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](ru/handlers.md#ChosenInlineResult)

- [`InlineQuery`](ru/handlers.md#InlineQuery)

- [`NewStory`](ru/handlers.md#NewStory)

- [`NewJoinRequest`](ru/handlers.md#NewJoinRequest)

- [`Precheckout`](ru/handlers.md#Precheckout)

</details>

---

### getPeerId

> Используется для получения ID peer

> [!NOTE]
> У этого метода нет параметров

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](ru/handlers.md#ChosenInlineResult)

- [`InlineQuery`](ru/handlers.md#InlineQuery)

- [`NewStory`](ru/handlers.md#NewStory)

- [`NewJoinRequest`](ru/handlers.md#NewJoinRequest)

- [`Precheckout`](ru/handlers.md#Precheckout)

</details>

---

### respond

> Используется для отправки сообщений тому же peer

> [!TIP]
> Параметр `peer` для метода `send_content` уже заполнен

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [send_content](ru/methods.md#send_content) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](ru/handlers.md#ChosenInlineResult)

- [`InlineQuery`](ru/handlers.md#InlineQuery)

- [`NewStory`](ru/handlers.md#NewStory)

- [`NewJoinRequest`](ru/handlers.md#NewJoinRequest)

- [`Precheckout`](ru/handlers.md#Precheckout)

</details>

---

### reply

> Используется для ответа на сообщение от того же peer

> [!TIP]
> Параметр `peer` для метода `send_content` уже заполнен

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [send_content](ru/methods.md#send_content) |
| `input_reply_to` | `array` | пустой `array()` | Значения этой переменной передаются в [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo), **за исключением** значений `reply_to_msg_id` и `peer` и `story_id` |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### forward

> Используется для пересылки сообщения из текущего peer

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | <kbd style="color : red">обязательный</kbd> | Указывает, какому peer переслать сообщение |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [forwardMessages](https://tl.liveproto.dev/method/messages.forwardMessages), для историй они передаются в [sendMedia](https://tl.liveproto.dev/method/messages.sendMedia) |
| `input_reply_to` | `array` | пустой `array()` | Значения этой переменной передаются в [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo), **включая** значения `reply_to_msg_id` или `peer` и `story_id` |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### edit

> Используется для редактирования сообщения в текущем peer

> [!TIP]
> Параметры `peer` и `id` для метода `edit_content` уже заполнены
> Параметр `id` для метода `edit_inline` уже заполнен

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [edit_content](ru/methods.md#edit_content) или [edit_inline](ru/methods.md#edit_inline) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](ru/handlers.md#ChosenInlineResult)

</details>

---

### pin

> Используется для закрепления текущего сообщения

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

</details>

---

### unpin

> Используется для открепления текущего сообщения

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `all` | `bool` | `false` | Если true, будут откреплены все сообщения в текущем чате |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage), если параметр `all` равен `true`, они передаются в [unpinAllMessages](https://tl.liveproto.dev/method/messages.unpinAllMessages) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

</details>

---

### delete

> Используется для удаления текущего сообщения

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `revoke` | `true` | `null` | Если true, сообщения будут удалены у всех участников чата |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

</details>

---

### reaction

> Используется для реакции на текущее сообщение

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `reaction` | `mixed` | <kbd style="color : red">обязательный</kbd> | Если это null, реакция будет удалена, если это строка, в качестве реакции будет выбран этот эмодзи, если это целое число, будет выбран соответствующий кастомный эмодзи, а если это массив, список реакций будет отправлен одновременно (история принимает только одну реакцию, поэтому массив там не допускается) |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [sendReaction](https://tl.liveproto.dev/method/messages.sendReaction) или в [sendReaction](https://tl.liveproto.dev/method/stories.sendReaction) для историй |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### paidReaction

> Используется для отправки одной или нескольких платных реакций Telegram Star

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `count` | `int` | `1` | Количество реакций, которое вы хотите поставить сообщению |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [sendPaidReaction](https://tl.liveproto.dev/method/messages.sendPaidReaction) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

</details>

---

### answerCallback

> Используется, чтобы задать callback-ответ на нажатие кнопки пользователем (только для ботов)

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `cache` | `int` | <kbd style="color : red">обязательный</kbd> | Время действия кеша |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [setBotCallbackAnswer](https://tl.liveproto.dev/method/messages.setBotCallbackAnswer) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`CallbackQuery`](ru/handlers.md#CallbackQuery)

</details>

---

### answerInline

> Используется для ответа на inline query (только для ботов)

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `results` | `array` | <kbd style="color : red">обязательный</kbd> | Vector [результатов](https://tl.liveproto.dev/type/InputBotInlineResult) для inline query |
| `cache` | `int` | <kbd style="color : red">обязательный</kbd> | Максимальное время в секундах, на которое результат inline query может быть закеширован на сервере |
| `switch_text` | `string` | `null` | Текст кнопки, которая переводит пользователя в личный чат с ботом и отправляет боту start-сообщение с параметром `start_parameter`, либо текст кнопки `webapp` |
| `switch_url` | `string` | `null` | URL для `webapp` |
| `start_param` | `string` | `null` | Параметр для `/start parameter` |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [setInlineBotResults](https://tl.liveproto.dev/method/messages.setInlineBotResults) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`InlineQuery`](ru/handlers.md#InlineQuery)

</details>

---

### getLink

> Используется для получения ссылки на историю текущего peer

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [exportStoryLink](https://tl.liveproto.dev/method/stories.exportStoryLink) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### getStories

> Используется для получения всех историй текущего peer

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [getPeerStories](https://tl.liveproto.dev/method/stories.getPeerStories) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### hideRequest

> Используется для скрытия заявок пользователей на вступление

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `approved` | `true` | `null` | Если true, заявка принимается, иначе отклоняется |
| `all` | `bool` | `false` | Если true, скрываются все заявки |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [hideAllChatJoinRequests](https://tl.liveproto.dev/method/messages.hideAllChatJoinRequests), при условии что `all` равен `true` |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`NewJoinRequest`](ru/handlers.md#NewJoinRequest)

</details>

---

### getReply

> Используется для получения сообщения / истории, на которые был дан ответ, если сообщение ни на что не отвечает, возвращается `false`

> [!NOTE]
> У этого метода нет параметров

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### screenshot

> Уведомляет собеседника в личном чате о том, что был сделан скриншот чата

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `reply_to` | `array` | пустой `array()` | Значения этой переменной передаются в [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo), за исключением значений `reply_to_msg_id` |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### block

> Используется для блокировки пользователя

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [block](https://tl.liveproto.dev/method/contacts.block) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### unblock

> Используется для разблокировки пользователя

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [unblock](https://tl.liveproto.dev/method/contacts.unblock) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### download

> Используется для скачивания медиа

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `destination` | `string` | <kbd style="color : red">обязательный</kbd> | Целевой вывод для передачи. Его смысл зависит от выбранного `TransferKind` |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [download_media](ru/methods.md#download_media) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

- [`NewStory`](ru/handlers.md#NewStory)

</details>

---

### click

> Используется для нажатия на кнопку сообщения

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [click_button](ru/methods.md#click_button) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### format

> Форматирует обычную строку с помощью заданного набора entities сообщения

> [!NOTE]
> У этого метода нет параметров

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### resolveSuggestion

> Используется для одобрения / отклонения предложенных постов

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [toggleSuggestedPostApproval](https://tl.liveproto.dev/method/messages.toggleSuggestedPostApproval) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- Сообщения
  - [`NewMessage`](ru/handlers.md#NewMessage)
  - [`MessageEdited`](ru/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](ru/handlers.md#NewScheduledMessage)

</details>

---

### approve

> Используйте этот метод, чтобы отвечать на такие pre-checkout query

| Параметр | Тип | По умолчанию | Описание |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">необязательный</kbd> | Любые дополнительные параметры, которые вы укажете, будут переданы в [setBotPrecheckoutResults](https://tl.liveproto.dev/method/messages.setBotPrecheckoutResults) |

<details>
<summary style="color : slateblue">К каким обработчикам относится ?!</summary>

- [`Precheckout`](ru/handlers.md#Precheckout)

</details>
