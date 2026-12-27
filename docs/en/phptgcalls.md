# PhpTgCalls

> <mark>PhpTgCalls</mark> is the plugin that brings voice chats , live streams and private calls of Telegram to <mark>LiveProto</mark> , it is a PHP library on top of a native extension written in Rust that wraps [NTgCalls](https://github.com/pytgcalls/ntgcalls)

---

## How it works

A call of Telegram has two sides , the signaling that goes through MTProto and the media that goes through WebRTC , each library does one of them

| LiveProto | PhpTgCalls |
|------------|------------|
| The MTProto connection and the authorization | The WebRTC connection and the media |
| `phone.joinGroupCall` , `phone.requestCall` , `phone.acceptCall` ... | `create` , `connect` , `connect_peer` |
| `messages.getDhConfig` | `init_exchange` , `exchange_keys` |
| `phone.sendSignalingData` and `updatePhoneCallSignalingData` | `send_signaling_data` and the `Signaling` event |
| `upload.getFile` for the parts of a live stream | `send_broadcast_part` |

The plugin itself is made of three layers

- `Tak\Tgcalls\Driver` , the PHP class that you work with , it knows your LiveProto client
- The `phptgcalls` extension , the Rust bridge that adds `TgcallsClient` , `TgcallsEvents` and the `TgCalls\...` classes to PHP
- `NTgCalls` , the C++ core that encodes and sends the audio and the video

```mermaid
sequenceDiagram
    participant T as Telegram
    participant L as LiveProto
    participant D as Driver
    participant N as NTgCalls

    L->>D: new Driver(client , chat_id)
    D->>N: create()
    N-->>D: params
    L->>T: phone.joinGroupCall(params)
    T-->>L: updateGroupCallConnection
    L->>D: connect(params)
    D->>N: WebRTC connection
    N-->>D: Events on a file descriptor
    D-->>L: Listeners run on the event loop
```

?> The events of the native side arrive on a file descriptor that is watched by the event loop of [Asyncio](https://github.com/TakNone/Asyncio) , so a call never blocks your client and many calls can run next to each other in one process

---

## Requirements

- `Linux` ( `x86_64` or `arm64` ) or `macOS` ( `arm64` or `x86_64` )
- PHP `8.4` or newer with its development files , the `php-config` command must work
- `Composer` v2
- `Rust` `1.96.0` or newer and `Clang` , the installer installs them when they are missing
- Access to `github.com` while building , the prebuilt `NTgCalls` library is downloaded from its releases
- `ffmpeg` , only when you want to stream something that is not raw audio or raw video

!> The bridge sends its events through a Unix socket pair , so it is not built on native Windows , use `WSL` or `Docker` there

---

## Installation

### Composer

> Install the library in your project

```bash
composer require taknone/phptgcalls
```

> Then build and enable the native extension

```bash
cd vendor/taknone/phptgcalls/ext

sudo bash install.sh
```

!> Composer runs the install scripts of a package only when it is the root package , so after `composer require` the extension is not built by itself and the second step is necessary

The installer does these steps by itself

- Installs `Clang` and `LLVM` with `apt-get` , `pacman` , `dnf` or `Homebrew` when `clang` is not found
- Installs `Rust` with `rustup` when `cargo` is not found , otherwise it updates the toolchain
- Builds the extension in release mode , while building `NTgCalls` `v3.0.7` is downloaded into `ext/ntgcalls`
- Copies `phptgcalls.so` and `libntgcalls.so` into the extension directory of PHP ( `.dylib` on macOS )
- Adds `extension=phptgcalls.so` to the loaded `php.ini` , when PHP has no `php.ini` it creates one
- Prints the version of the extension to show that it is loaded

?> Note, `libntgcalls.so` is searched next to `phptgcalls.so` , when you move one of them , move the other one too

!> The PHP library and the native extension are released together , run the installer again every time you update the package , otherwise the `Driver` throws `The phptgcalls extension is outdated , rebuild it with the installer`

### Another version of NTgCalls

> Set `NTGCALLS_VERSION` to build against another release

```bash
rm -rf ntgcalls

sudo NTGCALLS_VERSION=v3.0.7 bash install.sh
```

?> Note, The library is downloaded only when the `ext/ntgcalls` folder does not have it , that is why the folder is removed first

### From source

> Clone the repository and install the dependencies , here the package is the root package so Composer runs the installer after the installation

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls

composer install
```

### Extension only

> When you only need the native extension

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls/ext

sudo bash install.sh
```

### Checking

```bash
php -m | grep phptgcalls

php --ri phptgcalls

php -r "print('Version : '.PHP_TGCALLS_VERSION.PHP_EOL);"
```

> Or from inside your script

```php
var_dump(extension_loaded('phptgcalls'));

var_dump(tgcalls_get_version());

var_dump(tgcalls_ping());
```

```text
bool(true)
string(5) "3.0.7"
string(4) "pong"
```

---

## Quick start

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Utils\Settings;

use Tak\Liveproto\Network\Client;

use Tak\Tgcalls\Driver;

use Tak\Asyncio\Loop;

Loop::queue(static function() : void {
	try {
		$settings = new Settings();
		$settings->setApiId(5368212);
		$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
		$client = new Client('phptgcalls','sqlite',$settings);
		$client->start(false);

		$tgcalls = new Driver(client : $client,chat_id : -100123456789);
		$params_json = $tgcalls->create();

		/* Both MTProto and TgCalls clients are ready to use */
	} finally {
		$client->stop();
	}
});

Loop::run();
```

<details open>
<summary style="color : lightskyblue">new Driver(Client $client,int $chat_id,? array $enabledEvents = null)</summary>

#### Client

- Type : `Tak\Liveproto\Network\Client` <kbd style="color : red">required</kbd>

Your LiveProto client , it must be connected before you create the `Driver` , otherwise `Client is not connected` is thrown

#### ChatId

- Type : `Int` <kbd style="color : red">required</kbd>

The id of the group or the channel for a group call , the id of the user for a private call , every chat has its own `Driver`

#### EnabledEvents

- Type : `Array | Null` <kbd>optional</kbd>
- Default : `Null`

The list of the [events](en/phptgcalls.md#Events) that the native side should report , with `Null` all of them are enabled

?> Note, Enable only the events you listen to , the `Frame` event of a busy call is heavy

</details>

!> A `Driver` keeps the event loop alive while it listens for its events , always call `close()` when the call is over

---

## Group calls

Joining a voice chat is always these steps

- `create()` makes the WebRTC parameters of your side as a JSON string
- `set_stream()` says what you are going to send
- `phone.joinGroupCall` sends your parameters to Telegram and returns the parameters of the server in an `updateGroupCallConnection`
- `connect()` gives them to the native side and the stream starts

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsSuperGroup;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('join')))]
function joinCall(Incoming & IsSuperGroup $update) : void {
	global $calls;
	$client = $update->getClient();
	$call = $client->get_full_peer($update->message->peer_id)->call;
	if(is_null($call) === false){
		$chat_id = $update->getPeerId();
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$params_json = $tgcalls->create();
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$result = $client->phone->joinGroupCall(call : $call,join_as : $client->get_input_peer('me'),params : $client->dataJSON(data : $params_json));
		foreach($result->updates as $connection){
			if($connection->getClass() === 'updateGroupCallConnection'){
				$tgcalls->connect(params_json : $connection->params->data);
				$calls[$chat_id] = $tgcalls;
				$update->reply(message : '✅ We are successfully broadcasting audio in the group call');
				return;
			}
		}
		$tgcalls->stop();
		$tgcalls->close();
		$update->reply(message : '❌ The process failed !');
	} else {
		$update->reply(message : '⚠️ No calls have been made in this group...');
	}
}
```

!> `create()` must be called before `set_stream()` and only once for each `Driver` , the other order fails with `Connection with chat id "..." not found`

### Changing the stream

You can call `set_stream()` again at any time while you are in the call , the new sources replace the old ones

```php
$video = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30,
	keep_open : true
);
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f s16le -ac 2 -ar 96k pipe:1',
	sample_rate : 96000,
	channel_count : 2,
	keep_open : true
);
$tgcalls->set_stream(microphone : $audio,camera : $video);
```

### Controlling the stream

```php
$tgcalls->pause();
$tgcalls->resume();

$tgcalls->mute();
$tgcalls->unmute();

$state = $tgcalls->state();

var_dump($state->muted,$state->video_paused,$state->video_stopped,$state->presentation_paused,$state->presentation_stopped);

var_dump($tgcalls->time(TgCalls\StreamMode::CAPTURE));

var_dump($tgcalls->cpu());
```

- `pause` , `resume` , `mute` and `unmute` return `true` when the state really changed
- `time` is the number of seconds that have been played of the stream
- Every change of your state is also reported by the `Upgrade` event , this is the place to tell the other members about it

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Upgrade,function(object $event) use($client,$call) : void {
	$client->phone->editGroupCallParticipant(
		call : $call,
		participant : $client->get_input_peer('me'),
		muted : $event->muted,
		video_stopped : $event->video_stopped,
		video_paused : $event->video_paused,
		presentation_paused : $event->presentation_paused
	);
});
```

### Leaving

```php
unset($calls[$chat_id]);

$tgcalls->stop();
$tgcalls->close();

$call = $client->get_full_peer($update->message->peer_id)->call;

if(is_null($call) === false){
	$client->phone->leaveGroupCall(call : $call,source : 0);
}
```

- `stop()` ends the WebRTC connection of the call
- `close()` stops listening for the events and removes your listeners , after it the `Driver` can not be used again
- `phone.leaveGroupCall` removes you from the list of the members

### Screen sharing

The presentation is a second connection next to the main one , so it is started after `connect()`

```php
$screen = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i slides.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30
);
$tgcalls->set_stream(microphone : $audio,screen : $screen);
$params_json = $tgcalls->init_presentation();
$result = $client->phone->joinGroupCallPresentation(call : $call,params : $client->dataJSON(data : $params_json));
foreach($result->updates as $connection){
	if($connection->getClass() === 'updateGroupCallConnection' and $connection->presentation){
		$tgcalls->connect(params_json : $connection->params->data,presentation : true);
	}
}
```

> And to stop it

```php
$tgcalls->stop(presentation : true);

