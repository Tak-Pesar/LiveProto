# PhpTgCalls

> <mark>PhpTgCalls</mark> 是为 <mark>LiveProto</mark> 带来 Telegram 语音聊天、直播和私人通话功能的插件，它是一个 PHP 库，构建在用 Rust 编写的原生扩展之上，该扩展封装了 [NTgCalls](https://github.com/pytgcalls/ntgcalls)

---

## 工作原理 :id=how-it-works

Telegram 的通话分为两部分：通过 MTProto 传输的信令（signaling）和通过 WebRTC 传输的媒体，两个库各负责其中一部分

| LiveProto | PhpTgCalls |
|------------|------------|
| MTProto 连接与授权 | WebRTC 连接与媒体 |
| `phone.joinGroupCall` , `phone.requestCall` , `phone.acceptCall` ... | `create` , `connect` , `connect_peer` |
| `messages.getDhConfig` | `init_exchange` , `exchange_keys` |
| `phone.sendSignalingData` 和 `updatePhoneCallSignalingData` | `send_signaling_data` 和 `Signaling` 事件 |
| 用 `upload.getFile` 获取直播的各个分片 | `send_broadcast_part` |

插件本身由三层组成

- `Tak\Tgcalls\Driver`，你直接使用的 PHP 类，它持有你的 LiveProto 客户端
- `phptgcalls` 扩展，Rust 编写的桥接层，向 PHP 添加 `TgcallsClient` , `TgcallsEvents` 以及 `TgCalls\...` 系列类
- `NTgCalls`，负责编码并发送音频和视频的 C++ 核心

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

?> 原生层的事件通过一个文件描述符送达，它由 [Asyncio](https://github.com/TakNone/Asyncio) 的事件循环监听，所以通话永远不会阻塞你的客户端，一个进程中可以同时运行多个通话

---

## 环境要求 :id=requirements

- `Linux`（`x86_64` 或 `arm64`）或 `macOS`（`arm64` 或 `x86_64`）
- PHP `8.4` 或更高版本及其开发文件，`php-config` 命令必须可用
- `Composer` v2
- `Rust` `1.96.0` 或更高版本以及 `Clang`，缺少时安装脚本会自动安装
- 构建时需要能访问 `github.com`，预编译的 `NTgCalls` 库会从它的 releases 下载
- `ffmpeg`，仅在你要推送的内容不是原始音频或原始视频时需要

!> 桥接层通过一对 Unix socket 发送事件，因此不能在原生 Windows 上构建，在 Windows 上请使用 `WSL` 或 `Docker`

---

## 安装 :id=installation

### Composer

> 在你的项目中安装这个库

```bash
composer require taknone/phptgcalls
```

> 然后构建并启用原生扩展

```bash
cd vendor/taknone/phptgcalls/ext

sudo bash install.sh
```

!> Composer 只会在包是根包（root package）时运行它的安装脚本，所以执行 `composer require` 之后扩展不会自动构建，第二步是必需的

安装脚本会自动完成以下步骤

- 找不到 `clang` 时，用 `apt-get` , `pacman` , `dnf` 或 `Homebrew` 安装 `Clang` 和 `LLVM`
- 找不到 `cargo` 时，用 `rustup` 安装 `Rust`，否则更新工具链
- 以 release 模式构建扩展，构建过程中会把 `NTgCalls` `v3.0.7` 下载到 `ext/ntgcalls`
- 把 `phptgcalls.so` 和 `libntgcalls.so` 复制到 PHP 的扩展目录（macOS 上为 `.dylib`）
- 把 `extension=phptgcalls.so` 添加到已加载的 `php.ini` 中，如果 PHP 没有 `php.ini` 则创建一个
- 输出扩展的版本，以表明它已被加载

?> 注意：`libntgcalls.so` 会在 `phptgcalls.so` 旁边查找，移动其中一个时请把另一个也一起移动

!> PHP 库和原生扩展是一起发布的，每次更新这个包之后都要重新运行安装脚本，否则 `Driver` 会抛出 `The phptgcalls extension is outdated , rebuild it with the installer`

### 使用其他版本的 NTgCalls :id=another-version-of-ntgcalls

> 设置 `NTGCALLS_VERSION` 即可针对其他 release 构建

```bash
rm -rf ntgcalls

sudo NTGCALLS_VERSION=v3.0.7 bash install.sh
```

?> 注意：只有在 `ext/ntgcalls` 目录中没有这个库时才会下载，所以要先删除该目录

### 从源码安装 :id=from-source

> 克隆仓库并安装依赖，这时这个包就是根包，所以 Composer 会在安装完成后运行安装脚本

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls

composer install
```

### 仅安装扩展 :id=extension-only

> 当你只需要原生扩展时

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls/ext

sudo bash install.sh
```

### 检查 :id=checking

```bash
php -m | grep phptgcalls

php --ri phptgcalls

php -r "print('Version : '.PHP_TGCALLS_VERSION.PHP_EOL);"
```

> 或者在你的脚本内部检查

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

## 快速开始 :id=quick-start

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

- 类型：`Tak\Liveproto\Network\Client` <kbd style="color : red">必填</kbd>

你的 LiveProto 客户端，在创建 `Driver` 之前它必须已经连接，否则会抛出 `Client is not connected`

#### ChatId

- 类型：`Int` <kbd style="color : red">必填</kbd>

群组通话时是群组或频道的 id，私人通话时是用户的 id，每个聊天都有自己的 `Driver`

#### EnabledEvents

- 类型：`Array | Null` <kbd>可选</kbd>
- 默认值：`Null`

原生层需要上报的[事件](zh/phptgcalls.md#Events)列表，为 `Null` 时启用全部事件

?> 注意：只启用你要监听的事件，在繁忙的通话中 `Frame` 事件的开销很大

</details>

!> `Driver` 在监听事件期间会让事件循环保持运行，通话结束后务必调用 `close()`

---

## 群组通话 :id=group-calls

加入语音聊天始终是以下几个步骤

- `create()` 生成你这一端的 WebRTC 参数，格式为 JSON 字符串
- `set_stream()` 说明你要发送什么
- `phone.joinGroupCall` 把你的参数发送给 Telegram，并在 `updateGroupCallConnection` 中返回服务器的参数
- `connect()` 把这些参数交给原生层，推流随即开始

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

!> `create()` 必须在 `set_stream()` 之前调用，并且每个 `Driver` 只能调用一次，顺序颠倒会以 `Connection with chat id "..." not found` 失败

### 更换流 :id=changing-the-stream

只要你还在通话中，随时可以再次调用 `set_stream()`，新的媒体源会替换旧的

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

### 控制流 :id=controlling-the-stream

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

- `pause` , `resume` , `mute` 和 `unmute` 在状态确实发生变化时返回 `true`
- `time` 是流已经播放的秒数
- 你的每一次状态变化也会通过 `Upgrade` 事件上报，应该在这里把变化通知给其他成员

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

### 离开 :id=leaving

```php
unset($calls[$chat_id]);

$tgcalls->stop();
$tgcalls->close();

$call = $client->get_full_peer($update->message->peer_id)->call;

if(is_null($call) === false){
	$client->phone->leaveGroupCall(call : $call,source : 0);
}
```

- `stop()` 结束通话的 WebRTC 连接
- `close()` 停止监听事件并移除你的监听器，之后这个 `Driver` 就不能再使用了
- `phone.leaveGroupCall` 把你从成员列表中移除

### 屏幕共享 :id=screen-sharing

presentation（演示）是主连接之外的第二条连接，所以要在 `connect()` 之后启动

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

> 停止它的方法

```php
$tgcalls->stop(presentation : true);

$client->phone->leaveGroupCallPresentation(call : $call);
```

!> 在主连接之前调用 `init_presentation()` 会以 `Presentation connection requires RTC connection` 失败

### 直播 :id=live-streams

加入直播（RTMP）的步骤相同，区别出现在 `connect()` 之后：这里没有 WebRTC 连接，NTgCalls 会逐个分片地请求流，这些分片通过 MTProto 下载

`Driver` 的更新处理器会完成这一切，它只需要知道是哪个通话，所以请在加入之前创建它

```php
$tgcalls = new Driver(client : $client,chat_id : $chat_id);
$handler = $tgcalls->createUpdateHandler();
$handler->calls[$chat_id] = $call;
$params_json = $tgcalls->create();
```

- `BroadcastTimestamp` 事件用 `phone.getGroupCallStreamChannels` 和 `send_broadcast_timestamp` 来应答
- `BroadcastPart` 事件用 `upload.getFile` 和 `send_broadcast_part` 来应答
- `connection_mode()` 告诉你当前处于哪种通话：`RTC` , `STREAM` 或 `RTMP`

---

## 媒体源 :id=media-sources

你要发送的内容由 `TgCalls\AudioDescription` 和 `TgCalls\VideoDescription` 描述，并传给 `set_stream()`

- `set_stream` => <kbd>bool</kbd> : 设置通话的媒体源

  - <kbd>StreamMode $stream_mode = StreamMode::CAPTURE</kbd> , `CAPTURE` 表示你发送的内容，`PLAYBACK` 表示你接收的内容
  - <kbd>? AudioDescription $microphone = null</kbd> , 通话的音频
  - <kbd>? AudioDescription $speaker = null</kbd> , presentation 的音频
  - <kbd>? VideoDescription $camera = null</kbd> , 通话的视频
  - <kbd>? VideoDescription $screen = null</kbd> , presentation 的视频

- `TgCalls\AudioDescription` : 描述一个音频源

  - <kbd>MediaSource $media_source</kbd> , 音频的来源
  - <kbd>string $input</kbd> , 路径、命令或设备，取决于媒体源的类型
  - <kbd>int $sample_rate</kbd> , 输入的采样率，例如 `48000` 或 `96000`
  - <kbd>int $channel_count</kbd> , `1` 表示单声道，`2` 表示立体声
  - <kbd>bool $keep_open = false</kbd> , 媒体源到达末尾后是否保持打开

- `TgCalls\VideoDescription` : 描述一个视频源

  - <kbd>MediaSource $media_source</kbd> , 视频的来源
  - <kbd>string $input</kbd> , 路径、命令或设备，取决于媒体源的类型
  - <kbd>int $width</kbd> , 帧的宽度
  - <kbd>int $height</kbd> , 帧的高度
  - <kbd>int $fps</kbd> , 每秒的帧数
  - <kbd>bool $keep_open = false</kbd> , 媒体源到达末尾后是否保持打开

| `TgCalls\MediaSource` | `input` | 说明 |
|------------|------------|------------|
| `FILE` | 文件路径 | 原始数据，音频为 `PCM 16 bit little endian`，视频为 `yuv420p` 帧 |
| `SHELL` | 一条命令 | 该命令必须把同样的原始数据写到它的输出，这就是使用 `ffmpeg` 的方式 |
| `DEVICE` | 设备的 `metadata` | `tgcalls_get_media_devices()` 返回的麦克风、扬声器或摄像头 |
| `DESKTOP` | 屏幕的 `metadata` | `tgcalls_get_media_devices()` 返回的屏幕 |
| `EXTERNAL` | 空字符串 | 你自己用 `send_external_frame()` 提供帧，或通过 `Frame` 事件接收帧 |
| `FFMPEG` | - | NTgCalls 尚未支持，会以 `FFmpeg encoder is not yet supported` 失败，请使用 `SHELL` |

?> `sample_rate` , `channel_count` , `width` , `height` 和 `fps` 描述的是输入所提供的原始数据，它们必须与你传给 `ffmpeg` 的数值相同

> 把任意文件转换为原始格式

```bash
ffmpeg -i input.mp3 -f s16le -ac 2 -ar 48000 audio.raw

ffmpeg -i input.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 video.raw
```

!> 在没有声音系统的服务器上，`tgcalls_get_media_devices()` 会抛出 `Cannot connect to pulseaudio`，而 `FILE` , `SHELL` 和 `EXTERNAL` 媒体源不需要任何设备

### 自己发送帧 :id=sending-frames-yourself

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

> 一帧音频是 `10` 毫秒，在 `48000` Hz、`2` 声道、每个采样 `2` 字节的情况下就是 `1920` 字节

### 接收帧 :id=receiving-frames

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

## 私人通话 :id=private-calls

私人通话需要密钥交换，并在双方之间中转信令数据，`createUpdateHandler()` 会给你的客户端添加一个更新处理器来完成这两件事

!> 对于私人通话，`Driver` 的 `chat_id` 是用户的 id，并且调用 `create()` 时要传 `p2p : true`

### 呼叫用户 :id=calling-a-user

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

### 接听来电 :id=answering-a-call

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

?> 注意：处理器是在 `phoneCallRequested` 更新到达之后才创建的，所以这第一条更新要用 `handlePhoneCall()` 手动交给它，后续的更新会自动到达它

### 处理器做了什么 :id=what-the-handler-does

| 更新或事件 | 执行的操作 |
|------------|------------|
| `phoneCallRequested` | 用呼叫方的 `g_a_hash` 调用 `init_exchange()`，然后 `phone.acceptCall` |
| `phoneCallAccepted` | `exchange_keys()`，然后 `phone.confirmCall`，并用通话的服务器调用 `connect_peer()` |
| `phoneCall` | 带上 fingerprint 调用 `exchange_keys()`，然后用通话的服务器调用 `connect_peer()` |
| `updatePhoneCallSignalingData` | `send_signaling_data()` |
| `Signaling` 事件 | `phone.sendSignalingData` |
| `phoneCallDiscarded` | 对 `Driver` 调用 `stop()` 和 `close()`，处理器被移除 |
| 状态为 `FAILED` 或 `CLOSED` 的 `Connection` 事件 | 与通话被挂断（discarded）时相同 |

- `$handler->calls` 是一个数组，保存每个用户 id 对应的 `inputPhoneCall`
- `$handler->stop()` 结束你这一端的通话并释放 `Driver`
- 处理器只关注创建其 `Driver` 时所针对的那个用户的更新

> 自己挂断通话

```php
$client->phone->discardCall(peer : $handler->calls[$chat_id],duration : 0,reason : $client->phoneCallDiscardReasonHangup(),connection_id : 0);

$handler->stop();
```

### 密钥的 emoji :id=emojis-of-the-key

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Emojis,function(object $event) : void {
	var_dump($event->emojis);
});

var_dump($tgcalls->emojis_fingerprint());
```

> 密钥交换完成后，私人通话的双方会看到相同的 emoji，在其他类型的通话中 `emojis_fingerprint()` 会以 `Invalid call type` 失败

---

## 事件 :id=events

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

- 一个事件可以有多个监听器，每个监听器都在自己的协程中运行，所以缓慢的监听器不会拖住其他监听器
- 监听器内部的异常会写入错误日志，不会中断通话
- 不在 `enabledEvents` 中的事件永远不会上报，它的监听器也永远不会被调用
- 每个事件对象都带有所属通话的 `chat_id`

| `Tak\Tgcalls\Event` | 触发时机 | 属性 |
|------------|------------|------------|
| `Stream` | 某个媒体源播放到末尾 | `type` ( `StreamType` ) , `device` ( `StreamDevice` ) |
| `Upgrade` | 你的媒体状态发生变化 | `muted` , `video_paused` , `video_stopped` , `presentation_paused` , `presentation_stopped` |
| `Connection` | 连接状态发生变化 | `kind` ( `ConnectionKind` ) , `state` ( `ConnectionState` ) |
| `Signaling` | 私人通话有数据要发给对方 | `data` |
| `Frame` | 在 playback 模式下收到一帧 | `mode` , `device` , `ssrc` , `frame_data` , `timestamp` , `width` , `height` , `rotation` , `count` |
| `RemoteSource` | 其他成员的某个媒体源发生变化 | `ssrc` , `state` ( `StreamStatus` ) , `device` |
| `BroadcastTimestamp` | 直播请求它的时间戳 | - |
| `BroadcastPart` | 直播请求它的某个分片 | `segment_id` , `part_id` , `limit` , `timestamp` , `quality_update` , `channel_id` , `quality` |
| `Emojis` | 私人通话的密钥已就绪 | `emojis` |
| `Participants` | 需要某些媒体源对应的成员 | `ssrcs` |
| `OutboundBlock` | conference 通话有一个 block 需要广播 | `block` |
| `SubchainRequest` | conference 通话请求某个 subchain 的 block | `subchain` , `height` , `limit` |

?> 注意：`createUpdateHandler()` 已经监听了 `Connection` , `Signaling` , `BroadcastTimestamp` 和 `BroadcastPart`，你可以在它之外再添加自己的监听器

---

## 方法 :id=methods

`Driver` 会把自己没有的方法全部转发给原生的 `TgcallsClient`，所以下面这些都在同一个对象上调用

### Driver

- `create` => <kbd>string</kbd> : 创建通话并以 JSON 形式返回你这一端的参数

  - <kbd>bool $p2p = false</kbd> , 私人通话时为 `true`

- `connect` => <kbd>bool</kbd> : 使用 Telegram 返回的参数进行连接

  - <kbd>string $params_json</kbd> , `updateGroupCallConnection` 的 `params` 中的 `data`
  - <kbd>bool $presentation = false</kbd> , 是否为 presentation 的连接

- `set_stream` => <kbd>bool</kbd> : 设置通话的[媒体源](zh/phptgcalls.md#Media-sources)

- `get_dh_config` => <kbd>TgCalls\DhConfig</kbd> : 获取 `messages.getDhConfig` 并对其进行封装

- `init_exchange` => <kbd>string</kbd> : 开始密钥交换，对呼叫方返回 `g_a_hash`，对接听方返回 `g_b`

  - <kbd>? string $g_a_hash = null</kbd> , 当你是接听方时，传入呼叫方的 `g_a_hash`

- `get_protocol` => <kbd>object</kbd> : 返回原生层支持的 `phoneCallProtocol`

- `createUpdateHandler` => <kbd>HandleUpdates</kbd> : 添加用于私人通话和直播的更新处理器

- `on` => <kbd>void</kbd> : 为某个事件添加监听器

  - <kbd>Event $event</kbd> , 事件
  - <kbd>callable $callback</kbd> , 接收事件对象的函数

- `stop` => <kbd>bool</kbd> : 结束通话

  - <kbd>bool $presentation = false</kbd> , 只结束 presentation

- `close` => <kbd>void</kbd> : 停止监听事件并移除监听器

- `pause` , `resume` , `mute` , `unmute` => <kbd>bool</kbd> : 控制流

- `state` => <kbd>TgCalls\MediaState</kbd> : 当前的媒体状态

- `time` => <kbd>int</kbd> : 流的当前位置，单位为秒

  - <kbd>StreamMode $stream_mode</kbd> , `CAPTURE` 或 `PLAYBACK`

- `cpu` => <kbd>float</kbd> : 原生层的 CPU 使用率

- `calls` => <kbd>array</kbd> : `TgCalls\CallInfo` 列表，包含 `chat_id` , `capture` 和 `playback`

- `call_type` => <kbd>TgCalls\CallType</kbd> : `GROUP` , `OUTGOING` , `INCOMING` , `P2P` 或 `CONFERENCE`

- `connection_mode` => <kbd>TgCalls\ConnectionMode</kbd> : `NONE` , `RTC` , `STREAM` 或 `RTMP`

- `emojis_fingerprint` => <kbd>string</kbd> : 私人通话密钥的 emoji

### 更底层的方法 :id=lower-level

> 这些方法由更新处理器使用，只有在你自己编写整个流程时才需要它们

| 方法 | 返回值 | 说明 |
|------------|------------|------------|
| `exchange_keys(string $g_a_or_b,? int $fingerprint = null)` | `TgCalls\AuthParams` | 完成密钥交换 |
| `skip_exchange(string $encryption_key,bool $is_outgoing)` | `bool` | 使用一个已知的密钥 |
| `connect_peer(array $servers,array $protocol_versions,bool $p2p_allowed,? string $custom_parameters = null)` | `bool` | 把私人通话连接到它的服务器 |
| `send_signaling_data(string $data)` | `bool` | 传入对方的信令数据 |
| `init_presentation()` | `string` | 返回 presentation 的参数 |
| `send_external_frame(StreamDevice $device,string $frame,FrameData $frame_data)` | `bool` | 发送一个原始帧 |
| `add_incoming_video(string $endpoint,array $ssrc_groups,int $user_id = 0)` | `int` | 开始接收某个成员的视频 |
| `remove_incoming_video(string $endpoint)` | `bool` | 停止接收某个成员的视频 |
| `update_audio_ssrc_mappings(array $mappings)` | `bool` | 指明哪个音频源属于哪个用户 |
| `send_broadcast_timestamp(int $timestamp)` | `bool` | 应答 `BroadcastTimestamp` 事件 |
| `send_broadcast_part(int $segment_id,int $part_id,MediaSegmentStatus $status,bool $quality_update,string $frame)` | `bool` | 应答 `BroadcastPart` 事件 |
| `init_conference(int $user_id,? string $last_block = null)` | `TgCalls\ConferenceJoinParams` | 为加入加密的 conference 通话做准备 |
| `apply_blocks(int $subchain,int $next_offset,array $blocks,bool $from_short_poll = false)` | `bool` | 应用 conference 通话的 block |
| `finish_subchain_request(int $subchain)` | `bool` | 结束一个 `SubchainRequest` 事件 |

?> 注意：`Tak\Tgcalls\parse_connections()` 会把 `phoneCall` 的 `connections` 转换成 `connect_peer()` 所需的 `TgCalls\RtcServer` 数组

### 函数 :id=functions

| 函数 | 返回值 | 说明 |
|------------|------------|------------|
| `tgcalls_get_version()` | `string` | NTgCalls 的版本 |
| `tgcalls_ping()` | `string` | 检查 NTgCalls 是否有响应 |
| `tgcalls_get_protocol()` | `array` | `min_layer` , `max_layer` , `udp_p2p` , `udp_reflector` 和 `library_versions` |
| `tgcalls_get_media_devices()` | `array` | `microphone` , `speaker` , `camera` 和 `screen` 的设备，每个都带有 `name` 和 `metadata` |
| `tgcalls_set_log_level(int $mask)` | `void` | 选择输出原生层的哪些日志 |
| `tgcalls_enable_glib_loop(bool $enable)` | `bool` | 打开或关闭 NTgCalls 的 GLib 主循环 |

> 所有原生类和函数的 stub 都在 [`stubs/tgcalls.php`](https://github.com/TakNone/phptgcalls/blob/main/stubs/tgcalls.php) 中，把这个文件交给你的编辑器就可以获得自动补全

---

## 枚举 :id=enumerations

它们全部位于 `TgCalls` 命名空间中

| 枚举 | 枚举值 |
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

## 日志 :id=logs

原生层默认不输出任何内容，传入一个 `TgCalls\LogLevel` 的掩码即可在 `stderr` 上看到它的日志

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

## 错误 :id=errors

原生层的每一次失败都会以 `Exception` 的形式抛出，它的 message 是原因，code 是 `TgCalls\ErrorCode` 的值之一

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

| 代码 | `TgCalls\ErrorCode` | 含义 |
|------------|------------|------------|
| `-1` | `UNKNOWN` | NTgCalls 未归类的错误 |
| `-2` | `NULL_POINTER` | 原生实例已不存在 |
| `-100` | `RTC` | WebRTC 错误 |
| `-101` | `SDP_PARSE` | 参数无法解析 |
| `-102` | `TRANSPORT_PARSE` | Telegram 返回的参数中没有 transport |
| `-103` | `RTMP_STREAMING_UNSUPPORTED` | 在直播中无法执行该操作 |
| `-200` | `CONNECTION` | 连接错误 |
| `-201` | `CONNECTION_NOT_FOUND` | 还没有调用 `create()`，或者通话已经停止 |
| `-202` | `CONNECTION_ERROR` | 例如调用了两次 `create()`，或者请求了与通话类型不符的操作 |
| `-203` | `CRYPTO_ERROR` | 密钥交换失败 |
| `-204` | `TELEGRAM_SERVER_ERROR` | 通话的服务器出现问题 |
| `-205` | `RTC_CONNECTION_NEEDED` | 需要先建立主连接 |
| `-206` | `INVALID_PARAMS` | 参数错误 |
| `-300` | `SIGNALING` | 信令错误 |
| `-301` | `SIGNALING_ERROR` | 信令数据无效 |
| `-302` | `SIGNALING_UNSUPPORTED` | 不支持该信令协议版本 |
| `-400` | `MEDIA` | 媒体错误 |
| `-401` | `FILE_ERROR` | `FILE` 媒体源的文件无法打开 |
| `-402` | `FFMPEG_ERROR` | 使用了 `FFMPEG` 媒体源 |
| `-403` | `SHELL_ERROR` | `SHELL` 媒体源的命令无法启动 |
| `-404` | `MEDIA_DEVICE_ERROR` | 设备无法使用 |

> `Driver` 自身在创建时会抛出以下异常

| 异常 | 提示信息 | 解决办法 |
|------------|------------|------------|
| `InvalidArgumentException` | `Client is not connected` | 在 `$client->start()` 或 `$client->connect()` 之后再创建 `Driver`，在你的处理器内部客户端始终是已连接的 |
| `RuntimeException` | `The phptgcalls extension is not loaded` | 运行安装脚本并检查 `php -m` |
| `RuntimeException` | `The phptgcalls extension is outdated , rebuild it with the installer` | 更新包之后重新运行安装脚本 |

---

## 常见问题 :id=problems

| 提示信息 | 原因 | 解决办法 |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | 缺少 PHP 的开发文件 | 安装 `php-dev` 或 `php-devel` |
| `Download failed ! HTTP Status : 404` | NTgCalls 没有适用于你平台的该版本 release | 检查 `NTGCALLS_VERSION` |
| `Unsupported target architecture` | NTgCalls 没有适用于你平台的预编译库 | 使用[环境要求](zh/phptgcalls.md#Requirements)中列出的平台之一 |
| `libntgcalls.so: cannot open shared object file` | 这个库不在 `phptgcalls.so` 旁边 | 把它复制到 `php-config --extension-dir` 显示的目录中 |
| `extension is not loaded. Check your configuration` | 那一行被写进了另一个 PHP 的 `php.ini` | 对比 `php --ini` 与实际运行你脚本的 PHP |
| `Cannot connect to pulseaudio` | 服务器没有声音系统 | 不要使用设备，改用 `FILE` , `SHELL` 或 `EXTERNAL` |
| 已加入通话但没有人听到任何声音 | description 中的数值与原始数据的数值不一致 | 给 `ffmpeg` 和 `AudioDescription` 传入相同的 `sample_rate` 和 `channel_count` |
| 通话结束后脚本没有退出 | 还有 `Driver` 在监听 | 对每个 `Driver` 调用 `close()` |

---

## 示例 :id=examples

- [groupCalls.php](https://github.com/TakNone/phptgcalls/blob/main/example/groupCalls.php)，一个支持 `/join` , `/play` , `/state` , `/pause` , `/resume` , `/mute` , `/unmute` 和 `/leave` 的机器人
- [peerCall.php](https://github.com/TakNone/phptgcalls/blob/main/example/peerCall.php)，一个收到 `/call` 后会呼叫你、并在你呼叫它时接听的机器人

> 你可以在 [PhpTgCalls 群组](https://t.me/phptgcalls)中提问
