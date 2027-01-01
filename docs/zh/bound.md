# 绑定方法

?> 注意：这里我们要介绍与[更新处理器](zh/handlers.md)相关的方法，如果你使用库提供的自定义处理器 attribute，它们会带有内置方法，让你的工作更轻松。不过，是否使用它们完全由你决定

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

- 绑定方法直接在更新对象上调用，它已经知道对应的聊天和消息，所以你只需要传入剩下的参数
- 除此之外，所有[库方法](zh/methods.md)也都可以在更新对象上调用，例如 `$update->get_me()`，而 `$update->getClient()` 会返回客户端
- `$update->class` 是原始更新的名称，例如 `updateNewChannelMessage`
- 文本形式的聊天类型（`private` , `group` , `supergroup` , `channel`）对于消息保存在 `$update->message->type` 中，对于 callback query 和 inline query 保存在 `$update->type` 中
- `$update->message->format()` 返回消息的实体，每个实体的 `text` 中是它所覆盖的那部分文本

---

### getPeer

> 用于获取 input peer

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | `null` | 如果值保持为 `null`，将返回该更新所属的 Peer。如果传入其他任何值，它会被传给 [`get_input_peer`](zh/methods.md#get_input_peer) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](zh/handlers.md#ChosenInlineResult)

- [`InlineQuery`](zh/handlers.md#InlineQuery)

- [`NewStory`](zh/handlers.md#NewStory)

- [`NewJoinRequest`](zh/handlers.md#NewJoinRequest)

- [`Precheckout`](zh/handlers.md#Precheckout)

</details>

---

### getPeerId

> 用于获取 Peer ID

> [!NOTE]
> 此方法没有参数

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](zh/handlers.md#ChosenInlineResult)

- [`InlineQuery`](zh/handlers.md#InlineQuery)

- [`NewStory`](zh/handlers.md#NewStory)

- [`NewJoinRequest`](zh/handlers.md#NewJoinRequest)

- [`Precheckout`](zh/handlers.md#Precheckout)

</details>

---

### respond

> 用于向同一个 Peer 发送消息

> [!TIP]
> `send_content` 方法的 `peer` 参数已经自动填好

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [send_content](zh/methods.md#send_content) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](zh/handlers.md#ChosenInlineResult)

- [`InlineQuery`](zh/handlers.md#InlineQuery)

- [`NewStory`](zh/handlers.md#NewStory)

- [`NewJoinRequest`](zh/handlers.md#NewJoinRequest)

- [`Precheckout`](zh/handlers.md#Precheckout)

</details>

---

### reply

> 用于回复来自同一个 Peer 的消息

> [!TIP]
> `send_content` 方法的 `peer` 参数已经自动填好

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [send_content](zh/methods.md#send_content) |
| `input_reply_to` | `array` | 空的 `array()` | 这个变量的值会被传给 [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo)，但 `reply_to_msg_id`、`peer` 和 `story_id` 的值**除外** |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### forward

> 用于转发当前 Peer 中的消息

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `peer` | `mixed` | <kbd style="color : red">必填</kbd> | 指定要把消息转发给哪个 Peer |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [forwardMessages](https://tl.liveproto.dev/method/messages.forwardMessages)，对于动态（story）则会被传给 [sendMedia](https://tl.liveproto.dev/method/messages.sendMedia) |
| `input_reply_to` | `array` | 空的 `array()` | 这个变量的值会被传给 [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo)，**包括** `reply_to_msg_id` 或 `peer` 和 `story_id` 的值 |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### edit

> 用于编辑当前 Peer 中的一条消息

> [!TIP]
> `edit_content` 方法的 `peer` 和 `id` 参数已经自动填好
> `edit_inline` 方法的 `id` 参数已经自动填好

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [edit_content](zh/methods.md#edit_content) 或 [edit_inline](zh/methods.md#edit_inline) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`ChosenInlineResult`](zh/handlers.md#ChosenInlineResult)

</details>

---

### pin

> 用于置顶当前消息

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

</details>

---

### unpin

> 用于取消置顶当前消息

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `all` | `bool` | `false` | 如果为 true，当前聊天中的所有消息都会被取消置顶 |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [updatePinnedMessage](https://tl.liveproto.dev/method/messages.updatePinnedMessage)，如果 `all` 参数为 `true`，则会被传给 [unpinAllMessages](https://tl.liveproto.dev/method/messages.unpinAllMessages) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

</details>

---

### delete

> 用于删除当前消息

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `revoke` | `true` | `null` | 如果为 true，将为聊天的所有参与者删除消息 |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

</details>

---

### reaction

> 用于对当前消息做出回应（reaction）

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `reaction` | `mixed` | <kbd style="color : red">必填</kbd> | 如果为 null，回应会被删除；如果是字符串，就选择这个 emoji 作为回应；如果是整数，就选择对应的自定义 emoji；如果是数组，则会同时发送一组回应（动态只接受一个回应，所以那里不接受数组） |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [sendReaction](https://tl.liveproto.dev/method/messages.sendReaction)，对于动态则是 [sendReaction](https://tl.liveproto.dev/method/stories.sendReaction) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### paidReaction

> 用于发送一个或多个付费的 Telegram Star 回应

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `count` | `int` | `1` | 你想给这条消息添加的回应数量 |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [sendPaidReaction](https://tl.liveproto.dev/method/messages.sendPaidReaction) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

</details>

---

### answerCallback

> 用于设置用户点击按钮后的 callback 应答（仅限机器人）

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `cache` | `int` | <kbd style="color : red">必填</kbd> | 缓存有效时间 |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [setBotCallbackAnswer](https://tl.liveproto.dev/method/messages.setBotCallbackAnswer) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`CallbackQuery`](zh/handlers.md#CallbackQuery)

</details>

---

### answerInline

> 用于应答 inline query（仅限机器人）

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `results` | `array` | <kbd style="color : red">必填</kbd> | inline query 的[结果](https://tl.liveproto.dev/type/InputBotInlineResult) Vector |
| `cache` | `int` | <kbd style="color : red">必填</kbd> | inline query 的结果可以在服务器上缓存的最长时间，单位为秒 |
| `switch_text` | `string` | `null` | 按钮的文本，该按钮会把用户切换到与机器人的私聊，并向机器人发送一条带有 `start_parameter` 参数的 start 消息，或者是 `webapp` 按钮的文本 |
| `switch_url` | `string` | `null` | `webapp` 的 URL |
| `start_param` | `string` | `null` | `/start parameter` 的参数 |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [setInlineBotResults](https://tl.liveproto.dev/method/messages.setInlineBotResults) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`InlineQuery`](zh/handlers.md#InlineQuery)

</details>

---

### getLink

> 用于获取当前 Peer 的动态链接

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [exportStoryLink](https://tl.liveproto.dev/method/stories.exportStoryLink) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### getStories

> 用于获取当前 Peer 的所有动态

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [getPeerStories](https://tl.liveproto.dev/method/stories.getPeerStories) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### hideRequest

> 用于隐藏用户的加入请求

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `approved` | `true` | `null` | 如果为 true，请求被接受，否则被驳回 |
| `all` | `bool` | `false` | 如果为 true，所有请求都会被隐藏 |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [hideAllChatJoinRequests](https://tl.liveproto.dev/method/messages.hideAllChatJoinRequests)，前提是 `all` 等于 `true` |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`NewJoinRequest`](zh/handlers.md#NewJoinRequest)

</details>

---

### getReply

> 用于获取被回复的消息 / 动态，如果这条消息没有回复任何内容，则返回 `false`

> [!NOTE]
> 此方法没有参数

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### screenshot

> 通知私聊中的对方用户，该聊天已被截屏

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `reply_to` | `array` | 空的 `array()` | 这个变量的值会被传给 [InputReplyTo](https://tl.liveproto.dev/type/InputReplyTo)，但 `reply_to_msg_id` 的值除外 |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### block

> 用于屏蔽用户

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [block](https://tl.liveproto.dev/method/contacts.block) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### unblock

> 用于取消屏蔽用户

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [unblock](https://tl.liveproto.dev/method/contacts.unblock) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### download

> 用于下载媒体

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `destination` | `string` | <kbd style="color : red">必填</kbd> | 传输的目标输出。它的含义取决于所选的 `TransferKind` |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [download_media](zh/methods.md#download_media) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

- [`NewStory`](zh/handlers.md#NewStory)

</details>

---

### click

> 用于点击消息的按钮

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [click_button](zh/methods.md#click_button) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### format

> 使用给定的一组消息实体来格式化纯文本字符串

> [!NOTE]
> 此方法没有参数

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### resolveSuggestion

> 用于批准 / 拒绝建议的帖子

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [toggleSuggestedPostApproval](https://tl.liveproto.dev/method/messages.toggleSuggestedPostApproval) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- 消息
  - [`NewMessage`](zh/handlers.md#NewMessage)
  - [`MessageEdited`](zh/handlers.md#MessageEdited)
  - [`NewScheduledMessage`](zh/handlers.md#NewScheduledMessage)

</details>

---

### approve

> 使用此方法来应答这类 pre-checkout query

| 参数 | 类型 | 默认值 | 说明 |
| :---: | :---: | :---: | :--- |
| `...args` | `mixed` | <kbd style="color : dodgerblue">可选</kbd> | 你传入的其他参数都会被传给 [setBotPrecheckoutResults](https://tl.liveproto.dev/method/messages.setBotPrecheckoutResults) |

<details>
<summary style="color : slateblue">属于哪些处理器？</summary>

- [`Precheckout`](zh/handlers.md#Precheckout)

</details>