$client->phone->leaveGroupCallPresentation(call : $call);
```

!> `init_presentation()` before the main connection fails with `Presentation connection requires RTC connection`

### Live streams

A live stream ( RTMP ) is joined with the same steps , the difference is after `connect()` , there is no WebRTC connection and NTgCalls asks for the stream part by part , the parts are downloaded with MTProto

The update handler of the `Driver` does all of it , it only needs to know the call , so create it before you join

```php
$tgcalls = new Driver(client : $client,chat_id : $chat_id);
$handler = $tgcalls->createUpdateHandler();
$handler->calls[$chat_id] = $call;
$params_json = $tgcalls->create();
```

- The `BroadcastTimestamp` event is answered with `phone.getGroupCallStreamChannels` and `send_broadcast_timestamp`
- The `BroadcastPart` event is answered with `upload.getFile` and `send_broadcast_part`
- `connection_mode()` tells you which kind of call you are in , `RTC` , `STREAM` or `RTMP`

---

## Media sources

What you send is described by `TgCalls\AudioDescription` and `TgCalls\VideoDescription` and is given to `set_stream()`

- `set_stream` => <kbd>bool</kbd> : Sets the sources of the call

  - <kbd>StreamMode $stream_mode = StreamMode::CAPTURE</kbd> , `CAPTURE` for what you send and `PLAYBACK` for what you receive
  - <kbd>? AudioDescription $microphone = null</kbd> , the audio of the call
  - <kbd>? AudioDescription $speaker = null</kbd> , the audio of the presentation
  - <kbd>? VideoDescription $camera = null</kbd> , the video of the call
  - <kbd>? VideoDescription $screen = null</kbd> , the video of the presentation

- `TgCalls\AudioDescription` : Describes an audio source

  - <kbd>MediaSource $media_source</kbd> , where the audio comes from
  - <kbd>string $input</kbd> , the path , the command or the device , depending on the source
  - <kbd>int $sample_rate</kbd> , the sample rate of the input like `48000` or `96000`
  - <kbd>int $channel_count</kbd> , `1` for mono and `2` for stereo
  - <kbd>bool $keep_open = false</kbd> , whether to keep the source open when it reaches its end

- `TgCalls\VideoDescription` : Describes a video source

  - <kbd>MediaSource $media_source</kbd> , where the video comes from
  - <kbd>string $input</kbd> , the path , the command or the device , depending on the source
  - <kbd>int $width</kbd> , the width of the frames
  - <kbd>int $height</kbd> , the height of the frames
  - <kbd>int $fps</kbd> , the number of frames in a second
  - <kbd>bool $keep_open = false</kbd> , whether to keep the source open when it reaches its end

| `TgCalls\MediaSource` | `input` | Notes |
|------------|------------|------------|
| `FILE` | The path of a file | Raw data , `PCM 16 bit little endian` for audio and `yuv420p` frames for video |
| `SHELL` | A command | The command must write the same raw data to its output , this is the way to use `ffmpeg` |
| `DEVICE` | The `metadata` of a device | A microphone , a speaker or a camera of `tgcalls_get_media_devices()` |
| `DESKTOP` | The `metadata` of a screen | A screen of `tgcalls_get_media_devices()` |
| `EXTERNAL` | An empty string | You give the frames yourself with `send_external_frame()` or receive them with the `Frame` event |
| `FFMPEG` | - | Not supported by NTgCalls yet , it fails with `FFmpeg encoder is not yet supported` , use `SHELL` |

?> The `sample_rate` , `channel_count` , `width` , `height` and `fps` describe the raw data that the input gives , they must be the same numbers that you give to `ffmpeg`

> Converting any file to the raw formats

```bash
ffmpeg -i input.mp3 -f s16le -ac 2 -ar 48000 audio.raw

