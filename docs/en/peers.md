# Peers

> A peer is a user , a bot , a group or a channel , and almost every method of Telegram needs to know which one you mean , here we explain how to point to them

---

## Input Peer

Telegram does not accept a bare id , it wants an [InputPeer](https://tl.liveproto.dev/#/type/InputPeer) that has the id and the `access_hash` of that peer , the `get_input_peer` method builds it for you from almost anything

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$client->messages->sendMessage(peer : $peer,message : 'Hello',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

| You give | Example | What happens |
|------------|------------|------------|
| `me` or `bot` | `'me'` | Your own account ( Saved Messages ) |
| A username | `'@LiveProto'` or `'LiveProto'` | It is resolved by Telegram |
| A phone number | `'+1234567890'` | It is resolved by Telegram , it has to start with `+` and the privacy settings of that user must allow it |
| An id | `777000` | It is looked up in the peers that the session has seen |
| An id of the Bot API | `-1001234567890` or `-123456` | The `-100` or the `-` is removed and it is looked up the same way |
| A private invite link | `'https://t.me/+AbCdEf...'` | The chat of the link , you must have joined it already |
| An object | `$update->message->peer_id` | A [Peer](https://tl.liveproto.dev/#/type/Peer) , a user , a chat or a channel object |
| `null` | `null` | An empty peer ( `inputPeerEmpty` ) |

?> Note, The [library methods](en/methods.md) and the [bound methods](en/bound.md) call it themselves , so you give them the username or the id directly , you only need it for the [raw methods](en/invoking.md)

!> A link of a public username like `https://t.me/LiveProto` is not accepted , give the username itself

---

## Access hash

An id works only when the client has **seen** that peer before , because the `access_hash` comes with the peer in the answers and the updates of Telegram and the library keeps it in the [session](en/database.md)

- Every user , chat and channel that comes in a result or in an update is saved by itself
- When an id is not in the session , the library still tries it with an empty `access_hash` , Telegram accepts that for the bots in most cases , for a user account the request fails with an error like `PEER_ID_INVALID`
- A username always works , so use the username the first time and the id after that
- With [Auto Cache Peers](en/configuration.md#auto-cache-peers) the client reads the list of your chats when it starts , so their ids are ready from the beginning

```php
$settings->setAutoCachePeers(true);
```

!> A memory session or a `text` session forgets the peers when the script ends

---

## Other forms

Some methods want an [InputUser](https://tl.liveproto.dev/#/type/InputUser) or an [InputChannel](https://tl.liveproto.dev/#/type/InputChannel) in place of an InputPeer , there is a method for each

```php
$user = $client->get_input_user('@TakNone');

var_dump($client->users->getFullUser(id : $user));

$channel = $client->get_input_channel('@LiveProto');

var_dump($client->channels->getFullChannel(channel : $channel));
```

---

## Information of a peer

| Method | Returns |
|------------|------------|
| `get_peer` | The [User](https://tl.liveproto.dev/#/type/User) or the [Chat](https://tl.liveproto.dev/#/type/Chat) object , with the name , the username and ... |
| `get_full_peer` | The [UserFull](https://tl.liveproto.dev/#/type/UserFull) or the [ChatFull](https://tl.liveproto.dev/#/type/ChatFull) object , with the bio , the number of members and ... |
| `get_peer_id` | The id as an integer , without `-` or `-100` |
| `get_peer_type` | A [PeerType](en/enums.md#PeerType) , to know if it is a user , a bot , a group or a channel |
| `get_me` | The [User](https://tl.liveproto.dev/#/type/User) object of your own account |
| `is_bot` | Whether your own account is a bot |

```php
$chat = $client->get_peer('@LiveProtoChat');

var_dump($chat->title);

$full = $client->get_full_peer('@LiveProtoChat');

var_dump($full->participants_count);

var_dump($client->get_peer_id('@LiveProtoChat'));

var_dump($client->get_peer_type('@LiveProtoChat')->getChatType()); // supergroup

$me = $client->get_me();

var_dump($me->id,$me->first_name);
```

---

## Inside a handler

> In a [handler](en/handlers.md) you do not need any of these for the chat of the update

```php
#[Filter(new NewMessage())]
function newMessage(Incoming $update) : void {
	$peer = $update->getPeer();
	$id = $update->getPeerId();
	$sender = $update->message->from_id;
	$update->respond('The id of this chat is '.$id);
}
```

- `getPeer()` is the input peer of the chat and `getPeerId()` is its id
- `$update->message->peer_id` is the chat and `$update->message->from_id` is the sender , in a private chat the `from_id` of an incoming message can be `null` because the sender is the chat itself
- `$update->getPeer($update->message->from_id)` gives you the input peer of the sender

---

## List of chats

> The `get_dialogs` method goes over all of your chats , it is for the user accounts and not for the bots

```php
foreach($client->get_dialogs() as $dialog){
	$peer = $dialog->peer;
	echo $peer->id,' : ',$peer->title ?? $peer->first_name,PHP_EOL;
}
```

- Each item has the `dialog` , its last `message` and its `peer` , the `peer` is the user , the chat or the channel object
- It keeps asking Telegram for the next page until the list ends , `limit` is the size of each page , so `break` the loop when you have what you want
