# Messages

> Here we want to explain how to send , edit and read the messages with the methods of the library , they do the same work as the [raw methods](en/invoking.md) with much less code

---

## Sending a message

The `send_content` method sends a text or a media to a peer , it finds the [peer](en/peers.md) , parses the text and creates the `random_id` by itself

```php
$client->send_content('@LiveProtoChat','Hello 👋');

$client->send_content(peer : '@LiveProtoChat',message : '<b>Hello</b> from <i>LiveProto</i>',parse_mode : 'html');

$client->send_content(peer : 'me',message : '**Hello** from __LiveProto__',parse_mode : 'markdown');
```

| Parameter | Type | Default | Description |
|------------|------------|------------|------------|
| `peer` | `string` `int` `object` | <kbd style="color : red">required</kbd> | Where to send , anything that [`get_input_peer`](en/peers.md#input-peer) accepts |
| `message` | `string` `null` | `null` | The text , or the caption when there is a media |
| `parse_mode` | `string` `null` | `null` | `html` or `markdown` , read [Formatting](en/formatting.md) , with `null` the text is sent as it is |
| `media` | `string` `object` `null` | `null` | The path of a file to upload , or the `media` of another message to send it again |
| `send_as` | `string` `int` `object` `null` | `null` | Send the message as one of your channels |
| `reply_markup` | `array` `object` `null` | `null` | The buttons , read [Keyboards](en/keyboards.md) |
| `file_type` | `FileType` | `FileType::DOCUMENT` | How the uploaded file is sent , read [Files](en/files.md#sending-a-file) |
| `uploaded` | `array` | `array()` | Extra parameters of the uploaded media , read [Files](en/files.md#sending-a-file) |
| `...args` | `mixed` | <kbd style="color : dodgerblue">optional</kbd> | Any other parameter of [messages.sendMessage](https://tl.liveproto.dev/#/method/messages.sendMessage) or [messages.sendMedia](https://tl.liveproto.dev/#/method/messages.sendMedia) , like `silent` , `noforwards` , `schedule_date` or `reply_to` |

```php
$client->send_content(peer : '@LiveProtoChat',message : 'A silent message that is sent an hour later',silent : true,schedule_date : time() + 3600);
```

- The result is the [Updates](https://tl.liveproto.dev/#/type/Updates) object that Telegram returns for the request
- A text that is longer than `4096` bytes ( `1024` bytes with a media ) is sent as several messages , then the result is an array of those objects

---

## Replying

> Pass a `reply_to` , it is an [InputReplyTo](https://tl.liveproto.dev/#/type/InputReplyTo) object

```php
$client->send_content(peer : '@LiveProtoChat',message : 'This is a reply',reply_to : $client->inputReplyToMessage(reply_to_msg_id : 1234));
```

?> Note, Inside a [handler](en/handlers.md) it is only `$update->reply('This is a reply')` , and `$update->respond('...')` sends to the same chat without replying

---

## Editing a message

The `edit_content` method has the same parameters with the `id` of the message after the peer

```php
$client->edit_content(peer : '@LiveProtoChat',id : 1234,message : 'The <u>new</u> text',parse_mode : 'html');
```

- Leave the `message` out to keep the text and only change the `media` or the `reply_markup`
- Inside a handler it is `$update->edit(message : 'The new text')` , it edits the message of the update , so it only works for the messages you have sent yourself or for the message of a callback query

---

## Other actions

> These are the [bound methods](en/bound.md) of a message inside a handler , each of them is one raw method that you can also call yourself

| Action | Inside a handler | Raw method |
|------------|------------|------------|
| Forward | `$update->forward('@LiveProtoChat')` | [messages.forwardMessages](https://tl.liveproto.dev/#/method/messages.forwardMessages) |
| Delete | `$update->delete()` | [messages.deleteMessages](https://tl.liveproto.dev/#/method/messages.deleteMessages) , [channels.deleteMessages](https://tl.liveproto.dev/#/method/channels.deleteMessages) |
| Pin | `$update->pin()` | [messages.updatePinnedMessage](https://tl.liveproto.dev/#/method/messages.updatePinnedMessage) |
| React | `$update->reaction('👍')` | [messages.sendReaction](https://tl.liveproto.dev/#/method/messages.sendReaction) |
| Get the replied message | `$update->getReply()` | [messages.getMessages](https://tl.liveproto.dev/#/method/messages.getMessages) |
| Download the media | `$update->download('./downloads')` | Read [Files](en/files.md#downloading) |
| Click a button | `$update->click(text : 'OK')` | Read [Keyboards](en/keyboards.md#clicking-a-button) |

```php
$from = $client->get_input_peer('@LiveProto');

$to = $client->get_input_peer('me');

$client->messages->forwardMessages(from_peer : $from,id : array(10,11),random_id : array(random_int(PHP_INT_MIN,PHP_INT_MAX),random_int(PHP_INT_MIN,PHP_INT_MAX)),to_peer : $to);
```

---

## Reading the messages

The `fetch_messages` method gives you the messages of a chat one by one and asks Telegram for the next page whenever it is needed

```php
foreach($client->fetch_messages(peer : '@LiveProto',limit : 50) as $message){
	if(isset($message->message)){
		echo $message->id,' : ',$message->message,PHP_EOL;
	}
	if($message->id < 100){
		break;
	}
}
```

!> The `limit` is the size of each page and not the number of all the messages , the loop continues to the first message of the chat , so `break` it yourself when you have enough

| Parameter | What you get |
|------------|------------|
| `peer` alone | The history of that chat , from the newest message |
| `id : [1,2,3]` | Only the messages with these ids |
| `search : true` and `query : 'text'` | The messages of the chat that have this text , without a `peer` the search is in all of your chats |
| `filter` | Only one kind of message with `search` , like `$client->inputMessagesFilterPhotos()` |
| `reply_to : 1234` | The replies to that message ( the comments of a post ) |
| `scheduled : true` | The scheduled messages of the chat |
| `saved : true` | The messages you saved from that peer in Saved Messages |
| `unread_mentions : true` | The messages that mention you and you have not read |
| `unread_reactions : true` | The messages that have a reaction you have not seen |
| `offset_id` , `offset_date` , `min_id` , `max_id` , `min_date` , `max_date` | Limit the range of the messages |

```php
$photos = $client->fetch_messages(peer : '@LiveProto',search : true,filter : $client->inputMessagesFilterPhotos());

foreach($photos as $message){
	$client->download_media('./photos',$message->media);
}
```

?> Note, A bot can not read the history of a chat , it can only get the messages by their ids

---

## Streaming a draft

The `send_message_draft` method shows a text that is still being written in the chat of a user , it is used by the bots that write their answer part by part

```php
$draft = random_int(1,PHP_INT_MAX);

$text = strval(null);

foreach(['Thinking ',' about ',' your question ...'] as $part){
	$text .= $part;
	$client->send_message_draft(peer : $peer,draft_id : $draft,message : $text);
}

$client->send_content(peer : $peer,message : $text);
```

- The same `draft_id` updates the same draft , and the draft disappears when the real message is sent
- It is for the bots only