ffmpeg -i input.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 video.raw
```

!> On a server without a sound system `tgcalls_get_media_devices()` throws `Cannot connect to pulseaudio` , the `FILE` , `SHELL` and `EXTERNAL` sources do not need any device

### Sending frames yourself

```php
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(microphone : $audio);

$frame = str_repeat(chr(0),1920);

$tgcalls->send_external_frame(TgCalls\StreamDevice::MICROPHONE,$frame,new TgCalls\FrameData(absolute_capture_timestamp_ms : 0,width : 0,height : 0,rotation : 0));
```

> A frame of audio is `10` milliseconds , with `48000` Hz , `2` channels and `2` bytes for a sample it is `1920` bytes

### Receiving frames

```php
use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Frame,Event::Connection));

$tgcalls->on(Event::Frame,function(object $event) : void {
	file_put_contents('received.raw',$event->frame_data,FILE_APPEND);
});

$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(stream_mode : TgCalls\StreamMode::PLAYBACK,microphone : $audio);
```

---

## Private calls

A private call needs a key exchange and a relay of the signaling data between the two sides , `createUpdateHandler()` adds an update handler to your client that does both

!> For a private call the `chat_id` of the `Driver` is the id of the user and `create()` is called with `p2p : true`

### Calling a user

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('call')))]
function requestCall(Incoming & IsPrivate $update) : void {
	global $calls;
	$client = $update->getClient();
	$chat_id = $update->getPeerId();
	if(isset($calls[$chat_id]) === false){
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$tgcalls->create(p2p : true);
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$handler = $tgcalls->createUpdateHandler();
		$g_a_hash = $tgcalls->init_exchange();
		$protocol = $tgcalls->get_protocol();
		try {
			$client->account->updateStatus(offline : false);
			$request = $client->phone->requestCall(user_id : $client->get_input_user($chat_id),random_id : random_int(0,0x7fffffff),g_a_hash : $g_a_hash,protocol : $protocol);
			$calls[$chat_id] = $request->phone_call->id;
			$update->reply(message : '✅ Calling you...');
		} catch(Throwable){
			$handler->stop();
			$update->reply(message : '❌ The process failed !');
		}
	} else {
		$update->reply(message : '⚠️ A call has already been made to you');
	}
}
```

