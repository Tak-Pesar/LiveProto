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

- `composer install` устанавливает зависимости из `composer.json` в папку `vendor`, а Bootstrapper компилирует схему
- После этого скрипт в корне клона может загрузить библиотеку через `require 'vendor/autoload.php';`, и будет работать ваша копия папки `src`

!> В репозитории нет `composer.lock`, поэтому `composer install` берёт самые новые версии зависимостей, которые допускает `composer.json`

---

## Репозиторий

> Каждое имя это ссылка на текущие файлы, поэтому смотрите там, а не в копии на этой странице

| Путь | Что это |
|------------|------------|
| [src](https://github.com/TakNone/LiveProto/tree/main/src) | Библиотека |
| [examples](https://github.com/TakNone/LiveProto/tree/main/examples) | Полные скрипты, которые используют библиотеку |
| [docs](https://github.com/TakNone/LiveProto/tree/main/docs) | Этот сайт |

---

## Где менять

> Найдите в этой таблице то, что хотите сделать, каждый путь открывает текущий исходный код, а в последнем столбце указана страница документации, которую нужно обновить после этого

| Вы хотите | Куда идти | Затем обновить |
|------------|------------|------------|
| Добавить или изменить метод библиотеки | [src/Tl/Methods](https://github.com/TakNone/LiveProto/tree/main/src/Tl/Methods) | [Методы](ru/methods.md) |
| Добавить событие | [src/Filters/Events](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Events) | [Обработка обновлений](ru/handlers.md#собственные-типы-событий) и [Привязанные методы](ru/bound.md) |
| Добавить фильтр-атрибут | [src/Filters/Filter](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Filter) | [Обработка обновлений](ru/handlers.md#атрибуты-фильтров-обновлений) |
| Добавить фильтр-интерфейс | [src/Filters/Interfaces](https://github.com/TakNone/LiveProto/tree/main/src/Filters/Interfaces) | [Обработка обновлений](ru/handlers.md#интерфейсы-фильтров-обновлений) |
| Добавить настройку | [src/Utils](https://github.com/TakNone/LiveProto/tree/main/src/Utils) | [Конфигурация](ru/configuration.md) |
| Добавить базу данных для сессий | [src/Database](https://github.com/TakNone/LiveProto/tree/main/src/Database) | [База данных](ru/database.md) |
| Добавить транспортный протокол | [src/Network/Protocols](https://github.com/TakNone/LiveProto/tree/main/src/Network/Protocols) | [Конфигурация](ru/configuration.md#protocol) |
| Добавить описание ошибки RPC | [src/Errors](https://github.com/TakNone/LiveProto/tree/main/src/Errors) | [Ошибки RPC](ru/errors.md) |

- Схема и слой меняются в репозитории [Bootstrapper](https://github.com/TakNone/Bootstrapper), а цикл событий, сокеты и соединения с базой данных в репозитории [Asyncio](https://github.com/TakNone/Asyncio)

### Методы библиотеки

> Каждый файл этой папки это трейт клиента, поэтому публичный метод трейта становится методом клиента

- Внутри трейта `$this` это клиент, поэтому raw-методы и остальные методы библиотеки вызываются на нём
- Имена методов библиотеки пишутся в `snake_case`
- Новый трейт нужно также добавить в класс, который использует остальные трейты
- Аргумент, который должен быть объектом TL определённого типа, получает атрибут-валидатор, метод с такими атрибутами объявляется как `protected`, чтобы они проверялись при вызове снаружи

### События и фильтры

> Событие и фильтр-атрибут это классы, которые получают каждое обновление и возвращают `false`, когда оно не для них, фильтр-интерфейс это пустой интерфейс, а его проверка написана в другом месте

- Событие возвращает объект, который получает обработчик
- Фильтр-атрибут возвращает само обновление, когда оно проходит
- Фильтру-интерфейсу нужны три изменения: новый пустой интерфейс, его проверка и его имя в списке `implements` объекта, который получает обработчик, потому что PHP проверяет тип этого объекта

### Базы данных для сессий

> Драйвер это класс, который реализует эти два интерфейса

[gist: AbstractDB.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractDB.php ':include :type=code')

[gist: AbstractPeers.php](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/src/Database/AbstractPeers.php ':include :type=code')

- Новый драйвер нужно также добавить в класс, который загружает и сохраняет сессию, сам он драйверы не находит

---

## Проверка изменения

!> В этом репозитории нет ни автоматических тестов, ни статического анализа, ни workflow, который запускается на pull request, поэтому изменение проверяется вручную

1. Проверьте синтаксис изменённых файлов через `php -l`
2. Запустите скрипт, который использует то, что вы изменили, скрипты из папки [examples](https://github.com/TakNone/LiveProto/tree/main/examples) подойдут для начала, и используйте [тестовые серверы](ru/testservers.md), чтобы не нужен был настоящий аккаунт
3. Прочитайте [лог](ru/running.md#логи) этого запуска

---

## Релизы

> Релиз делается вручную: workflow релиза запускается на вкладке Actions в GitHub с тегом, ниже сам этот workflow

[gist: php.yml](https://raw.githubusercontent.com/TakNone/LiveProto/refs/heads/main/.github/workflows/php.yml ':include :type=code')
