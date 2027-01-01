# Development

> Here we want to explain how to work on the source of the library itself , how to get it , where each kind of change goes and how to check your change before you send it , read [Architecture](en/architecture.md) first

---

## Getting the source

> You need everything of the [requirements](en/installation.md#requirements) , plus `git` and [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` brings Asyncio , Attributes , Bootstrapper and phpseclib into the `vendor` folder , and Bootstrapper compiles the schema
- `composer.json` of this repository already allows the `taknone/bootstrapper` plugin , so Composer does not ask about it
- After that a script in the root of the clone can load the library with `require 'vendor/autoload.php';` and it runs your copy of the `src` folder

!> The repository has no `composer.lock` , so `composer install` takes the newest versions of the dependencies that `composer.json` accepts

---

## Repository

| Path | What it is |
|------------|------------|
| `src` | The library , its folders are explained in [Architecture](en/architecture.md#folders) |
| `examples` | `bot-example.php` and `gift-notification.php` , two complete scripts |
| `docs` | This website , the pages of each language and the generator in `docs/site` |
| `composer.json` | The package , its requirements and the autoload of `src` and `src/loader.php` |
| `Dockerfile` , `compose.yaml` , `.dockerignore` | The [Docker](en/docker.md) image |
| `install.sh` | The [Bash Installer](en/installation.md#bash-installer) |
| `.github/workflows/php.yml` | The release workflow |
| `.github/composer.json` | The project that the release workflow installs to build the Phar file |
| `vercel.json` | The build of the docs website on Vercel |
| `SECURITY.md` | How to report a security problem |

---

## Where to change

> Find what you want to do in this table , each row is explained below it

| You want to | Go to |
|------------|------------|
| Add or change a library method | `src/Tl/Methods` |
| Add an event | `src/Filters/Events` |
| Add an attribute filter | `src/Filters/Filter` |
| Add an interface filter | `src/Filters/Interfaces` , `src/Filters/Interfaces.php` and `src/Handlers/Events.php` |
| Add a setting | `src/Utils/Settings.php` |
| Add a session database | `src/Database` |
| Add a transport protocol | `src/Network/Protocols` and `src/Enums/ProtocolType.php` |
| Add the description of an RPC error | `src/Errors/errors.json` |
| Update the schema or the layer | The [Bootstrapper](https://github.com/TakNone/Bootstrapper) repository |
| Change the event loop , the sockets or a database connection | The [Asyncio](https://github.com/TakNone/Asyncio) repository |

### Library methods

> Each file of `src/Tl/Methods` is a trait and `Tak\Liveproto\Tl\Caller` uses all of them , so a public method of a trait becomes a method of the client

```php
<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tl\Methods;

use Tak\Liveproto\Attributes\Type;

trait Users {
	protected function get_input_user_from_message(#[Type('Message')] object $message) : object {
		if(isset($message->from_id->user_id)):
			$inputPeer = $this->get_input_peer(peer : $message->peer_id);
			return $this->inputUserFromMessage(peer : $inputPeer,msg_id : $message->id,user_id : $message->from_id->user_id);
		else:
			throw new \InvalidArgumentException('Field `from_id` is missing or invalid in the message');
		endif;
	}
	public function get_me() : object {
		return $this->get_peer('me');
	}
	public function is_bot() : bool {
		return boolval($this->get_me()->bot);
	}
}

?>
```

- Inside a trait , `$this` is the client , so the raw methods and the other library methods are called on it
- The names of the library methods are written in `snake_case`
- A new trait must be added to the `use` list of `Tak\Liveproto\Tl\Caller`
- An argument that must be a TL object of a specific type gets the `#[Type('...')]` attribute of `Tak\Liveproto\Attributes\Type` , it throws `InvalidArgumentException` for a wrong type
- A method whose arguments have such attributes is declared `protected` , a call from outside then goes through `__call` of `Caller` and the attributes are checked before the method runs , the attributes of a `public` method are not checked because PHP calls it directly

### Events

> An event is a class of `src/Filters/Events` that extends `Tak\Liveproto\Filters\Filter` , its `apply` method receives every update and returns the object for the handler , or `false` when the update is not for it

```php
final class NewMessage extends Filter {
	public function __construct(Filter ...$filters){
		$this->items = $filters;
	}
	public function apply(object $update) : object | false {
		if(Instance::is($update,'updateNewMessage','updateNewChannelMessage','updateBotNewBusinessMessage','updateQuickReplyMessage')):
			$messages = new Messages(...$this->items);
			return $messages->apply($update);
		else:
			return false;
		endif;
	}
}
```

- The object is made with `Tak\Liveproto\Handlers\Events::copy($update)`
- The [bound methods](en/bound.md) are closures , the event puts a callable in `$event->addBoundMethods` and `Handlers\Updates` calls it before the handler , look at `src/Filters/Events/Messages.php`
- Add the new event to [Update Handlers](en/handlers.md#custom-event-types) and its bound methods to [Bound Methods](en/bound.md)

### Attribute filters

> An attribute filter is a class of `src/Filters/Filter` that extends the same `Filter` class , `apply` returns the update when it passes and `false` when it does not

```php
final class Update extends Filter {
	public function __construct(string ...$updates){
		$this->items = $updates;
	}
	public function apply(object $update) : object | false {
		$class = $update->getClass();
		$check = array_map(fn(string $type) : bool => strcasecmp($class,$type) === 0,$this->items);
		return in_array(true,$check) ? $update : false;
	}
}
```

### Interface filters

> An interface filter is an empty interface , the check itself is written somewhere else , so it needs three changes

1. A new empty interface in `src/Filters/Interfaces`
2. A `case` with the full name of the interface in the `switch` of `Tak\Liveproto\Filters\Interfaces::check` , it returns `true` or `false` for the update
3. The interface in the `implements` list of `Tak\Liveproto\Handlers\Events` , because the handler receives an `Events` object and PHP checks its type

!> A name without a `case` passes every update , because the `default` of the `switch` returns `true`

### Settings

> `Tak\Liveproto\Utils\Settings` has no property for each setting , `set<Name>` and `get<Name>` are answered by `__call` and the name is not case sensitive

- The default value and the validation of a setting are a `case` in `Settings::__get` , with the name in lowercase
- A setting that was not set is also searched in the [environment variables](en/configuration.md#environment-variables) by `Settings::envGuess`
- Add the new setting to [Configuration](en/configuration.md)

### Session databases

> A driver is a class of `src/Database` that implements both `AbstractDB` and `AbstractPeers`

```php
interface AbstractDB {
	public function init(string $table) : bool;

	public function set(string $table,string $key,mixed $value,string $type) : void;

	public function get(string $table) : ? array;

	public function delete(string $table,string $key) : void;

	public function exists(string $table,string $key) : bool;
}
```

- `Tak\Liveproto\Database\Session` does not find the drivers by itself , a new one needs its property , its `case` in `load()` and its `case` in `save()`
- The name of the session is checked before it is used as the name of a table , each driver has its own rule in `Tak\Liveproto\Utils\Tools`
- The existing drivers use `Tak\Asyncio\Database\connect` , so they do not block the event loop
- Add the new driver to [Database](en/database.md)

### Transport protocols

> A protocol is a class of `src/Network/Protocols` with two methods , `encode` frames a packet before it is written and `decode` reads one packet from the connection

```php
public function encode(string $body) : string

public function decode(object $tcpClient) : string
```

- The value of each case of `Tak\Liveproto\Enums\ProtocolType` is the name of the class
- `Tak\Liveproto\Network\TcpTransport::connect` creates the protocol , the arguments of the constructor are chosen there for each case

### RPC errors

> `src/Errors/errors.json` is a list of the error messages and their descriptions , `RpcError` uses it for `getDescription()` and `getValue()`

```json
{
    "2FA_CONFIRM_WAIT_%d": "Since this account is active and protected by a 2FA password, we will delete it in 1 week for security purposes. You can cancel this process at any time, you'll be able to reset your account in %d seconds.",
    "ABOUT_TOO_LONG": "About string too long."
}
```

- A number inside the message is written as `%d` in the name and in the description
- An error that is not in the file still works , only its description is `UNKNOWN`

---

## Code style

> The repository has no formatter and no linter , so keep the style of the file you are changing , this is what the source uses everywhere

- `declare(strict_types = 1);` at the top of every file and `?>` at the end
- Tabs for the indentation
- The alternative syntax for the control structures , `if(...):` with `endif;` , `foreach(...):` with `endforeach;` and `switch(...):` with `endswitch;`
- One `use` in each line
- Types for the arguments and the return values
- The TL definition of an object is written above the code that handles it , between two `#` characters

---

## Checking a change

!> This repository has no automated tests , no static analysis and no workflow that runs on a pull request , so a change is checked by hand

1. Check the syntax of the files you changed

```bash
php -l src/Network/Client.php
```

2. Run a script that uses what you changed , the scripts of the `examples` folder are a good start , and use the [Test Servers](en/testservers.md) so that a real account is not needed
3. Read the [log](en/running.md#logs) of the run
4. When you changed the docs , build the website

> The parts that live in the other repositories have their own tests , Bootstrapper has a `tests` folder for the compiler of the schema and Asyncio has its own `tests` folder too

---

## Docs

> The website is built from the markdown files of the `docs` folder , it needs Node.js `20` or higher

```bash
cd docs

npm ci

npm run build
```

- `npm run dev` builds , serves the website on `http://localhost:4173` and builds again when a file changes
- The pages of a language are in `docs/<language>` and its sidebar is `_sidebar.md` of the same folder
- A page that does not exist in a language is shown in English with a notice
- The English page is the source , change it first and then the same place of the other languages
- The languages are listed in `docs/site/config.js` and the texts of the interface of each one are in `docs/site/locales`
- The code blocks and the links must stay the same in every language , only the anchor of a link to a translated heading changes
- A translated heading has no `:id=` , the website makes its id from the text of the heading : in lowercase , without punctuation like `,` `.` `:` and `( )` , without the Persian half-space ( ZWNJ ) and with `-` in place of spaces , and the link uses that id
- A heading that repeats on a page gets `-1` , `-2` and so on , `npm run build` warns when the anchor of a link to another page does not exist

```markdown
## Горячая перезагрузка

[Горячая перезагрузка](ru/running.md#горячая-перезагрузка)
```

!> The [Methods](en/methods.md) page of every language is generated , a change made by hand in `methods.md` is lost the next time it is generated , its generator is kept outside this repository

---

## Releases

> A release is made by hand , the `Build PHAR and upload to release` workflow is started from the Actions tab of GitHub with a tag like `v1.2.3`

| Step | What it does |
|------------|------------|
| 1 | Installs `taknone/liveproto` from Packagist with `.github/composer.json` |
| 2 | Builds `liveproto.phar` from the installed `vendor` folder |
| 3 | Uploads the Phar file to the release of that tag |
| 4 | Builds the Docker image from the `Dockerfile` and pushes it with the `latest` tag |

- The Phar file is built from the version that is on Packagist , not from the files of the branch
- The workflow needs the `DOCKERHUB_USERNAME` and the `DOCKERHUB_TOKEN` secrets of the repository