### Answering a call

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Update;

use Tak\Tgcalls\Driver;

#[Filter(new Update('updatePhoneCall'))]
function phoneCalls(object $update) : void {
	global $calls;
	$client = $update->getClient();
	$client->account->updateStatus(offline : false);
	switch($update->phone_call->getClass()){
		case 'phoneCallRequested':
			$chat_id = $update->phone_call->admin_id;
			if(isset($calls[$chat_id]) === false){
				$tgcalls = new Driver(client : $client,chat_id : $chat_id);
				$tgcalls->create(p2p : true);
				$audio = new TgCalls\AudioDescription(
					media_source : TgCalls\MediaSource::FILE,
					input : realpath('./audio.wav'),
					sample_rate : 96000,
					channel_count : 2,
					keep_open : true
				);
				$tgcalls->set_stream(microphone : $audio);
				$handler = $tgcalls->createUpdateHandler();
				$handler->handlePhoneCall($update);
				$calls[$chat_id] = $update->phone_call->id;
			}
			break;
		case 'phoneCallDiscarded':
			foreach($calls as $chat_id => $call_id){
				if($call_id === $update->phone_call->id){
					unset($calls[$chat_id]);
				}
			}
			break;
	}
}
```

?> Note, The handler is created after the `phoneCallRequested` update has arrived , so this first update is given to it by hand with `handlePhoneCall()` , the next ones reach it by themselves

### What the handler does

| Update or event | What is done |
|------------|------------|
| `phoneCallRequested` | `init_exchange()` with the `g_a_hash` of the caller , then `phone.acceptCall` |
| `phoneCallAccepted` | `exchange_keys()` , then `phone.confirmCall` and `connect_peer()` with the servers of the call |
| `phoneCall` | `exchange_keys()` with the fingerprint , then `connect_peer()` with the servers of the call |
| `updatePhoneCallSignalingData` | `send_signaling_data()` |
| The `Signaling` event | `phone.sendSignalingData` |
| `phoneCallDiscarded` | `stop()` and `close()` of the `Driver` , the handlers are removed |
| The `Connection` event with `FAILED` or `CLOSED` | The same as a discarded call |

- `$handler->calls` is an array of the `inputPhoneCall` of each user id
- `$handler->stop()` ends the call on your side and releases the `Driver`
- The handler only looks at the updates of the user that its `Driver` was created for

> To hang up yourself

```php
$client->phone->discardCall(peer : $handler->calls[$chat_id],duration : 0,reason : $client->phoneCallDiscardReasonHangup(),connection_id : 0);

