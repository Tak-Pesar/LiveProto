# Keyboards

> The buttons of a message are its `reply_markup` , the `create_reply_markup` method builds it from simple arrays with the same field names as the Bot API

?> Note, Only the bots can send buttons , a user account can only click them

---

## Inline keyboard

An inline keyboard is attached to the message , each inner array is one row and each button is an array with a `text` and its type

```php
$markup = $client->create_reply_markup(inline_keyboard : [
	[
		['text'=>'Like 👍','callback_data'=>'like'],
		['text'=>'Dislike 👎','callback_data'=>'dislike']
	],
	[
		['text'=>'Website','url'=>'https://liveproto.dev']
	]
]);

$client->send_content(peer : $peer,message : 'What do you think ?',reply_markup : $markup);
```

| Field | Button |
|------------|------------|
| `url` | Opens a link |
| `callback_data` | Sends a [callback query](en/keyboards.md#answering-a-callback) to your bot , add `'requires_password'=>true` to ask for the 2FA password of the user |
| `switch_inline_query` | Asks the user to choose a chat and writes the username of the bot and the query there |
| `switch_inline_query_current_chat` | Writes the username of the bot and the query in the current chat |
| `switch_inline_query_chosen_chat` | The same as the first one with the allowed types of chats , an array with `query` , `allow_user_chats` , `allow_bot_chats` , `allow_group_chats` , `allow_channel_chats` |
| `web_app` | Opens a Mini App , an array with `url` |
| `login_url` | Logs the user in to a website , an array with `url` , `forward_text` , `bot_username` , `request_write_access` |
| `copy_text` | Copies a text , an array with `text` |
| `mention_user` | Opens the profile of a user , a username or an id |
| `pay` | The pay button of an invoice , `true` |
| `callback_game` | The play button of a game |

---

## Reply keyboard

A reply keyboard is shown in place of the keyboard of the user and a button sends its text as a message

```php
$markup = $client->create_reply_markup(keyboard : [
	[
		['text'=>'Send my phone','request_contact'=>true],
		['text'=>'Send my location','request_location'=>true]
	],
	[
		['text'=>'Cancel']
	]
],resize : true,single_use : true,placeholder : 'Choose one');

$client->send_content(peer : $peer,message : 'Choose one of the buttons',reply_markup : $markup);
```

| Field | Button |
|------------|------------|
| Only `text` | Sends the text as a message |
| `request_contact` | Sends the phone number of the user |
| `request_location` | Sends the location of the user |
| `request_poll` | Asks the user to create a poll , an array , with `'type'=>'quiz'` for a quiz |
| `request_users` | Asks the user to choose users , an array with `request_id` , `max_quantity` , `user_is_bot` , `user_is_premium` , `request_name` , `request_username` , `request_photo` |
| `request_chat` | Asks the user to choose a chat , an array with `request_id` , `chat_is_channel` , `chat_is_forum` , `chat_has_username` , `chat_is_created` , `bot_is_member` , `user_administrator_rights` , `bot_administrator_rights` , `request_title` , `request_username` , `request_photo` |
| `web_app` | Opens a Mini App , an array with `url` |

- The extra parameters are the flags of [replyKeyboardMarkup](https://tl.liveproto.dev/#/constructor/replyKeyboardMarkup) , `resize` , `single_use` , `selective` , `persistent` and `placeholder`
- An array that is passed directly as the `reply_markup` of [`send_content`](en/messages.md#sending-a-message) is a reply keyboard

```php
$client->send_content(peer : $peer,message : 'Yes or no ?',reply_markup : [[['text'=>'Yes'],['text'=>'No']]]);
```

!> For an inline keyboard always build it with `create_reply_markup(inline_keyboard : ...)` and pass the result

---

## Removing and forcing a reply

```php
$remove = $client->create_reply_markup(remove_keyboard : true);

$client->send_content(peer : $peer,message : 'The keyboard is removed',reply_markup : $remove);

$force = $client->create_reply_markup(force_reply : true,placeholder : 'Your name');

$client->send_content(peer : $peer,message : 'What is your name ?',reply_markup : $force);
```

---

## Style of a button

> Every button of both keyboards accepts these fields too

| Field | Value |
|------------|------------|
| `style` | The color of the button , `primary` , `danger` or `success` |
| `icon_custom_emoji_id` | The id of a custom emoji that is shown before the text , as a string of digits |
| `disabled` | `true` makes an inline button that can not be clicked |

```php
$markup = $client->create_reply_markup(inline_keyboard : [
	[
		['text'=>'Confirm','callback_data'=>'confirm','style'=>'success'],
		['text'=>'Delete','callback_data'=>'delete','style'=>'danger','icon_custom_emoji_id'=>'5233599134019100925']
	]
]);
```

---

## Answering a callback

> When a user presses a button with `callback_data` , your bot receives a [CallbackQuery](en/handlers.md#CallbackQuery) and it should answer it , otherwise the button keeps loading

```php
use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Events\CallbackQuery;

use Tak\Liveproto\Filters\Filter\Regex;

#[Filter(new CallbackQuery(new Regex('~^(?<vote>like|dislike)$~')))]
function vote(object $update) : void {
	$vote = $update->regex->matched['vote'];
	$update->answerCallback(cache : 0,message : 'Your vote is saved');
	$update->edit(message : 'You chose '.$vote);
}
```

- `$update->data` is the data of the button and `$update->user_id` is the user who pressed it
- `answerCallback` takes the `cache` time in seconds and optionally a `message` , `alert : true` to show it as a popup , or a `url`
- `edit` changes the message that has the button , leave the `reply_markup` out to remove the buttons or pass a new one

---

## Clicking a button

> A user account can press the buttons of a message it received , with the `click` [bound method](en/bound.md#click)

```php
#[Filter(new NewMessage())]
function newMessage(Incoming & HasReplyMarkup $update) : void {
	var_dump($update->click(text : 'Like 👍'));
}
```

| Parameter | Chooses the button by |
|------------|------------|
| `text` | Its text |
| `data` | Its callback data |
| `query` | The query of a switch inline button |
| `filter` | Your own callable , it gets each button and returns `true` for the one you want |
| `i` and `j` | The row and the column , from `0` |

- What is returned depends on the type of the button , for a callback button it is the [answer](https://tl.liveproto.dev/#/constructor/messages.botCallbackAnswer) of the bot , and a text button sends its text
- Some buttons need more , `password` for a callback button that requires it , `contact` , `geo` or `poll` for the request buttons and `chat` for choosing a chat

---

## Raw objects

> You can always build the markup yourself with the [constructors](https://tl.liveproto.dev/#/type/ReplyMarkup) , it is what `create_reply_markup` returns

```php
$markup = $client->replyInlineMarkup(rows : array(
	$client->keyboardInlineButtonRow(buttons : array(
		$client->keyboardInlineButton(text : 'Like 👍',type : $client->inlineButtonTypeCallback(data : 'like'))
	))
));
```
