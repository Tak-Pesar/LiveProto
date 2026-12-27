# Secret Chats

> Secret chats are the end to end encrypted chats of Telegram , the library does the key exchange , the encryption and the renewing of the keys by itself and you only send and receive the messages

- They are only for the user accounts , a bot can not have a secret chat
- The keys are kept in the [session](en/database.md) , so use a session that is saved , with a memory session the chats are lost when the script ends
- The client has to be running ( `$client->start()` ) because every step of a secret chat arrives as an update

---

## Starting a chat

```php
$client->start_secret_chat('@TakNone');
```

The request is sent and the chat is ready when the other side accepts it , that happens when one of their devices comes online , you are told with an `updateEncryption`

```php
use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Filter\Update;

#[Filter(new Update('updateEncryption'))]
function encryption(object $update) : void {
	if($update->chat->getClass() === 'encryptedChat'){
		$update->send_secret_message(peer : $update->chat->id,message : 'Hello , nobody else can read this',ttl : 0);
	}
}
```

?> Note, When someone else starts a secret chat with your account , the library accepts it by itself and the same update arrives

| `$update->chat` | Meaning |
|------------|------------|
| `encryptedChatRequested` | Someone asked for a secret chat with you , it is accepted by the library |
| `encryptedChat` | The chat is ready on both sides |
| `encryptedChatDiscarded` | The chat was closed |

---

## Sending

```php
$client->send_secret_message(peer : $peer,message : 'A secret text',ttl : 0);

$client->send_secret_media(peer : $peer,path : './photo.jpg',caption : 'A secret photo',ttl : 0);
```

- The `peer` is the id of the secret chat , or the user you have the secret chat with
- The `ttl` is the self destruct timer of the message in seconds , `0` means no timer
- `send_secret_media` encrypts and uploads the file , then sends it as a photo , a video , an audio or a document by its mime type

---

## Receiving

> A message of a secret chat arrives as an `updateNewEncryptedMessage` and the decrypted message is in `$update->decrypted`

```php
use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Filter\Update;

#[Filter(new Update('updateNewEncryptedMessage'))]
function secretMessage(object $update) : void {
	$decrypted = $update->decrypted;
	if(is_object($decrypted) and isset($decrypted->message)){
		if(is_object($decrypted->file) and $decrypted->file->getClass() === 'encryptedFile'){
			$path = $update->download_media('./downloads',$update);
			$update->send_secret_message(peer : $decrypted->chat_id,message : 'I saved your file as '.basename($path),ttl : 0);
		} else {
			$update->send_secret_message(peer : $decrypted->chat_id,message : 'You said : '.$decrypted->message,ttl : 0);
		}
	}
}
```

| Property | Description |
|------------|------------|
| `$update->decrypted->message` | The text or the caption |
| `$update->decrypted->media` | The [media](https://tl.liveproto.dev/#/type/secret.DecryptedMessageMedia) of the message |
| `$update->decrypted->file` | The encrypted file of the message , or `false` |
| `$update->decrypted->chat_id` | The id of the secret chat |
| `$update->decrypted->date` | The date of the message |
| `$update->decrypted->ttl` | The self destruct timer of the message |

!> `$update->decrypted` is `null` for the service messages that the library handles itself , like the renewing of the keys , so always check it

---

## Information of a chat

```php
$chat = $client->get_secret_chat($peer);

var_dump($chat['id'],$chat['peer'],$chat['layer'],$chat['ttl'],$chat['created']);

var_dump($client->getTTL($peer));
```

- `get_secret_chat` returns the saved information of the chat as an array , `peer` is the id of the other user
- `getTTL` returns the self destruct timer of the chat in seconds

---

## Closing a chat

```php
$chat = $client->get_secret_chat($peer);

$client->messages->discardEncryption(chat_id : $chat['id'],delete_history : true);

$client->remove_secret_chat($peer);
```

- `discardEncryption` closes the chat on the side of Telegram
- `remove_secret_chat` deletes the keys of the chat from the session