$handler->stop();
```

### Emojis of the key

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Emojis,function(object $event) : void {
	var_dump($event->emojis);
});

var_dump($tgcalls->emojis_fingerprint());
```

> Both sides of a private call see the same emojis when the key exchange is done , in another kind of call `emojis_fingerprint()` fails with `Invalid call type`

---

## Events

```php
use Tak\Tgcalls\Driver;

use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Connection,Event::Stream));

$tgcalls->on(Event::Connection,function(object $event) : void {
	var_dump($event->state);
});

$tgcalls->on(Event::Stream,function(object $event) use($tgcalls) : void {
	$tgcalls->stop();
	$tgcalls->close();
});
```

- An event can have many listeners , each of them runs in its own coroutine so a slow listener does not hold the others
- An exception inside a listener is written to the error log and does not stop the call
- An event that is not in `enabledEvents` is never reported , its listeners are never called
- Every event object has the `chat_id` of its call

| `Tak\Tgcalls\Event` | When | Properties |
|------------|------------|------------|
| `Stream` | A source reached its end | `type` ( `StreamType` ) , `device` ( `StreamDevice` ) |
| `Upgrade` | Your media state changed | `muted` , `video_paused` , `video_stopped` , `presentation_paused` , `presentation_stopped` |
| `Connection` | The state of the connection changed | `kind` ( `ConnectionKind` ) , `state` ( `ConnectionState` ) |
| `Signaling` | A private call has data for the other side | `data` |
| `Frame` | A frame was received in the playback mode | `mode` , `device` , `ssrc` , `frame_data` , `timestamp` , `width` , `height` , `rotation` , `count` |
| `RemoteSource` | A source of another member changed | `ssrc` , `state` ( `StreamStatus` ) , `device` |
| `BroadcastTimestamp` | A live stream asks for its timestamp | - |
| `BroadcastPart` | A live stream asks for one of its parts | `segment_id` , `part_id` , `limit` , `timestamp` , `quality_update` , `channel_id` , `quality` |
| `Emojis` | The key of a private call is ready | `emojis` |
| `Participants` | The members of some sources are needed | `ssrcs` |
| `OutboundBlock` | A conference call has a block to broadcast | `block` |
| `SubchainRequest` | A conference call asks for the blocks of a subchain | `subchain` , `height` , `limit` |

