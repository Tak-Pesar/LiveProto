# Разработка

> Здесь объясняется, как работать с исходным кодом самой библиотеки: как его получить, куда вносится каждое изменение и как проверить изменение перед отправкой, сначала прочитайте раздел [Архитектура](ru/architecture.md)

---

## Получение исходного кода

> Нужно всё из раздела [Требования](ru/installation.md#требования), а также `git` и [Composer](https://getcomposer.org)

```bash
git clone https://github.com/TakNone/LiveProto.git

cd LiveProto

composer install
```

- `composer install` устанавливает Asyncio, Attributes, Bootstrapper и phpseclib в папку `vendor`, а Bootstrapper компилирует схему
- `composer.json` этого репозитория уже разрешает плагин `taknone/bootstrapper`, поэтому Composer о нём не спрашивает
- После этого скрипт в корне клона может загрузить библиотеку через `require 'vendor/autoload.php';`, и будет работать ваша копия папки `src`

!> В репозитории нет `composer.lock`, поэтому `composer install` берёт самые новые версии зависимостей, которые допускает `composer.json`

---

## Репозиторий

| Путь | Что это |
|------------|------------|
| `src` | Библиотека, её папки описаны в разделе [Архитектура](ru/architecture.md#папки) |
| `examples` | `bot-example.php` и `gift-notification.php`, два полных скрипта |
| `docs` | Этот сайт, страницы каждого языка и генератор в `docs/site` |
| `composer.json` | Пакет, его требования и автозагрузка `src` и `src/loader.php` |
| `Dockerfile`, `compose.yaml`, `.dockerignore` | Образ [Docker](ru/docker.md) |
| `install.sh` | [Bash-установщик](ru/installation.md#установщик-на-bash) |
| `.github/workflows/php.yml` | Workflow релиза |
| `.github/composer.json` | Проект, который workflow релиза устанавливает для сборки Phar-файла |
| `vercel.json` | Сборка сайта документации на Vercel |
| `SECURITY.md` | Как сообщить о проблеме безопасности |

---

## Где менять

> Найдите в этой таблице то, что хотите сделать, каждая строка объясняется ниже

| Вы хотите | Куда идти |
|------------|------------|
| Добавить или изменить метод библиотеки | `src/Tl/Methods` |
| Добавить событие | `src/Filters/Events` |
| Добавить фильтр-атрибут | `src/Filters/Filter` |
| Добавить фильтр-интерфейс | `src/Filters/Interfaces`, `src/Filters/Interfaces.php` и `src/Handlers/Events.php` |
| Добавить настройку | `src/Utils/Settings.php` |
| Добавить базу данных для сессий | `src/Database` |
| Добавить транспортный протокол | `src/Network/Protocols` и `src/Enums/ProtocolType.php` |
| Добавить описание ошибки RPC | `src/Errors/errors.json` |
| Обновить схему или слой | Репозиторий [Bootstrapper](https://github.com/TakNone/Bootstrapper) |
| Изменить цикл событий, сокеты или соединение с базой данных | Репозиторий [Asyncio](https://github.com/TakNone/Asyncio) |

### Методы библиотеки

> Каждый файл в `src/Tl/Methods` это трейт, и `Tak\Liveproto\Tl\Caller` использует их все, поэтому public-метод трейта становится методом клиента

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

- Внутри трейта `$this` это клиент, поэтому raw-методы и остальные методы библиотеки вызываются на нём
- Имена методов библиотеки пишутся в `snake_case`
- Новый трейт нужно добавить в список `use` класса `Tak\Liveproto\Tl\Caller`
- Аргумент, который должен быть TL-объектом определённого типа, получает атрибут `#[Type('...')]` из `Tak\Liveproto\Attributes\Type`, при неверном типе он выбрасывает `InvalidArgumentException`
- Метод, у аргументов которого есть такие атрибуты, объявляется как `protected`, тогда вызов снаружи проходит через `__call` класса `Caller`, и атрибуты проверяются до запуска метода; атрибуты `public`-метода не проверяются, потому что PHP вызывает его напрямую

### События

> Событие это класс из `src/Filters/Events`, который наследует `Tak\Liveproto\Filters\Filter`, его метод `apply` получает каждое обновление и возвращает объект для обработчика либо `false`, если обновление не для него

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

- Объект создаётся через `Tak\Liveproto\Handlers\Events::copy($update)`
- [Привязанные методы](ru/bound.md) это замыкания, событие кладёт callable в `$event->addBoundMethods`, а `Handlers\Updates` вызывает его перед обработчиком, смотрите `src/Filters/Events/Messages.php`
- Добавьте новое событие в раздел [Обработчики обновлений](ru/handlers.md#собственные-типы-событий), а его привязанные методы в раздел [Привязанные методы](ru/bound.md)

### Фильтры-атрибуты

> Фильтр-атрибут это класс из `src/Filters/Filter`, который наследует тот же класс `Filter`, `apply` возвращает обновление, если оно проходит, и `false`, если нет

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

### Фильтры-интерфейсы

> Фильтр-интерфейс это пустой интерфейс, а сама проверка написана в другом месте, поэтому нужны три изменения

1. Новый пустой интерфейс в `src/Filters/Interfaces`
2. `case` с полным именем интерфейса в `switch` метода `Tak\Liveproto\Filters\Interfaces::check`, он возвращает `true` или `false` для обновления
3. Интерфейс в списке `implements` класса `Tak\Liveproto\Handlers\Events`, потому что обработчик получает объект `Events`, и PHP проверяет его тип

!> Имя без `case` пропускает все обновления, потому что `default` в `switch` возвращает `true`

### Настройки

> В `Tak\Liveproto\Utils\Settings` нет отдельного свойства для каждой настройки, на `set<Name>` и `get<Name>` отвечает `__call`, а имя не чувствительно к регистру

- Значение по умолчанию и проверка настройки это `case` в `Settings::__get`, с именем в нижнем регистре
- Настройка, которая не была задана, также ищется в [переменных окружения](ru/configuration.md#переменные-окружения) через `Settings::envGuess`
- Добавьте новую настройку в раздел [Конфигурация](ru/configuration.md)

### Базы данных для сессий

> Драйвер это класс из `src/Database`, который реализует оба интерфейса, `AbstractDB` и `AbstractPeers`

```php
interface AbstractDB {
	public function init(string $table) : bool;

	public function set(string $table,string $key,mixed $value,string $type) : void;

	public function get(string $table) : ? array;

	public function delete(string $table,string $key) : void;

	public function exists(string $table,string $key) : bool;
}
```

- `Tak\Liveproto\Database\Session` не находит драйверы сам, новому драйверу нужны своё свойство, свой `case` в `load()` и свой `case` в `save()`
- Имя сессии проверяется до того, как оно будет использовано как имя таблицы, у каждого драйвера своё правило в `Tak\Liveproto\Utils\Tools`
- Существующие драйверы используют `Tak\Asyncio\Database\connect`, поэтому не блокируют цикл событий
- Добавьте новый драйвер в раздел [База данных](ru/database.md)

### Транспортные протоколы

> Протокол это класс из `src/Network/Protocols` с двумя методами: `encode` оформляет пакет перед записью, а `decode` читает один пакет из соединения

```php
public function encode(string $body) : string

public function decode(object $tcpClient) : string
```

- Значение каждого case в `Tak\Liveproto\Enums\ProtocolType` это имя класса
- `Tak\Liveproto\Network\TcpTransport::connect` создаёт протокол, аргументы конструктора для каждого case выбираются там же

### Ошибки RPC

> `src/Errors/errors.json` это список сообщений об ошибках и их описаний, `RpcError` использует его для `getDescription()` и `getValue()`

```json
{
    "2FA_CONFIRM_WAIT_%d": "Since this account is active and protected by a 2FA password, we will delete it in 1 week for security purposes. You can cancel this process at any time, you'll be able to reset your account in %d seconds.",
    "ABOUT_TOO_LONG": "About string too long."
}
```

- Число внутри сообщения записывается как `%d` и в имени, и в описании
- Ошибка, которой нет в файле, всё равно работает, только её описание будет `UNKNOWN`

---

## Стиль кода

> В репозитории нет ни форматтера, ни линтера, поэтому сохраняйте стиль файла, который меняете, вот что используется в исходном коде повсюду

- `declare(strict_types = 1);` в начале каждого файла и `?>` в конце
- Табы для отступов
- Альтернативный синтаксис управляющих конструкций, `if(...):` с `endif;`, `foreach(...):` с `endforeach;` и `switch(...):` с `endswitch;`
- Один `use` в строке
- Типы для аргументов и возвращаемых значений
- TL-определение объекта пишется над кодом, который его обрабатывает, между двумя символами `#`

---

## Проверка изменения

!> В этом репозитории нет ни автоматических тестов, ни статического анализа, ни workflow, который запускается на pull request, поэтому изменение проверяется вручную

1. Проверьте синтаксис изменённых файлов

```bash
php -l src/Network/Client.php
```

2. Запустите скрипт, который использует то, что вы изменили, скрипты из папки `examples` подойдут для начала, и используйте [тестовые серверы](ru/testservers.md), чтобы не нужен был настоящий аккаунт
3. Прочитайте [лог](ru/running.md#логи) этого запуска
4. Если вы меняли документацию, соберите сайт

> У частей, которые живут в других репозиториях, есть свои тесты: у Bootstrapper есть папка `tests` для компилятора схемы, и у Asyncio тоже есть своя папка `tests`

---

## Документация

> Сайт собирается из markdown-файлов папки `docs`, для этого нужен Node.js `20` или новее

```bash
cd docs

npm ci

npm run build
```

- `npm run dev` собирает сайт, отдаёт его на `http://localhost:4173` и пересобирает при изменении файлов
- Страницы языка лежат в `docs/<language>`, а его боковая панель это `_sidebar.md` в той же папке
- Страница, которой нет в каком-то языке, показывается на английском с уведомлением
- Английская страница является источником: сначала меняйте её, затем то же место в остальных языках
- Языки перечислены в `docs/site/config.js`, а тексты интерфейса каждого из них лежат в `docs/site/locales`
- Блоки кода и ссылки должны оставаться одинаковыми во всех языках, меняется только якорь ссылки на переведённый заголовок
- У переведённого заголовка нет `:id=`, сайт строит его id из текста самого заголовка: в нижнем регистре, без знаков препинания вроде `,` `.` `:` и `( )`, без персидского полупробела (ZWNJ) и с `-` вместо пробелов, и ссылка использует этот id
- Заголовок, который повторяется на странице, получает `-1`, `-2` и так далее, `npm run build` предупреждает, когда якоря ссылки на другую страницу не существует

```markdown
## Горячая перезагрузка

[Горячая перезагрузка](ru/running.md#горячая-перезагрузка)
```

!> Страница [Методы](ru/methods.md) каждого языка генерируется, правка, внесённая в `methods.md` вручную, пропадёт при следующей генерации, её генератор хранится вне этого репозитория

---

## Релизы

> Релиз делается вручную: workflow `Build PHAR and upload to release` запускается на вкладке Actions в GitHub с тегом вроде `v1.2.3`

| Шаг | Что он делает |
|------------|------------|
| 1 | Устанавливает `taknone/liveproto` из Packagist с помощью `.github/composer.json` |
| 2 | Собирает `liveproto.phar` из установленной папки `vendor` |
| 3 | Загружает Phar-файл в релиз этого тега |
| 4 | Собирает образ Docker из `Dockerfile` и публикует его с тегом `latest` |

- Phar-файл собирается из версии, которая лежит на Packagist, а не из файлов ветки
- Этому workflow нужны секреты репозитория `DOCKERHUB_USERNAME` и `DOCKERHUB_TOKEN`
