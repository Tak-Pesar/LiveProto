# Архитектура

> Здесь объясняется, из каких пакетов состоит библиотека и что даёт каждый из них, прочитайте эту страницу, прежде чем менять исходный код библиотеки

---

## Пакеты

> LiveProto работает не один: код, который вы запускаете, состоит из четырёх пакетов, и у каждого свой репозиторий

| Пакет | Что он даёт |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | Клиент, сеть, шифрование, сессия, обновления, фильтры и методы библиотеки, это репозиторий, который вы сейчас читаете |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | Файлы TL-схемы (`api.tl`, `mtproto.tl`, `secret.tl`), компилятор, который превращает их в `schema.bin`, и классы, которые его читают, например `Tak\Liveproto\Tl\Schema` и `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | Цикл событий (Revolt или Swoole), сокеты, файлы, соединения с базами данных и вспомогательные функции вроде `async`, `delay` и `retry` |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` и `Tak\Attributes\ValidatorInterface`, они запускают валидаторы вроде `#[Type('Message')]` на аргументах методов |

- Bootstrapper использует то же пространство имён `Tak\Liveproto\`, поэтому класса вроде `Tak\Liveproto\Tl\Schema` нет в папке `src` этого репозитория
- Схема и [слой](ru/objects.md#слой) меняются в Bootstrapper, а не здесь
- [phpseclib](https://github.com/phpseclib/phpseclib) это единственная другая зависимость Composer, она указана в `composer.json`