?> Note, `createUpdateHandler()` already listens to `Connection` , `Signaling` , `BroadcastTimestamp` and `BroadcastPart` , you can add your own listeners next to it

---

## Methods

The `Driver` forwards every method that it does not have to the native `TgcallsClient` , so all of these are called on the same object

### Driver

- `create` => <kbd>string</kbd> : Creates the call and returns the parameters of your side as JSON

  - <kbd>bool $p2p = false</kbd> , `true` for a private call

- `connect` => <kbd>bool</kbd> : Connects with the parameters that Telegram returned

  - <kbd>string $params_json</kbd> , the `data` of the `params` of `updateGroupCallConnection`
  - <kbd>bool $presentation = false</kbd> , whether it is the connection of the presentation

- `set_stream` => <kbd>bool</kbd> : Sets the [sources](en/phptgcalls.md#Media-sources) of the call

- `get_dh_config` => <kbd>TgCalls\DhConfig</kbd> : Fetches `messages.getDhConfig` and wraps it

- `init_exchange` => <kbd>string</kbd> : Starts the key exchange , returns `g_a_hash` for the caller and `g_b` for the receiver

  - <kbd>? string $g_a_hash = null</kbd> , the `g_a_hash` of the caller when you are the receiver

- `get_protocol` => <kbd>object</kbd> : Returns the `phoneCallProtocol` that the native side supports

- `createUpdateHandler` => <kbd>HandleUpdates</kbd> : Adds the update handler of private calls and live streams

- `on` => <kbd>void</kbd> : Adds a listener for an event

  - <kbd>Event $event</kbd> , the event
  - <kbd>callable $callback</kbd> , the function that receives the event object

- `stop` => <kbd>bool</kbd> : Ends the call

  - <kbd>bool $presentation = false</kbd> , only end the presentation

- `close` => <kbd>void</kbd> : Stops listening for the events and removes the listeners

- `pause` , `resume` , `mute` , `unmute` => <kbd>bool</kbd> : Control the stream

- `state` => <kbd>TgCalls\MediaState</kbd> : The current media state

- `time` => <kbd>int</kbd> : The position of the stream in seconds

  - <kbd>StreamMode $stream_mode</kbd> , `CAPTURE` or `PLAYBACK`

- `cpu` => <kbd>float</kbd> : The CPU usage of the native side

- `calls` => <kbd>array</kbd> : The list of `TgCalls\CallInfo` with `chat_id` , `capture` and `playback`

- `call_type` => <kbd>TgCalls\CallType</kbd> : `GROUP` , `OUTGOING` , `INCOMING` , `P2P` or `CONFERENCE`

- `connection_mode` => <kbd>TgCalls\ConnectionMode</kbd> : `NONE` , `RTC` , `STREAM` or `RTMP`

- `emojis_fingerprint` => <kbd>string</kbd> : The emojis of the key of a private call

### Lower level

> These are used by the update handler , you only need them when you write the flow yourself

| Method | Return | Description |
|------------|------------|------------|
| `exchange_keys(string $g_a_or_b,? int $fingerprint = null)` | `TgCalls\AuthParams` | Completes the key exchange |
| `skip_exchange(string $encryption_key,bool $is_outgoing)` | `bool` | Uses a key that is already known |
| `connect_peer(array $servers,array $protocol_versions,bool $p2p_allowed,? string $custom_parameters = null)` | `bool` | Connects a private call to its servers |
| `send_signaling_data(string $data)` | `bool` | Gives the signaling data of the other side |
| `init_presentation()` | `string` | Returns the parameters of the presentation |
| `send_external_frame(StreamDevice $device,string $frame,FrameData $frame_data)` | `bool` | Sends a raw frame |
| `add_incoming_video(string $endpoint,array $ssrc_groups,int $user_id = 0)` | `int` | Starts receiving the video of a member |
| `remove_incoming_video(string $endpoint)` | `bool` | Stops receiving the video of a member |
| `update_audio_ssrc_mappings(array $mappings)` | `bool` | Says which audio source belongs to which user |
| `send_broadcast_timestamp(int $timestamp)` | `bool` | Answers the `BroadcastTimestamp` event |
| `send_broadcast_part(int $segment_id,int $part_id,MediaSegmentStatus $status,bool $quality_update,string $frame)` | `bool` | Answers the `BroadcastPart` event |
| `init_conference(int $user_id,? string $last_block = null)` | `TgCalls\ConferenceJoinParams` | Prepares joining an encrypted conference call |
| `apply_blocks(int $subchain,int $next_offset,array $blocks,bool $from_short_poll = false)` | `bool` | Applies the blocks of a conference call |
| `finish_subchain_request(int $subchain)` | `bool` | Finishes a `SubchainRequest` event |

?> Note, `Tak\Tgcalls\parse_connections()` turns the `connections` of a `phoneCall` into the array of `TgCalls\RtcServer` that `connect_peer()` needs

### Functions

| Function | Return | Description |
|------------|------------|------------|
| `tgcalls_get_version()` | `string` | The version of NTgCalls |
| `tgcalls_ping()` | `string` | Checks that NTgCalls answers |
| `tgcalls_get_protocol()` | `array` | `min_layer` , `max_layer` , `udp_p2p` , `udp_reflector` and `library_versions` |
| `tgcalls_get_media_devices()` | `array` | The devices of `microphone` , `speaker` , `camera` and `screen` , each with `name` and `metadata` |
| `tgcalls_set_log_level(int $mask)` | `void` | Chooses which logs of the native side are printed |
| `tgcalls_enable_glib_loop(bool $enable)` | `bool` | Turns the GLib main loop of NTgCalls on or off |

> The stubs of all of the native classes and functions are in [`stubs/tgcalls.php`](https://github.com/TakNone/phptgcalls/blob/main/stubs/tgcalls.php) , give this file to your editor to have autocomplete

---

## Enumerations

All of them are in the `TgCalls` namespace

| Enum | Cases |
|------------|------------|
| `MediaSource` | `FILE` , `SHELL` , `FFMPEG` , `DEVICE` , `DESKTOP` , `EXTERNAL` |
| `StreamMode` | `CAPTURE` , `PLAYBACK` |
| `StreamDevice` | `MICROPHONE` , `SPEAKER` , `CAMERA` , `SCREEN` |
| `StreamType` | `AUDIO` , `VIDEO` |
| `StreamStatus` | `ACTIVE` , `PAUSED` , `IDLING` |
| `ConnectionState` | `CONNECTING` , `CONNECTED` , `FAILED` , `TIMEOUT` , `CLOSED` |
| `ConnectionKind` | `NORMAL` , `PRESENTATION` |
| `ConnectionMode` | `NONE` , `RTC` , `STREAM` , `RTMP` |
| `CallType` | `GROUP` , `OUTGOING` , `INCOMING` , `P2P` , `CONFERENCE` |
| `MediaSegmentQuality` | `NONE` , `THUMBNAIL` , `MEDIUM` , `FULL` |
| `MediaSegmentStatus` | `NOT_READY` , `RESYNC_NEEDED` , `DOWNLOADING` , `SUCCESS` |
| `LogLevel` | `DEBUG` = `1` , `INFO` = `2` , `WARNING` = `4` , `ERROR` = `8` |
| `LogSource` | `WEBRTC_LOG` = `1` , `SELF_LOG` = `2` |

---

## Logs

The native side is silent by default , give a mask of `TgCalls\LogLevel` to see its logs on `stderr`

```php
use TgCalls\LogLevel;

tgcalls_set_log_level(LogLevel::ERROR->value | LogLevel::WARNING->value);

tgcalls_set_log_level(0);
```

```text
[TgCalls ERROR] response_payload.cpp:32 | Transport not found
[TgCalls WARN] ntgcalls.cpp:381 | Call -1001234567890 not found, already removed
```

---

## Errors

Every failure of the native side is thrown as an `Exception` , its message is the reason and its code is one of the values of `TgCalls\ErrorCode`

```php
use TgCalls\ErrorCode;

try {
	$tgcalls->set_stream(microphone : $audio);
} catch(Exception $error){
	if(ErrorCode::tryFrom($error->getCode()) === ErrorCode::FILE_ERROR):
		/* The file of the source can not be opened */
	endif;
}
```

| Code | `TgCalls\ErrorCode` | Meaning |
|------------|------------|------------|
| `-1` | `UNKNOWN` | An error that NTgCalls does not classify |
| `-2` | `NULL_POINTER` | The native instance is gone |
| `-100` | `RTC` | A WebRTC error |
| `-101` | `SDP_PARSE` | The parameters can not be parsed |
| `-102` | `TRANSPORT_PARSE` | The parameters of Telegram do not have a transport |
| `-103` | `RTMP_STREAMING_UNSUPPORTED` | It can not be done in a live stream |
| `-200` | `CONNECTION` | A connection error |
| `-201` | `CONNECTION_NOT_FOUND` | `create()` has not been called or the call is already stopped |
| `-202` | `CONNECTION_ERROR` | Like calling `create()` twice or asking something that does not fit the kind of the call |
| `-203` | `CRYPTO_ERROR` | The key exchange failed |
| `-204` | `TELEGRAM_SERVER_ERROR` | The servers of the call have a problem |
| `-205` | `RTC_CONNECTION_NEEDED` | The main connection is needed first |
| `-206` | `INVALID_PARAMS` | Wrong arguments |
| `-300` | `SIGNALING` | A signaling error |
| `-301` | `SIGNALING_ERROR` | The signaling data is not valid |
| `-302` | `SIGNALING_UNSUPPORTED` | The protocol version of the signaling is not supported |
| `-400` | `MEDIA` | A media error |
| `-401` | `FILE_ERROR` | The file of a `FILE` source can not be opened |
| `-402` | `FFMPEG_ERROR` | The `FFMPEG` source is used |
| `-403` | `SHELL_ERROR` | The command of a `SHELL` source can not be started |
| `-404` | `MEDIA_DEVICE_ERROR` | The device can not be used |

> The `Driver` itself throws these when it is created

| Exception | Message | What to do |
|------------|------------|------------|
| `InvalidArgumentException` | `Client is not connected` | Create the `Driver` after `$client->start()` or `$client->connect()` , inside your handlers the client is always connected |
| `RuntimeException` | `The phptgcalls extension is not loaded` | Run the installer and check `php -m` |
| `RuntimeException` | `The phptgcalls extension is outdated , rebuild it with the installer` | Run the installer again after updating the package |

---

## Problems

| Message | Reason | What to do |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | The development files of PHP are missing | Install `php-dev` or `php-devel` |
| `Download failed ! HTTP Status : 404` | NTgCalls has no release with this version for your platform | Check `NTGCALLS_VERSION` |
| `Unsupported target architecture` | NTgCalls has no prebuilt library for your platform | Use one of the platforms of the [requirements](en/phptgcalls.md#Requirements) |
| `libntgcalls.so: cannot open shared object file` | The library is not next to `phptgcalls.so` | Copy it into the directory that `php-config --extension-dir` shows |
| `extension is not loaded. Check your configuration` | The line went to the `php.ini` of another PHP | Compare `php --ini` with the PHP that runs your scripts |
| `Cannot connect to pulseaudio` | The server has no sound system | Do not use the devices , use `FILE` , `SHELL` or `EXTERNAL` |
| You joined but nobody hears anything | The numbers of the description are not the numbers of the raw data | Give the same `sample_rate` and `channel_count` to `ffmpeg` and to `AudioDescription` |
| The script does not exit after the call | A `Driver` is still listening | Call `close()` on every `Driver` |

---

## Examples

- [groupCalls.php](https://github.com/TakNone/phptgcalls/blob/main/example/groupCalls.php) , a bot with `/join` , `/play` , `/state` , `/pause` , `/resume` , `/mute` , `/unmute` and `/leave`
- [peerCall.php](https://github.com/TakNone/phptgcalls/blob/main/example/peerCall.php) , a bot that calls you with `/call` and answers when you call it

> You can ask your questions in the [PhpTgCalls chat](https://t.me/phptgcalls)
