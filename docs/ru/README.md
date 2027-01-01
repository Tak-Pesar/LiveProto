# LiveProto

<p align = 'center'>
<img src = 'https://raw.githubusercontent.com/TakNone/LiveProto/master/docs/_images/logo.png' alt = 'logo' width = '180'/>
<br>
<a href = 'https://github.com/taknone/liveproto/releases'>
    <img alt = 'GitHub Release' src = 'https://img.shields.io/github/v/release/taknone/liveproto?include_prereleases&label=version&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'Downloads' src = 'https://img.shields.io/packagist/dt/taknone/liveproto?color=yellow&logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'Packagist Pre-release' src = 'https://img.shields.io/packagist/v/taknone/liveproto?color=maroon&include_prereleases&logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'License' src = 'https://img.shields.io/packagist/l/taknone/liveproto?logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/issues'>
    <img alt = 'issues' src = 'https://img.shields.io/github/issues/taknone/liveproto?color=red&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/commits/main'>
    <img alt = 'github last commit' src = 'https://img.shields.io/github/last-commit/taknone/liveproto?color=purple&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/commits/main'>
    <img alt = 'github commits' src = 'https://img.shields.io/github/commit-activity/m/taknone/liveproto?color=teal&logo=github' style = 'margin : 4px'>
</a>
</p>

> *MTProto-клиент Telegram на PHP*

## Что это :id=what-it-is

Эта библиотека позволяет подключаться к серверам Telegram по протоколу MTProto. Она упрощает обмен данными и подходит для создания собственных ботов и приложений. По сути, это MTProto-клиент для Telegram

С её помощью можно войти как **пользователь** по номеру телефона или как **бот** по токену бота, вызывать любой метод Telegram API и получать обновления аккаунта

Подробности — в руководстве [Быстрый старт](ru/quickstart.md)

## Возможности :id=features

- Очень быстрая — обгоняет любую другую библиотеку !
- Быстрая и простая настройка
- Минимум оперативной памяти и CPU — очень лёгкая
- Работает в любой операционной системе, включая Windows, Linux и другие
- Полностью асинхронная, работает плавно
- Всегда на одном из свежих слоёв Telegram API, со всеми его методами и типами
- Сессии в файле, SQLite, MySQL, PostgreSQL, MongoDB или Redis
- Поддержка прокси: `socks5`, `socks4`, `http`, `https` и `mtproxy`
- Секретные чаты, передача файлов по параллельным соединениям и [голосовые и видеозвонки](ru/phptgcalls.md)

## С чего начать :id=where-to-start

| Я хочу | Читать |
|------------|------------|
| Установить библиотеку | [Установка](ru/installation.md) или [Docker](ru/docker.md) |
| Создать клиент и войти в аккаунт | [Быстрый старт](ru/quickstart.md) и [Авторизация](ru/authorization.md) |
| Получать сообщения и отвечать на них | [Обработка обновлений](ru/handlers.md) и [Привязанные методы](ru/bound.md) |
| Отправлять сообщения, клавиатуры и файлы | [Методы](ru/methods.md) |
| Вызвать метод Telegram API | [Вызов методов](ru/invoking.md) |
| Запустить на сервере | [Запуск](ru/running.md) |

## Примеры :id=examples

Примеры смотрите на странице [Примеры](ru/examples.md)

## Сообщество :id=community

Пользователи и команда разработки обычно находятся в [Telegram](https://t.me/LiveProtoChat)
