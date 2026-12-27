# Files

> Here we want to explain how to send and receive files , the library uploads and downloads them in parts over several connections , so big files are fast too

---

## Sending a file

Give the path of the file as the `media` of [`send_content`](en/messages.md#sending-a-message) and say how it must be sent with the `file_type`

```php
use Tak\Liveproto\Enums\FileType;

$client->send_content(peer : $peer,message : 'The caption',media : './photo.jpg',file_type : FileType::PHOTO);

$client->send_content(peer : $peer,media : './archive.zip');
```

- With `FileType::PHOTO` the file is sent as a photo
- With every other [FileType](en/enums.md#FileType) it is sent as a document with its real mime type and file name , Telegram shows it by its type
- The `uploaded` parameter is passed to [inputMediaUploadedPhoto](https://tl.liveproto.dev/#/constructor/inputMediaUploadedPhoto) or [inputMediaUploadedDocument](https://tl.liveproto.dev/#/constructor/inputMediaUploadedDocument) , so you can set things like `spoiler` , `ttl_seconds` or the `attributes`

```php
$attributes = array(
	$client->documentAttributeVideo(supports_streaming : true,duration : 12.5,w : 1280,h : 720),
	$client->documentAttributeFilename(file_name : 'video.mp4')
);

$client->send_content(peer : $peer,media : './video.mp4',uploaded : ['attributes'=>$attributes,'spoiler'=>true]);
```

```php
$attributes = array($client->documentAttributeAudio(voice : true,duration : 7));

$client->send_content(peer : $peer,media : './voice.ogg',uploaded : ['attributes'=>$attributes]);
```

?> Note, Inside a [handler](en/handlers.md) the same parameters work on `$update->respond(...)` and `$update->reply(...)`

---

## Sending a file again

> A media that is already on Telegram does not need an upload , pass the `media` of its message

```php
#[Filter(new NewMessage())]
function newMessage(Incoming & IsMedia $update) : void {
	$update->respond(message : 'Your file is back',media : $update->message->media);
}
```

---

## Upload with progress

> Upload the file yourself to follow the progress , then put the result in a media

```php
$file = $client->upload_file(path : './movie.mkv',progresscallback : function(float $percent) : void {
	echo 'Uploaded : ',round($percent,1),'%',PHP_EOL;
});

$media = $client->inputMediaUploadedDocument(
	file : $file,
	mime_type : 'video/x-matroska',
	attributes : array($client->documentAttributeFilename(file_name : 'movie.mkv'))
);

$client->messages->sendMedia(peer : $client->get_input_peer($peer),media : $media,message : 'The caption',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

- The callback gets the percent , and when it returns `false` the transfer is canceled with an exception
- The number of the parts that are sent at the same time is the [Parallel Uploads](en/configuration.md#parallel-uploads) setting

?> Note, [`get_input_media_uploaded(path : './photo.jpg',file_type : FileType::PHOTO)`](en/methods.md#get_input_media_uploaded) uploads a file and returns the media in one step , without a progress

---

## Uploading from another source

> When the file is not on the disk , `upload_callback` asks your function for each part

```php
$data = str_repeat('LiveProto',100000);

$file = $client->upload_callback(lambda : fn(int $offset,int $length) : string => substr($data,$offset,$length),size : strlen($data));
```

- Your function gets the offset and the length of the part and returns its bytes , the parts are asked in order , so the source can be a database , another server or anything else
- The result is used like the result of `upload_file`

!> Always give the real `size` , without it there is no progress and the last part is filled with zero bytes up to the size of a part

---

## Downloading

The `download_media` method saves a media , it accepts the `media` of a message , a [Document](https://tl.liveproto.dev/#/type/Document) , a [Photo](https://tl.liveproto.dev/#/type/Photo) or a user , a chat or a channel object for its profile photo

```php
#[Filter(new NewMessage())]
function newMessage(Incoming & IsMedia $update) : void {
	$path = $update->download('./downloads');
	$update->reply('Saved as '.basename($path));
}
```

```php
$path = $client->download_media(destination : './downloads/file.pdf',media : $message->media);

$photo = $client->download_media(destination : './downloads',media : $client->get_peer('@LiveProto'));
```

| Parameter | Type | Default | Description |
|------------|------------|------------|------------|
| `destination` | `mixed` | <kbd style="color : red">required</kbd> | The path of the file , or a folder that already exists |
| `media` | `object` | <kbd style="color : red">required</kbd> | What to download |
| `thumb` | `bool` | `false` | Download the thumbnail of a document in place of the document |
| `big` | `bool` | `true` | Take the biggest size of a photo or a profile photo |
| `progresscallback` | `callable` | `null` | It gets the percent , returning `false` cancels the download |
| `key` , `iv` | `string` | `null` | Only for the encrypted files |
| `transfer_kind` | `TransferKind` | `TransferKind::FILE` | Read [TransferKind](en/enums.md#TransferKind) |

- With a folder as the destination the library chooses the name , and a path without an extension gets the extension of the file type , so use the returned path
- The number of the parts that are asked at the same time is the [Parallel Downloads](en/configuration.md#parallel-downloads) setting
- Every error of a download is thrown as an `InvalidArgumentException` and the real reason is in `$error->getPrevious()`

---

## Downloading as a stream

> With `TransferKind::STREAM` nothing is written to the disk and you get the file part by part , the `destination` is not used

```php
use Tak\Liveproto\Enums\TransferKind;

$parts = $client->download_media(destination : null,media : $message->media,transfer_kind : TransferKind::STREAM);

$hash = hash_init('sha256');

foreach($parts as $part){
	hash_update($hash,$part);
}

var_dump(hash_final($hash));
```

---

## Sending a file to the browser

> When your script runs on a web server , `TransferKind::BROWSER` sends the file to the visitor while it is downloading from Telegram , the visitor can pause and resume it

```php
use Tak\Liveproto\Enums\TransferKind;

$client->connect();

$messages = $client->channels->getMessages(channel : $client->get_input_channel('@LiveProto'),id : array($client->inputMessageID(id : 10)));

$client->download_media(destination : 'file.zip',media : current($messages->messages)->media,transfer_kind : TransferKind::BROWSER);

$client->disconnect();
```

!> Nothing must be printed before it , because it sends the headers of the response itself

---

## Bot API file id

> If you have a `file_id` of the Bot API , `from_file_id` reads it and can download it

```php
$info = $client->from_file_id(file_id : 'AgACAgEAAxkBAAL8XWdvz06uHzhKi17HUUnqAAFfFYuaewACN64xG2S5eUfdMz8mKD2olQEAAwIAA3MAAzYE');

var_dump($info->file_type,$info->dc_id);

$info->download('./downloads/photo.jpg');
```
