# Методы

?> Примечание: в этом разделе представлены только методы, которые сделаны для удобной работы с raw API, я называю их собственными методами

---

## update_password()

Обновляет пароль аккаунта на новый или удаляет его

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> Если значение параметра `$new` равно null, `2FA` будет удалена

##### <pre>Аргументы</pre>
- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Текущий пароль (если требуется), при null используется пароль, сохранённый в сессии

- new(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Новый пароль, который нужно установить

- hint(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Подсказка к паролю для восстановления

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Email для восстановления при сбросе пароля

##### <pre>Возвращает</pre>
Bool

##### <pre>Пример</pre>
```php
$client->update_password(password : 'oldPass',new : 'newPass',hint : 'MyHint',email : 'user@example.com');
```

---

## send_email_code()

Отправляет код подтверждения на указанный email

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- email(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Адрес email, на который отправляется код подтверждения

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('по умолчанию : EmailPurpose::LOGINSETUP')">необязательный</kbd> :
  - Цель запроса подтверждения email, один из вариантов [`EmailPurpose`](ru/enums.md#EmailPurpose)

##### <pre>Возвращает</pre>
Экземпляр [SentEmailCode](https://tl.liveproto.dev/type/account.SentEmailCode)

##### <pre>Пример</pre>
```php
$client->send_email_code(email : 'user@example.com');
```

---

## verify_email()

Подтверждает email указанным кодом

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- code(<small>string</small>,<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Код подтверждения, отправленный на email

- email_purpose(<small>EmailPurpose</small>) <kbd onclick = "alert('по умолчанию : EmailPurpose::LOGINSETUP')">необязательный</kbd> :
  - Цель, для которой выполняется подтверждение email, один из вариантов [`EmailPurpose`](ru/enums.md#EmailPurpose)

##### <pre>Возвращает</pre>
Экземпляр [EmailVerified](https://tl.liveproto.dev/type/account.EmailVerified)

##### <pre>Пример</pre>
```php
$client->verify_email(code : 123456);
```

---

## send_code()

Отправляет код подтверждения на указанный номер телефона

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- phone_number(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Телефон, на который будет отправлен код

- ...settings(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в конструктор [codeSettings](https://tl.liveproto.dev/constructor/codeSettings)

##### <pre>Возвращает</pre>
Экземпляр [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>Пример</pre>
```php
$client->send_code(phone_number : '+1234567890');

$client->send_code(phone_number : '+8884567890', unknown_number : true);
```

---

## sign_in()

Выполняет вход в Telegram под существующим пользователем или ботом

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- code(<small>string</small>,<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Код, который отправил Telegram. Если вы перешлёте его через приложение, он сразу перестанет действовать

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Пароль 2FA, обязателен, если возникает исключение `SESSION_PASSWORD_NEEDED`

- bot_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Используется для входа в качестве бота

- web_token(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Используется для входа через веб-версию Telegram

- email(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Код, который Telegram отправил на email для входа в аккаунт, используется, когда код доставляется по email

##### <pre>Возвращает</pre>
Экземпляр [auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization)

##### <pre>Пример</pre>
```php
$client->sign_in(code : 12345);

$client->sign_in(email : '123456');

$client->sign_in(password : 'HelloWorld');

$client->sign_in(bot_token : '4839574812:AAFD39kkdpWt3ywyRZergyOLMaJhac60qc');
```

---

## sign_up()

Этот метод используется для создания нового аккаунта, и ваш клиент должен быть [официальным](ru/configuration.md#Params)

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- first_name(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Задайте имя для своего аккаунта

- last_name(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Задайте фамилию для своего аккаунта

##### <pre>Возвращает</pre>
Экземпляр [auth.Authorization](https://tl.liveproto.dev/type/auth.Authorization)

##### <pre>Пример</pre>
```php
$client->sign_up(first_name : 'Tak', last_name : 'None');
```

---

## resend_code()

Повторно отправляет код подтверждения

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Возвращает</pre>
Экземпляр [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>Пример</pre>
```php
$client->resend_code();
```

---

## cancel_code()

Отменяет код подтверждения

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Возвращает</pre>
Bool

##### <pre>Пример</pre>
```php
$client->cancel_code();
```

---

## reset_login_email()

Сбрасывает email для входа

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Возвращает</pre>
Экземпляр [SentCode](https://tl.liveproto.dev/type/auth.SentCode)

##### <pre>Пример</pre>
```php
$client->reset_login_email();
```

---

## firebase_sms()

Этот метод используется для отправки кода по SMS, и ваш клиент должен быть [официальным](ru/configuration.md#Params)

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- safety(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Токен Android SafetyNet, если оба параметра равны null, отправляется токен по умолчанию

- push(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Push secret для iOS

##### <pre>Возвращает</pre>
Bool

##### <pre>Пример</pre>
```php
$client->firebase_sms();
```

---

## log_out()

Выходит из текущей сессии

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Возвращает</pre>
Экземпляр [auth.LoggedOut](https://tl.liveproto.dev/type/auth.LoggedOut)

##### <pre>Пример</pre>
```php
$client->log_out();
```

---

## login_token()

Создаёт токен входа, который показывается в виде QR-кода и сканируется уже авторизованным клиентом

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('по умолчанию : array()')">необязательный</kbd> :
  - Список ID уже авторизованных пользователей, чтобы не входить дважды под одним и тем же пользователем

##### <pre>Возвращает</pre>
Строка вида `tg://login?token=base64encodedtoken`

##### <pre>Пример</pre>
```php
$client->login_token();
```

---

## accept_token()

Принимает токен входа, зашитый в QR-код

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- token(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Токен входа из QR-кода, в виде ссылки `tg://login?token=...` или самого токена

##### <pre>Возвращает</pre>
Экземпляр [Authorization](https://tl.liveproto.dev/type/Authorization)

##### <pre>Пример</pre>
```php
$client->accept_token(token : 'tg://login?token=base64encodedtoken');
```

---

## wait_token()

Ждёт, пока токен входа будет принят другим клиентом, затем завершает вход

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- except_ids(<small>array&lt;int&gt;</small>) <kbd onclick = "alert('по умолчанию : array()')">необязательный</kbd> :
  - Список ID уже авторизованных пользователей, чтобы не входить дважды под одним и тем же пользователем

- timeout(<small>int</small>) <kbd onclick = "alert('по умолчанию : 30')">необязательный</kbd> :
  - Максимальное время ожидания в секундах

##### <pre>Возвращает</pre>
Void

##### <pre>Пример</pre>
```php
$token = $client->login_token();

echo 'Show this link as a QR code : ' , $token , PHP_EOL;

$client->wait_token(timeout : 60);
```

---

## create_reply_markup()

Создаёт reply markup Telegram из обычной клавиатуры, inline-клавиатуры, запроса на удаление клавиатуры или запроса force-reply. Ряды и кнопки клавиатуры преобразуются в соответствующие объекты reply markup MTProto

Доступно для:
- [ ] Пользователи
- [x] Боты

> [!NOTE]
> За один раз можно создать только один тип markup. Если передано несколько вариантов, приоритет отдаётся клавиатуре, затем inline-клавиатуре, затем удалению клавиатуры, затем force reply

##### <pre>Аргументы</pre>
- keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Двумерный массив с кнопками обычной клавиатуры. Каждый вложенный массив — это один ряд кнопок

- inline_keyboard(<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Двумерный массив с кнопками inline-клавиатуры. Каждый вложенный массив — это один ряд inline-кнопок

- remove_keyboard(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, создаёт markup удаления клавиатуры, который указывает клиентам Telegram убрать отображаемую пользовательскую клавиатуру

- force_reply(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, создаёт markup force-reply, который просит клиент Telegram показать пользователю интерфейс ответа

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Дополнительные параметры, которые передаются напрямую в создаваемый конструктор reply markup Telegram (например, `resize`, `single_use`, `placeholder`)

##### <pre>Возвращает</pre>
Экземпляр [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)

##### <pre>Пример</pre>
```php
$inputReplyMarkup = $client->create_reply_markup(
	keyboard : [
		[['text'=>'Hello','icon_custom_emoji_id'=>'5820916017458583465'],['text'=>'World','icon_custom_emoji_id'=>'5820916017458583465']]
	]
);

$inputReplyMarkup = $client->create_reply_markup(
	inline_keyboard : [
		[['text'=>'Website','url'=>'https://docs.liveproto.dev','icon_custom_emoji_id'=>'5820916017458583465','style'=>'danger']],
		[['text'=>'Channel','url'=>'https://liveproto.t.me','icon_custom_emoji_id'=>'5820916017458583465','style'=>'success']]
	]
);

$inputReplyMarkup = $client->create_reply_markup(
	remove_keyboard : true
);

$inputReplyMarkup = $client->create_reply_markup(
	force_reply : true
);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'Testing ReplyMarkups',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),reply_markup : $inputReplyMarkup);
```

---

## compose_row()

Преобразует массив определений кнопок в стиле Bot API в объект ряда кнопок клавиатуры Telegram

Доступно для:
- [ ] Пользователи
- [x] Боты

> [!NOTE]
> Поддерживает все распространённые типы кнопок Telegram, включая URL, callback, web app, login URL, request user, request chat, request contact, request location, inline query, платежи, copy text и другие

##### <pre>Аргументы</pre>
- buttons(<small>array</small>) <kbd style="color : red">обязательный</kbd> :
  - Массив определений кнопок. Каждая кнопка должна быть ассоциативным массивом, содержащим как минимум поле text и свойства, необходимые для её типа кнопки

- inline(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Определяет, нужно ли создавать кнопки как кнопки inline-клавиатуры. При false создаются кнопки обычной клавиатуры

##### <pre>Возвращает</pre>
Экземпляр [KeyboardButtonRow](https://tl.liveproto.dev/constructor/keyboardButtonRow) или [KeyboardInlineButtonRow](https://tl.liveproto.dev/constructor/keyboardInlineButtonRow)

##### <pre>Пример</pre>
```php
$buttonRowOne = $client->compose_row([
	[
		'text'=>'Visit Website',
		'url'=>'https://docs.liveproto.dev',
		'style'=>'primary'
	],
	[
		'text'=>'Callback Button',
		'callback_data'=>'hello',
		'icon_custom_emoji_id'=>'5820916017458583465'
	]
],inline : true);

$buttonRowTwo = $client->compose_row([
	[
		'text'=>'Open Mini App',
		'web_app'=>[
			'url'=>'https://tl.liveproto.dev'
		]
	]
],inline : true);

$inputReplyMarkup = $client->replyInlineMarkup(rows : array($buttonRowOne,$buttonRowTwo));


$buttonRow = $client->compose_row([
	[
		'text'=>'Share Contact',
		'request_contact'=>true
	],
	[
		'text'=>'Share Location',
		'request_location'=>true
	]
],inline : false);

$inputReplyMarkup = $client->replyKeyboardMarkup(rows : array($buttonRow));


$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'Testing ReplyMarkups',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),reply_markup : $inputReplyMarkup);
```

---

## click_button()

Нажимает кнопку в reply markup сообщения, кнопка находится по позиции, тексту, callback data, query или фильтру

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- message(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект сообщения, содержащего кнопку, экземпляр [Message](https://tl.liveproto.dev/type/Message)

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Индекс ряда кнопки, если `j` не указан, это индекс кнопки при сквозном счёте по всем рядам, оба начинаются с 0

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Индекс столбца кнопки

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Текст кнопки, которую нужно нажать

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Callback data кнопки

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Query кнопки switch inline

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Функция для фильтрации кнопок, она получает каждую кнопку, и нажимается первая, для которой она вернёт true

- password(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Для кнопок, которым требуется 2FA, при null используется пароль, сохранённый в сессии

- contact(<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Чтобы поделиться контактом, массив с `phone` и `firstname` (`lastname` и `vcard` необязательны), при null отправляется ваш собственный контакт

- geo(<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Чтобы поделиться геопозицией, массив с `lat` и `long`

- poll(<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Информация об опросе для кнопки request-poll. Массив должен содержать question и answers

- platform(<small>string</small>) <kbd onclick = "alert('по умолчанию : android')">необязательный</kbd> :
  - Платформа клиента, которая передаётся в Telegram при открытии кнопки WebView или Simple WebView

- chat(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Peer, который используется, когда кнопке нужен выбор другого чата или переход в него, например для кнопок request-peer или switch-inline

##### <pre>Возвращает</pre>
Результат, который возвращает метод Telegram, связанный с выбранной кнопкой, например сообщение, ответ на callback, результат авторизации по URL, платёжная форма, результат inline query или другой объект MTProto

##### <pre>Пример</pre>
```php
$client->click_button(message : $message,i : 0,j : 1);

$client->click_button(message : $message,text : 'Click me');

$client->click_button(message : $message,data : 'Confirm');

$client->click_button(message : $message,filter : function(object $button) : bool {
	if(isset($button->text) and str_starts_with($button->text,'X...')){
		/* ✅ Yes, I want to click this button */
		return true;
	} else {
		/* ❌ No, this is not the button I want */
		return false;
	}
});

$client->click_button(message : $message,text : 'Share location',geo : ['lat'=>35.6892,'long'=>51.3890]);

$client->click_button(message : $message,text : 'Share contact',contact : ['phone'=>'+123456789','firstname'=>'Tak','lastname'=>'None']);
```

---

## get_button()

Находит кнопку в reply markup, не нажимая её, кнопка находится по позиции, тексту, callback data, query или фильтру

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Если ни одна кнопка не подходит, выбрасывается исключение

##### <pre>Аргументы</pre>
- reply_markup(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Reply markup сообщения, экземпляр [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup)

- i(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Индекс ряда кнопки, если `j` не указан, это индекс кнопки при сквозном счёте по всем рядам, оба начинаются с 0

- j(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Индекс столбца кнопки

- text(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Текст кнопки

- data(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Callback data кнопки

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Query кнопки switch inline

- filter(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Функция для фильтрации кнопок, она получает каждую кнопку, и возвращается первая, для которой она вернёт true

##### <pre>Возвращает</pre>
Экземпляр [KeyboardButton](https://tl.liveproto.dev/type/KeyboardButton) или [KeyboardInlineButton](https://tl.liveproto.dev/type/KeyboardInlineButton)

##### <pre>Пример</pre>
```php
$button = $client->get_button(reply_markup : $message->reply_markup,text : 'Click me');

echo 'Button type : ' , $button->type->getClass() , PHP_EOL;
```

---

## get_dialogs()

Получает список диалогов (чаты, группы, каналы и т. д.)

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Peer, используемый как смещение для пагинации

- offset(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Количество диалогов, которые нужно пропустить, применяется только к закреплённым диалогам

- offset_id(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение по ID сообщения, используется для выборки относительно конкретного сообщения

- offset_date(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение по дате (unix timestamp), используется для пагинации

- limit(<small>int</small>) <kbd onclick = "alert('по умолчанию : 100')">необязательный</kbd> :
  - Максимальное количество диалогов, получаемых за один запрос / пакет

- saved(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, будет использован метод getSavedDialogs или getPinnedSavedDialogs (pinned = true)

- pinned(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, запрашиваются только закреплённые диалоги методом getPinnedDialogs или getPinnedSavedDialogs (saved = true)

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный генератор hash (Closure или массив индексов), используемый для кеширования / проверки наборов сообщений

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные variadic-параметры, которые передаются в низкоуровневые вызовы (например, folder_id)

##### <pre>Возвращает</pre>
Итератор, возвращающий объекты со свойствами `dialog` ([Dialog](https://tl.liveproto.dev/type/Dialog) или [SavedDialog](https://tl.liveproto.dev/type/SavedDialog)), `message` ([Message](https://tl.liveproto.dev/type/Message)) и `peer` ([User](https://tl.liveproto.dev/type/User) или [Chat](https://tl.liveproto.dev/type/Chat))

##### <pre>Пример</pre>
```php
$dialogs = $client->get_dialogs(offset_peer : '@LiveProto',limit : 50);

$dialogs = $client->get_dialogs(offset_date : strtotime('- 2 days'));

$dialogs = $client->get_dialogs(pinned : true);

$dialogs = $client->get_dialogs(limit : 90,saved : true);

$dialogs = $client->get_dialogs(limit : 100,saved : true,pinned : true);

/*
 * Now let's look at the results of each of the above models
 * The results of all of them are in the form of an object that has the properties `message` , `dialog` and `peer`, It's very simple !
 */
foreach($dialogs as $item){
	try {
		echo json_encode($item->message,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
		echo json_encode($item->dialog,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
		echo json_encode($item->peer,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
	} catch(Throwable){
		var_dump($item);
	}
}
```

---

## parse_dialogs()

Сопоставляет каждый диалог из raw-результата dialogs с его последним сообщением и его peer

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- results(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Результат [messages.getDialogs](https://tl.liveproto.dev/method/messages.getDialogs) или [messages.getSavedDialogs](https://tl.liveproto.dev/method/messages.getSavedDialogs)

##### <pre>Возвращает</pre>
Массив объектов со свойствами `dialog`, `message` и `peer`

##### <pre>Пример</pre>
```php
$results = $client->messages->getDialogs(offset_date : 0,offset_id : 0,offset_peer : $client->inputPeerEmpty(),limit : 10,hash : 0);

foreach($client->parse_dialogs($results) as $item){
	echo 'Peer id : ' , $client->get_peer_id($item->dialog->peer) , PHP_EOL;
}
```

---

## get_difference()

Получает разницу обновлений (сообщения, правки и т. д.)

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Этот метод возвращает генератор, используйте foreach для перебора

##### <pre>Аргументы</pre>
- pts(<small>int</small>) <kbd onclick = "alert('по умолчанию : 1')">необязательный</kbd> :
  - Последний известный PTS (Persistent Timestamp)

- date(<small>int</small>) <kbd onclick = "alert('по умолчанию : 1')">необязательный</kbd> :
  - Последняя известная дата обновления

- qts(<small>int</small>) <kbd onclick = "alert('по умолчанию : 1')">необязательный</kbd> :
  - Последний известный QTS (Queue Timestamp)

- total_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : 0x7fffffff')">необязательный</kbd> :
  - Просто сообщает серверу, что не нужно возвращать разницу, если она больше `pts_total_limit`, когда pts на сервере слишком велик

- pts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Максимальное количество pts-обновлений, возвращаемых в одной разнице (`pts_limit`)

- qts_limit(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Максимальное количество qts-обновлений, возвращаемых в одной разнице (`qts_limit`)

- deep(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Искать ли самый старый pts, который ещё доступен, когда разница слишком длинная, вместо перехода к самому новому состоянию

##### <pre>Возвращает</pre>
[Generator](https://www.php.net/manual/en/class.generator), возвращающий экземпляры [updates.Difference](https://tl.liveproto.dev/type/updates.Difference), пока доступна новая разница

##### <pre>Пример</pre>
```php
foreach($client->get_difference() as $difference){
	var_dump($difference);
}
```

---

## get_channel_difference()

Получает инкрементальные обновления (сообщения, правки и другие события) для конкретного канала

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Этот метод возвращает генератор, используйте foreach для перебора

##### <pre>Аргументы</pre>
- channel(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Идентификатором канала может быть ID канала, строка с именем пользователя или объект Channel, он передаётся в [get_input_channel](ru/methods.md#get_input_channel)

- filter(<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Фильтр должен иметь тип [ChannelMessagesFilter](https://tl.liveproto.dev/type/ChannelMessagesFilter)

- pts(<small>int</small>) <kbd onclick = "alert('по умолчанию : 1')">необязательный</kbd> :
  - Текущее состояние pts для этого канала, используйте последний полученный pts, чтобы продолжить с того места, где остановились

- limit(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0x7fffffff')">необязательный</kbd> :
  - Максимальное количество обновлений за один запрос (Telegram может применять собственные лимиты)

##### <pre>Возвращает</pre>
[Generator](https://www.php.net/manual/en/class.generator), возвращающий экземпляры [updates.ChannelDifference](https://tl.liveproto.dev/type/updates.ChannelDifference) (содержащие сообщения, другие обновления, пользователей, чаты), пока не закончатся новые обновления

##### <pre>Пример</pre>
```php
foreach($client->get_channel_difference('@LiveProto') as $channelDifference){
	var_dump($channelDifference);
}
```

---

## inputify_file_location()

Используется для получения input file location медиа, он нужен для его скачивания

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- media(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Медиа может быть photo, document, encryptedFile, stickerSet либо user, chat, channel (для их фото профиля)

- thumb_size(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Размер миниатюры для её скачивания (только для фото и документов)

##### <pre>Возвращает</pre>
Экземпляр [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation)

##### <pre>Пример</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$inputFileLocation = $client->inputify_file_location(media : $document);
```

---

## perform_download()

Выполняет скачивание в соответствии с запрошенным видом передачи. Делегирует работу обработчикам скачивания file, stream или browser и возвращает результат, зависящий от вида передачи

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- destination(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Цель скачивания. Для TransferKind::FILE это путь к файлу (или директории), для TransferKind::BROWSER это имя файла, отправляемое браузеру, для TransferKind::STREAM значение игнорируется и вместо него возвращается генератор

- size(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Полный размер файла в байтах (или отрицательное значение / ноль, когда размер неизвестен / идёт стриминг)

- dc_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID дата-центра, в котором хранится файл (используется для переключения соединений)

- location(<small>InputFileLocation</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation), указывающий на удалённый файл в Telegram

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк, вызываемый с процентом прогресса (float). В некоторых реализациях верните false (или колбэк, дающий false), чтобы отменить

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ расшифровки, используется, когда байты файла зашифрованы (secret-файлы или файлы, зашифрованные для CDN)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный вектор инициализации, используемый для расшифровки

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как передаётся файл: TransferKind::FILE (сохранить в локальный файл), TransferKind::STREAM (отдавать чанки) или TransferKind::BROWSER (отдать как HTTP-скачивание), см. [`TransferKind`](ru/enums.md#TransferKind)

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный MIME-тип, используется для задания/определения расширения файла или для Content-Type при скачивании через браузер

##### <pre>Возвращает</pre>
Возвращает локальный путь (string) для TransferKind::FILE, [Generator](https://www.php.net/manual/en/class.generator) при TransferKind::STREAM или целочисленный HTTP-статус (например, 200/206) для TransferKind::BROWSER

##### <pre>Пример</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

$client->perform_download(destination : '/tmp/out.bin',size : 0x100000000,dc_id : 2,location : $inputFileLocation);
```

---

## apply_raw_buffer()

Применяет буфер сырых байтов к запрошенному виду передачи: записывает байты в файл, отдаёт байты для stream или отправляет HTTP-ответ скачивания для передач browser

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- destination(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь назначения (string) или другой получатель в зависимости от вида передачи. Если указана директория, имя файла будет сгенерировано

- bytes(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Сырые байты, которые будут записаны, отданы через yield или отправлены клиенту

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк, который вызывается со значением 100. Если колбэк возвращает / через await даёт false, операция считается отменённой

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ расшифровки, если он указан, байты перед применением будут расшифрованы

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный IV расшифровки, используется вместе с key

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Как обрабатывать байты: FILE (сохранить), STREAM (yield) или BROWSER (отправить HTTP-ответ)

- mime_type(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный MIME-тип, по которому может определяться расширение сохраняемых файлов или Content-Type для браузера

##### <pre>Возвращает</pre>
Для TransferKind::FILE возвращает строковый путь к сохранённому файлу; для TransferKind::STREAM отдаёт байты (Generator); для TransferKind::BROWSER возвращает HTTP-статус int или null (при HEAD или отмене)

##### <pre>Пример</pre>
```php
$bytes = random_bytes(0xa00000);

$client->apply_raw_buffer(destination : './save.bin',bytes : $bytes);
```

---

## download_chunks()

Скачивает файл из Telegram по чанкам (поддерживает CDN и параллельные запросы). Отдаёт чанки байтов, ключом служит их смещение. Рассчитан на высокопроизводительное скачивание с несколькими соединениями и обработкой CDN

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- size(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Полный размер файла в байтах (или отрицательное значение / ноль для неизвестного размера / стриминга)

- dc_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID дата-центра, в котором хранится медиа

- location(<small>InputFileLocation</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект [InputFileLocation](https://tl.liveproto.dev/type/InputFileLocation), указывающий на удалённый файл в Telegram

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк для получения процента прогресса (float)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ расшифровки, используется, когда чанки зашифрованы (CDN или secret-файлы)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный IV расшифровки, используется вместе с key

- offset(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение в байтах, с которого начинается скачивание

- limit(<small>int</small>) <kbd onclick = "alert('по умолчанию : 1024')">необязательный</kbd> :
  - Максимальный размер чанка (в KB), запрашиваемый за один вызов до выравнивания, используется только при неизвестном размере

##### <pre>Возвращает</pre>
Экземпляр [Generator](https://www.php.net/manual/en/class.generator), отдающий байтовые строки, ключом которых служит их смещение (int => string)

##### <pre>Пример</pre>
```php
$inputFileLocation = $client->inputify_file_location(media : $document);

foreach($client->download_chunks(size : 0x100000000,dc_id : 2,location : $inputFileLocation) as $offset => $bytes){
	// write $bytes at $offset //
}
```

---

## download_browser()

Отдаёт файл HTTP-клиенту потоком с учётом Range-запросов. Отправляет корректные HTTP-заголовки и выводит буферы байтов напрямую. Возвращает HTTP-статус (200 или 206 и т. д.) или null при HEAD / отмене / ошибке

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Имя файла, которое показывается браузеру (или пусто, чтобы сгенерировать имя из file location)

- mime_type(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - MIME-тип, используемый для заголовка Content-Type и определения расширения файла

- size(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Полный размер удалённого файла в байтах

- dc_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID дата-центра файла

- location(<small>InputFileLocation</small>) <kbd style="color : red">обязательный</kbd> :
  - Удалённый input location файла

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк прогресса для обновлений прогресса стриминга

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ расшифровки для зашифрованных чанков

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный IV расшифровки

##### <pre>Возвращает</pre>
Целочисленный HTTP-статус (200 или 206), когда байты были отправлены, или null при HEAD-запросах либо если скачивание было отменено / завершилось ошибкой

##### <pre>Пример</pre>
```php
$status = $client->download_browser(path : 'compressed',mime_type : 'application/zip',size : 100 * 1024 * 1024,dc_id : 4,location : $location);

if($status === 206){
	/* partial content was served */
}
```

---

## download_file()

Скачивает файл целиком на диск, потребляя генератор download_chunks и записывая чанки в локальный файл. По возможности задаёт расширение файла

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь к файлу назначения (может быть директорией — имя файла будет сгенерировано)

- mime_type(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - MIME-тип, по которому определяется расширение файла, если его нет

- size(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Полный размер удалённого файла в байтах

- dc_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID дата-центра, в котором хранится файл

- location(<small>InputFileLocation</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект удалённого file location

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк прогресса, вызываемый со значениями процентов во время скачивания и записи чанков

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ расшифровки для зашифрованных скачиваний

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный IV расшифровки

##### <pre>Возвращает</pre>
Строка с итоговым локальным путём скачанного файла (может включать только что добавленное расширение)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@LiveProto');
$photo_id = $client->get_peer($peer)->photo->photo_id;
$location = $client->inputPeerPhotoFileLocation(peer : $peer,photo_id : $photo_id,big : true);

$client->download_file(path : __DIR__.DIRECTORY_SEPARATOR.'file',mime_type : 'image/jpeg',size : 2 * 1024 * 1024,dc_id : 3,location : $location);
```

---

## download_photo()

Скачивает медиа-объект photo

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект Photo или message media photo

- big(<small>bool</small>) <kbd onclick = "alert('по умолчанию : true')">необязательный</kbd> :
  - Скачивать ли большой размер

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ шифрования (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Вектор инициализации (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$full = $client->get_full_peer('@LiveProto');

$client->download_photo(to : './file.jpg',file : $full->chat_photo);
```

---

## download_profile_photo()

Скачивает фото профиля user, chat или channel

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект User, Chat или Channel с фото профиля либо их full-объекты (UserFull, ChatFull, ChannelFull)

- big(<small>bool</small>) <kbd onclick = "alert('по умолчанию : true')">необязательный</kbd> :
  - Скачивать ли большой размер

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ расшифровки (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Вектор инициализации для расшифровки (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$peer = $client->get_peer('@LiveProto');

$client->download_profile_photo(to : './file.jpeg',file : $peer);
```

---

## download_document()

Скачивает document или его миниатюру

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект Document или message media document

- thumb(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Скачивать ли миниатюру document вместо полного document

- big(<small>bool</small>) <kbd onclick = "alert('по умолчанию : true')">необязательный</kbd> :
  - Скачивать ли большой размер

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ расшифровки (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Вектор инициализации для расшифровки (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto'); // like : https://t.me/addemoji/LiveProto
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0]; // the first emoji / sticker

$client->download_document(to : './file.tgs',file : $document);
```

---

## download_web_document()

Скачивает web document по его URL

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект WebDocument, содержащий URL и metadata

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ расшифровки (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Вектор инициализации для расшифровки (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('me');
$status = $client->payments->getStarsStatus(peer : $peer);
if($status->subscriptions){
	$subscription = $status->subscriptions[0];
	if($subscription->photo){
		$client->download_web_document(to : './file.unknown',file : $subscription->photo);
	}
}
```

---

## download_contact()

Скачивает информацию о контакте в виде vCard

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект media contact, содержащий vCard

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ расшифровки (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Вектор инициализации для расшифровки (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$mediaContact = $client->inputMediaContact(phone_number : '+123456789',first_name : 'Live',last_name : 'Proto',vcard : strval(null));

$client->download_contact(to : './file.vcard',file : $mediaContact);
```

---

## download_secret_file()

Скачивает и расшифровывает secret / зашифрованный файл

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- to(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Псевдоним destination, определяет, куда должны быть записаны или доставлены передаваемые данные

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект encrypted file, объект decrypted message или обновление `updateNewEncryptedMessage`

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ шифрования для расшифровки (берётся из медиа сообщения, когда он доступен)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - IV шифрования для расшифровки (берётся из медиа сообщения, когда он доступен)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$encryptedMessage = $client->fetchUpdate(array('updateNewEncryptedMessage','updateEncryption'),callback : fn(object $update) : bool => boolval(isset($update->message->file) and $update->message->file->getClass() === 'encryptedFile'),timeout : 100)->await();

$path = $client->download_secret_file(to : './file',file : $encryptedMessage);

/* If you have not chosen any extension for your file, we will choose one for you and include it in the output */
echo 'Path : ' , $path , PHP_EOL;
```

---

## download_media()

Автоматически скачивает медиа нужного типа (photo, document, ...)

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Советую использовать другие методы скачивания только при необходимости. Самый простой и лучший способ — использовать этот метод

##### <pre>Аргументы</pre>
- destination(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Целевой вывод для передачи. Его смысл зависит от выбранного [`TransferKind`](ru/enums.md#TransferKind)

- media(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Медиа-объект (photo, document, contact, web document, secret file, фото профиля user / chat / channel, ...)

- thumb(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Скачивать ли миниатюру document вместо полного document

- big(<small>bool</small>) <kbd onclick = "alert('по умолчанию : true')">необязательный</kbd> :
  - Скачивать ли большой размер

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Колбэк прогресса скачивания

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Ключ расшифровки (если требуется)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - IV расшифровки (если требуется)

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Определяет, как должны быть доставлены скачанные данные (сохранены в файл, отданы потоком или отправлены прямо в браузер)

##### <pre>Возвращает</pre>
Результат передачи, зависит от вида передачи (путь, генератор или HTTP-статус)

##### <pre>Пример</pre>
```php
$stickerSet = $client->inputStickerSetDice(emoticon : '🎯');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : './file.tgs',media : $document,progresscallback : function(float $percentage) : mixed {
	echo $percentage , '%' , PHP_EOL;
	return true; // If you return false, the download will stop
});
```

---

## parse_diff()

Создаёт diff-entities сообщения Telegram, описывающие изменения между двумя текстовыми строками

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Полезно для эффективного редактирования сообщений. Созданные entities описывают вставленные, удалённые и заменённые участки текста

##### <pre>Аргументы</pre>
- oldText(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Исходный текст до изменений

- newText(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Обновлённый текст после изменений

##### <pre>Возвращает</pre>
Массив diff-объектов [MessageEntity](https://tl.liveproto.dev/type/MessageEntity)

##### <pre>Пример</pre>
```php
$entities = $client->parse_diff(
	oldText : 'Hello world',
	newText : 'hello Telegram'
);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : 'hello Telegram',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## markdown()

Разбирает строку в формате Markdown в массив текст + entities Telegram

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- text(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Ваш текст в формате Markdown

##### <pre>Возвращает</pre>
Массив из двух элементов, обычный текст и массив [MessageEntity](https://tl.liveproto.dev/type/MessageEntity), полученный из Markdown

##### <pre>Пример</pre>
````php
list($text,$entities) = $client->markdown('
Thank you for using the [LiveProto 🌱](https://t.me/LiveProto) library

```php
print \'I ❤️ LiveProto\';
```

~~Strike~~

__Underline__

"Blockquote"

**Bold**

_Italic_

`Code`

||Spoiler||

[👍](tg://emoji?id=5368324170671202286)

[22:45 tomorrow](tg://time?unix=1647531900&format=wDT)

#Markdown
');

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
````

---

## markdown_escape()

Экранирует специальные символы Markdown в строке

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- text(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Текст, который нужно экранировать

##### <pre>Возвращает</pre>
Экранированная строка

##### <pre>Пример</pre>
```php
$escaped = $client->markdown_escape('~~Strike~~');

list($text,$entities) = $client->markdown('How do we create a string like ~~Strike~~ ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## html()

Разбирает строку в формате HTML в массив текст + entities Telegram

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- text(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Ваш текст в формате HTML

##### <pre>Возвращает</pre>
Массив из двух элементов, обычный текст и массив [MessageEntity](https://tl.liveproto.dev/type/MessageEntity), полученный из HTML

##### <pre>Пример</pre>
```php
list($text,$entities) = $client->html('
Thank you for using the <a href = "https://t.me/LiveProto">LiveProto 🌱</a> library

<b>bold</b>, <strong>bold</strong>

<i>italic</i>, <em>italic</em>

<u>underline</u>, <ins>underline</ins>

<s>strikethrough</s>, <strike>strikethrough</strike>, <del>strikethrough</del>

<span class = "tg-spoiler">spoiler</span>, <tg-spoiler>spoiler</tg-spoiler>

<b>bold <i>italic bold <s>italic bold strikethrough <span class = "tg-spoiler">italic bold strikethrough spoiler</span></s> <u>underline italic bold</u></i> bold</b>

<a href = "http://www.example.com/">inline URL</a>

<a href = "tg://user?id=123456789">inline mention of a user</a>

<tg-emoji emoji-id = "5820916017458583465">🌱</tg-emoji>

<tg-time unix = "1647531900" format = "wDT">22:45 tomorrow</tg-time>

<code>inline fixed-width code</code>

<pre>pre-formatted fixed-width code block</pre>

<pre><code class = "language-python">pre-formatted fixed-width code block written in the Python programming language</code></pre>

<blockquote>
Block quotation started
Block quotation continued
The last line of the block quotation
</blockquote>

<blockquote expandable>
Expandable block quotation started
Expandable block quotation continued
Expandable block quotation continued
Hidden by default part of the block quotation started
Expandable block quotation continued
The last line of the block quotation
</blockquote>
');

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## html_escape()

Экранирует специальные символы HTML в строке

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- text(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Текст, который нужно экранировать

##### <pre>Возвращает</pre>
Экранированная строка

##### <pre>Пример</pre>
```php
$escaped = $client->html_escape('<s>strikethrough</s>');

list($text,$entities) = $client->html('How do we create a string like <s>strikethrough</s> ? Well, like '.$escaped);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMessage(peer : $peer,message : $text,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities);
```

---

## format_entities()

Добавляет к каждой message entity ту часть текста, которую она покрывает

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- text(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Обычный текст, к которому относятся entities

- entities(<small>array</small>) <kbd style="color : red">обязательный</kbd> :
  - Массив объектов [MessageEntity](https://tl.liveproto.dev/type/MessageEntity)

##### <pre>Возвращает</pre>
Массив скопированных entities, у каждой есть свойство `text`, а у тех, что с `url`, есть ещё замыкание `open`, которое загружает этот адрес

##### <pre>Пример</pre>
```php
list($text,$entities) = $client->html('Thank you for using the <a href = "https://t.me/s/LiveProto">LiveProto 🌱</a> library');

$formatted = $client->format_entities(text : $text,entities : $entities);

foreach($formatted as $newEntity){
	echo 'Text : ' , $newEntity->text , PHP_EOL;
	if(isset($newEntity->url)){
		var_dump($newEntity->open());
	}
}
```

---

## get_input_media()

Используется для получения input медиа из message media

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- messageMedia(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Должен быть объектом типа [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)

##### <pre>Возвращает</pre>
Экземпляр [InputMedia](https://tl.liveproto.dev/type/InputMedia)

##### <pre>Пример</pre>
```php
$messageMedia = $client->messageMediaDice(value : 6,emoticon : '🎲');

$inputMedia = $client->get_input_media($messageMedia);

$peer = $client->get_input_peer('@TakNone');

$caption = 'Hello World 🌎';

$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : $caption,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## inputify_media()

Используется для получения input любого медиа из медиа

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- media(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Медиа может быть photo, document, geoPoint, webDocument или game

##### <pre>Возвращает</pre>
Экземпляр [InputPhoto](https://tl.liveproto.dev/type/InputPhoto), [InputDocument](https://tl.liveproto.dev/type/InputDocument), [InputGeoPoint](https://tl.liveproto.dev/type/InputGeoPoint), [InputWebDocument](https://tl.liveproto.dev/type/InputWebDocument) или [InputGame](https://tl.liveproto.dev/type/InputGame)

##### <pre>Пример</pre>
```php
$photo = $client->photoEmpty(id : 123456789);

$inputPhoto = $client->inputify_media(media : $photo);
```

---

## get_message_media()

Используется для получения message media из загруженного input media

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- inputMedia(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Должен быть объектом типа [InputMedia](https://tl.liveproto.dev/type/InputMedia)

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Имя пользователя, ID пользователя или объект, представляющий peer, при null используется ваш собственный peer (пустой peer для ботов)

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [uploadMedia](https://tl.liveproto.dev/method/messages.uploadMedia)

##### <pre>Возвращает</pre>
Экземпляр [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)

##### <pre>Пример</pre>
```php
$inputFile = $client->upload_file(path : './file.png');

$inputMedia = $client->inputMediaUploadedPhoto(file : $inputFile);

$messageMedia = $client->get_message_media(inputMedia : $inputMedia);
```

---

## get_input_media_uploaded()

Отправляет локальный файл на сервер и возвращает его input media, готовый к отправке

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Для документов mime-тип определяется по файлу, а имя файла добавляется как attribute, если только вы не передадите собственные `attributes`

##### <pre>Аргументы</pre>
- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь к файлу на локальном диске

- file_type(<small>FileType</small>) <kbd style="color : red">обязательный</kbd> :
  - Указывает, как обращаться с файлом, `FileType::PHOTO` создаёт uploaded photo, а любой другой вариант создаёт uploaded document, использует enum [`FileType`](ru/enums.md#FileType)

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [inputMediaUploadedPhoto](https://tl.liveproto.dev/constructor/inputMediaUploadedPhoto) или [inputMediaUploadedDocument](https://tl.liveproto.dev/constructor/inputMediaUploadedDocument) (например, attributes, spoiler, ttl_seconds)

##### <pre>Возвращает</pre>
Экземпляр [InputMedia](https://tl.liveproto.dev/type/InputMedia)

##### <pre>Пример</pre>
```php
use Tak\Liveproto\Enums\FileType;

$inputMedia = $client->get_input_media_uploaded(path : './photo.jpg',file_type : FileType::PHOTO,spoiler : true);

$peer = $client->get_input_peer('@TakNone');
$client->messages->sendMedia(peer : $peer,media : $inputMedia,message : 'The caption',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## decode_vector_thumbnail()

Преобразует байты векторной миниатюры (photoPathSize) в SVG-изображение

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- bytes(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - `bytes` из [photoPathSize](https://tl.liveproto.dev/constructor/photoPathSize)

##### <pre>Возвращает</pre>
Строка, содержащая SVG-изображение

##### <pre>Пример</pre>
```php
$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[0];

foreach($document->thumbs as $thumb){
	if($thumb->getClass() === 'photoPathSize'){
		file_put_contents('./outline.svg',$client->decode_vector_thumbnail($thumb->bytes));
	}
}
```

---

## get_stripped_thumbnail()

Преобразует байты stripped-миниатюры (photoStrippedSize) в JPEG-изображение

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Если байты не являются stripped-миниатюрой, они возвращаются без изменений

##### <pre>Аргументы</pre>
- stripped(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - `bytes` из [photoStrippedSize](https://tl.liveproto.dev/constructor/photoStrippedSize)

##### <pre>Возвращает</pre>
Строка, содержащая JPEG-изображение

##### <pre>Пример</pre>
```php
foreach($message->media->photo->sizes as $size){
	if($size->getClass() === 'photoStrippedSize'){
		file_put_contents('./preview.jpg',$client->get_stripped_thumbnail($size->bytes));
	}
}
```

---

## from_file_id()

Разбирает file_id в стиле Telegram Bot API и преобразует его во внутреннее представление файла

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> В результате есть замыкание `download`, оно принимает параметры (`$destination`, `$progresscallback`, `$key`, `$iv`, `$transfer_kind`, `$mime_type`), которые передаются в метод [perform_download](ru/methods.md#perform_download)

##### <pre>Аргументы</pre>
- file_id(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Строка file_id, полученная от Bot API (например, в сообщении)

##### <pre>Возвращает</pre>
Объект, представляющий декодированную внутреннюю ссылку на файл, со свойствами `file_type`, `dc_id`, `id`, `access_hash`, `file_reference`, `input_location`, `version`, `sub_version` и замыканием `download`

##### <pre>Пример</pre>
```php
$fileObject = $client->from_file_id('AgACAgUAAxkBAA..');

echo 'File type : ' , $fileObject->file_type , PHP_EOL;
echo 'File data center id : ' , $fileObject->dc_id , PHP_EOL;

$realpath = $fileObject->download(destination : './file');

echo 'File downloaded in : ' , $realpath;
```

---

## to_file_id()

Кодирует внутреннюю ссылку на файл MTProto в строку `file_id` в стиле Telegram Bot API

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- file_type(<small>FileType</small>) <kbd style="color : red">обязательный</kbd> :
  - Тип file ID в виде enum (например, Photo, Document), значение [`FileType`](ru/enums.md#FileType)

- dc_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID дата-центра, в котором хранится файл

- input_location(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Внутренний объект location (например, `InputDocumentFileLocation`, `inputWebDocument`, ...), содержащий идентификаторы вроде параметров `volume_id`, `local_id`, `secret`, `url`

- version(<small>int</small>) <kbd onclick = "alert('по умолчанию : 4')">необязательный</kbd> :
  - Версия file_id, должна совпадать с версией, которую ожидает Bot API

- sub_version(<small>int</small>) <kbd onclick = "alert('по умолчанию : 54')">необязательный</kbd> :
  - Подверсия file_id, используется внутри Telegram

##### <pre>Возвращает</pre>
Строка base64 в варианте URL-safe, представляющая `file_id` Bot API

##### <pre>Пример</pre>
```php
$file_id = 'AgACAgUAAxkBAA..';

$fileObject = $client->from_file_id($file_id);

$generated = $client->to_file_id($fileObject->file_type,$fileObject->dc_id,$fileObject->input_location,$fileObject->version,$fileObject->sub_version);

var_dump($file_id === $generated);
```

---

## edit_inline()

Редактирует inline-сообщение бота, ранее отправленное через inline-режим

Доступно для:
- [ ] Пользователи
- [x] Боты

> [!NOTE]
> Поддерживает редактирование текста, медиа, entities и reply markup

##### <pre>Аргументы</pre>
- id(<small>InputBotInlineMessageID</small>) <kbd style="color : red">обязательный</kbd> :
  - Идентификатор inline-сообщения, которое нужно отредактировать

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Новый текст сообщения

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Режим разбора для форматирования, поддерживаемые значения: HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Новое медиа для прикрепления. Может быть путём к локальному файлу или объектом типа [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Объект [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) или массив, ключи которого — аргументы [create_reply_markup](ru/methods.md#create_reply_markup), например `['inline_keyboard'=>$rows]` или `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('по умолчанию : FileType::DOCUMENT')">необязательный</kbd> :
  - Тип файла, используемый при отправке локального медиафайла на сервер, использует enum [`FileType`](ru/enums.md#FileType)

- uploaded(<small>array</small>) <kbd onclick = "alert('по умолчанию : array()')">необязательный</kbd> :
  - Дополнительные параметры загрузки, передаваемые в [get_input_media_uploaded](ru/methods.md#get_input_media_uploaded)

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Дополнительные variadic-аргументы, передаваемые в низкоуровневый [`editInlineBotMessage`](https://tl.liveproto.dev/method/messages.editInlineBotMessage)

##### <pre>Возвращает</pre>
Булево значение, показывающее, было ли inline-сообщение успешно отредактировано

##### <pre>Пример</pre>
```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Events\ChosenInlineResult;

#[Filter(new ChosenInlineResult())]
function chosenInline(object $update) : void {
	$client = $update->getClient();
	$client->edit_inline(
		id : $update->msg_id,
		message : 'Updated text',
		parse_mode : 'html'
	);
}
```

---

## inline_query()

Выполняет inline query бота и возвращает результаты

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> В результате есть замыкание `click`, оно также принимает дополнительные параметры (mixed ...$args), которые передаются в метод [click_inline](ru/methods.md#click_inline)

##### <pre>Аргументы</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Имя пользователя, ID или сущность бота, которому отправляется запрос

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Строка inline query

- offset(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Смещение для результатов с пагинацией

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Peer (чат), куда будут отправлены результаты

- geo_point(<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательная геопозиция для запроса

##### <pre>Возвращает</pre>
Экземпляр [BotResults](https://tl.liveproto.dev/type/messages.BotResults) с результатами inline query и хелпером `click`

##### <pre>Пример</pre>
```php
$results = $client->inline_query(bot : '@like',query : 'Do you enjoy working with LiveProto ?');

$resultSent = $results->click(index : 0); // Clicks the first result

$resultSent =  $results->click(type : 'article'); // Click on the first result with the type article

$resultSent = $results->click(type : 'article',index : 1); // Click on the second result with the type article

$resultSent->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_prepared_inline_message()

Получает результат подготовленного inline-сообщения для бота и позволяет отправить его в чат через хелпер `click`

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> В результате есть замыкание `click`, оно также принимает дополнительные параметры (mixed ...$args), которые передаются в метод [click_inline](ru/methods.md#click_inline)

##### <pre>Аргументы</pre>
- bot(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Имя пользователя, ID или сущность бота, inline-результаты которого вам нужны

- id(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - ID подготовленного inline-результата [PreparedInlineMessage](https://core.telegram.org/bots/api#preparedinlinemessage)

##### <pre>Возвращает</pre>
Экземпляр [PreparedInlineMessage](https://tl.liveproto.dev/type/messages.PreparedInlineMessage) с замыканием `click`

##### <pre>Пример</pre>
```php
$result = $client->get_prepared_inline_message(bot : '@like',id : 'some-result-id');

$result->click(peer : '@LiveProtoChat');
```

---

## click_inline()

Нажимает (отправляет) выбранный inline-результат в чат

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> Эту функцию лучше не использовать напрямую, потому что её замыкание предназначено для результатов методов, связанных с inline query. В результате есть замыкание `click`, оно также принимает дополнительные параметры (mixed ...$args), которые передаются в метод [click_button](ru/methods.md#click_button)

##### <pre>Аргументы</pre>
- query_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID сессии inline query

- id(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - ID результата, который нужно отправить

- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Целевой peer (чат), куда будет отправлен результат

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [sendInlineBotResult](https://tl.liveproto.dev/method/messages.sendInlineBotResult)

##### <pre>Возвращает</pre>
Экземпляр [Updates](https://tl.liveproto.dev/type/Updates), возможно с замыканием `click` для нажатия кнопок

##### <pre>Пример</pre>
```php
$result = $client->click_inline(query_id : 123456789,id : 'result-id',peer : '@LiveProtoChat');

$result->click(text : '👍'); // Clicking on the buttons of the result that has been sent
```

---

## get_input_peer()

Возвращает объект input peer (InputPeerUser, InputPeerChat и т. д.) для указанного идентификатора peer

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Имя пользователя, ID пользователя, номер телефона, приватная ссылка-приглашение, `me` или объект, представляющий peer

- hash(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Access hash, который используется, когда peer не сохранён в сессии (обычно не нужен)

##### <pre>Возвращает</pre>
Экземпляр [InputPeer](https://tl.liveproto.dev/type/InputPeer)

##### <pre>Пример</pre>
```php
$inputPeer = $client->get_input_peer(null); // inputPeerEmpty //

$inputPeer = $client->get_input_peer('me'); // inputPeerSelf //
$inputPeer = $client->get_input_peer('bot'); // inputPeerSelf //

$inputPeer = $client->get_input_peer('@username'); // inputPeerChannel //
$inputPeer = $client->get_input_peer('+42777'); // inputPeerUser //

$inputPeer = $client->get_input_peer(777000); // inputPeerUser //
```

---

## get_input_peer_from_message()

Определяет min peer, который был замечен в определённом сообщении определённого чата

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- message(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект сообщения, экземпляр [Message](https://tl.liveproto.dev/type/Message)

##### <pre>Возвращает</pre>
Экземпляр [InputPeer](https://tl.liveproto.dev/type/InputPeer)

##### <pre>Пример</pre>
```php
$inputPeer = $client->get_input_peer_from_message(message : $message);
```

---

## get_peer()

Возвращает найденный объект peer (user, chat или channel) для указанного peer

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Имя пользователя, ID пользователя или объект peer

##### <pre>Возвращает</pre>
Экземпляр [User](https://tl.liveproto.dev/constructor/user), [Chat](https://tl.liveproto.dev/constructor/chat) или [Channel](https://tl.liveproto.dev/constructor/channel)

##### <pre>Пример</pre>
```php
$peer = $client->get_peer('@example_user');
```

---

## get_full_peer()

Получает полную информацию о peer, включая все данные профиля и настройки

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer, для которого запрашивается полная информация (имя пользователя, ID или объект)

##### <pre>Возвращает</pre>
Экземпляр [UserFull](https://tl.liveproto.dev/constructor/userFull) или [ChatFull](https://tl.liveproto.dev/constructor/chatFull) или [ChannelFull](https://tl.liveproto.dev/constructor/channelFull)

##### <pre>Пример</pre>
```php
var_dump($client->get_full_peer('@LiveProto'));
```

---

## get_peer_id()

Извлекает уникальный идентификатор (ID) из переданного peer

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer (ID, имя пользователя или объект)

##### <pre>Возвращает</pre>
Целое число, представляющее ID user/chat/channel Telegram

##### <pre>Пример</pre>
```php
var_dump($client->get_peer_id('@LiveProto'));
```

---

## get_peer_type()

Возвращает тип peer (user, chat или channel) на основе входного значения

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Целевой peer для анализа

##### <pre>Возвращает</pre>
Значение enum [`PeerType`](ru/enums.md#PeerType)

##### <pre>Пример</pre>
```php
var_dump($client->get_peer_type('@LiveProto')); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)
```

---

## send_secret_message()

Отправляет текстовое сообщение в секретном чате со сквозным шифрованием и таймером самоуничтожения

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Получатель секретного сообщения (ID пользователя, имя пользователя или объект user)

- message(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Текст, который отправляется в секретном чате

- ttl(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Time-to-live (самоуничтожение) сообщения, в секундах

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage)

##### <pre>Возвращает</pre>
Экземпляр [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_message(peer : $peer,message : 'This will vanish soon!',ttl : 10);
```

---

## send_secret_file()

Отправляет файл с подписью в секретном чате, со сквозным шифрованием

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> Пожалуйста, используйте вместо него метод [send_secret_media](ru/methods.md#send_secret_media)

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Получатель файла (ID пользователя, имя пользователя или объект user)

- file(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект файла для отправки, экземпляр [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

- message(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Подпись или описание файла

- ttl(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Время в секундах до самоуничтожения сообщения после просмотра

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [decryptedMessage](https://tl.liveproto.dev/constructor/secret.decryptedMessage)

##### <pre>Возвращает</pre>
Экземпляр [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$path = './file.unknown';

list($file,$key,$iv) = $client->upload_secret_file(path : $path);

$attributes = array($client->secret->documentAttributeFilename(file_name : $path));

$media = $client->secret->decryptedMessageMediaDocument(thumb : strval(null),thumb_w : 0,thumb_h : 0,mime_type : mime_content_type($path),size : filesize($path),key : $key,iv : $iv,attributes : $attributes,caption : 'The caption');

$client->send_secret_file(peer : $peer,file : $file,message : 'The caption',ttl : 10,media : $media);
```

---

## send_secret_media()

Отправляет фото, видео, аудио или документ в секретном чате с шифрованием и самоуничтожением

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Получатель (ID пользователя, имя пользователя или объект)

- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь к медиафайлу в локальной файловой системе

- caption(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Текст подписи к медиа

- ttl(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Таймер самоуничтожения в секундах

##### <pre>Возвращает</pre>
Экземпляр [SentEncryptedMessage](https://tl.liveproto.dev/type/messages.SentEncryptedMessage)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->send_secret_media(peer : $peer,path : './file.unknown',caption : 'The caption',ttl : 10);
```

---

## start_secret_chat()

Начинает новую сессию секретного чата (рукопожатие Diffie-Hellman)

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> Секретные чаты, запрошенные другими пользователями, принимаются автоматически

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Пользователь, с которым начинается секретный чат (ID, имя пользователя или объект)

##### <pre>Возвращает</pre>
Экземпляр [EncryptedChat](https://tl.liveproto.dev/type/EncryptedChat)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->start_secret_chat(peer : $peer);
```

---

## close_secret_chat()

Закрывает активный секретный чат и уничтожает ключи

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer, секретный чат с которым нужно закрыть

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [discardEncryption](https://tl.liveproto.dev/method/messages.discardEncryption)

##### <pre>Возвращает</pre>
Bool

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->close_secret_chat(peer : $peer);
```

---

## getTTL()

Получает TTL сообщений в секретном чате, если он не задан, возвращается history TTL аккаунта по умолчанию

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer, TTL которого вы хотите получить

##### <pre>Возвращает</pre>
Целочисленное значение TTL (секунды)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$ttl = $client->getTTL(peer : $peer);
```

---

## send_action()

Отправляет service action в секретном чате (набор текста, установка TTL, удаление сообщений, ...)

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer секретного чата (ID пользователя, имя пользователя или объект user)

- action(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Должен быть объектом типа [DecryptedMessageAction](https://tl.liveproto.dev/type/secret.DecryptedMessageAction)

##### <pre>Возвращает</pre>
Void

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$action = $client->secret->decryptedMessageActionSetMessageTTL(ttl_seconds : 60);

$client->send_action(peer : $peer,action : $action);
```

---

## get_secret_chat()

Получает сохранённое состояние секретного чата для указанного peer

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer, секретный чат с которым вы хотите получить

##### <pre>Возвращает</pre>
Массив, представляющий состояние секретного чата, такой же, как у [get_secret](ru/methods.md#get_secret)

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$chat = $client->get_secret_chat(peer : $peer);

var_dump($chat);
```

---

## get_secret()

Получает сохранённое состояние секретного чата по его ID

Доступно для:
- [x] Пользователи
- [ ] Боты

> [!NOTE]
> Если секретный чат не найден, выбрасывается исключение

##### <pre>Аргументы</pre>
- chat_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - ID секретного чата или ID пользователя, которому он принадлежит

##### <pre>Возвращает</pre>
Массив, представляющий состояние секретного чата (`id`, `access_hash`, `peer`, `auth_key`, `layer`, `ttl`, ...), его ключ `rekey` — один из вариантов [`RekeyState`](ru/enums.md#RekeyState)

##### <pre>Пример</pre>
```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## remove_secret_chat()

Удаляет данные секретного чата для конкретного peer

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Peer, secret-данные которого нужно удалить

##### <pre>Возвращает</pre>
Void

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$client->remove_secret_chat(peer : $peer);
```

---

## perform_upload()

Выполняет отправку на сервер с запрошенным видом передачи. Делегирует работу обработчикам отправки file, stream или callback. Возвращаемое значение зависит от выбранного вида передачи

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- source(<small>mixed</small>) <kbd style="color : red">обязательный</kbd> :
  - Источник содержимого для отправки. Может быть локальным путём или колбэком

- size(<small>int</small>) <kbd onclick = "alert('по умолчанию : -1')">необязательный</kbd> :
  - Полный размер содержимого в байтах. Для неизвестных / потоковых источников используйте отрицательное значение / ноль

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - ID дата-центра для отправки (при null клиент выбирает его сам)

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк, вызываемый с прогрессом отправки (процент в виде float)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ шифрования (используется для secret / зашифрованных отправок или шифрования CDN)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный вектор инициализации (IV) для шифрования

- transfer_kind(<small>TransferKind</small>) <kbd onclick = "alert('по умолчанию : TransferKind::FILE')">необязательный</kbd> :
  - Как передавать данные: file (чтение), stream (генератор) или callback (результат, полученный при его вызове), см. [`TransferKind`](ru/enums.md#TransferKind)

##### <pre>Возвращает</pre>
Экземпляр [inputFile](https://tl.liveproto.dev/type/InputFile) или [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile), при стриминге в зависимости от `transfer_kind` возвращается [Generator](https://www.php.net/manual/en/class.generator)

##### <pre>Пример</pre>
```php
$client->perform_upload(source : '/temp/file.bin');
```

---

## upload_chunks()

Отправляет данные по чанкам, используя несколько соединений/параллелизм, и поддерживает обработку CDN/Big-file. Отдаёт запросы чанков и в конце возвращает InputFile/InputFileBig или вариант InputEncryptedFile в зависимости от шифрования и размера

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Этот метод является генератором: вызывающий код должен отправлять в него байты чанков `$generator->send($buffer)`. Он занимается разбиением на чанки, необязательным AES-шифрованием, контрольными суммами md5 для небольших файлов и по завершении создаёт нужный серверный дескриптор файла

##### <pre>Аргументы</pre>
- size(<small>int</small>) <kbd onclick = "alert('по умолчанию : -1')">необязательный</kbd> :
  - Полный размер в байтах. Отрицательное значение / ноль означает неизвестный размер / стриминг. Используется для выбора размера чанков и логики big-file

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - ID дата-центра, в который выполняется отправка. При null используется DC клиента по умолчанию

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк, вызываемый с процентом прогресса. Возврат / await значения false может отменить отправку

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ AES, если он указан, чанки будут зашифрованы (используется для secret-отправок или шифрования CDN)

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный AES IV, используется вместе с `key` для шифрования

- offset(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение в байтах, с которого должна начаться отправка (полезно для возобновления или отправки по диапазонам)

- limit(<small>int</small>) <kbd onclick = "alert('по умолчанию : 512')">необязательный</kbd> :
  - Максимальный размер чанка запроса (KB), по которому вычисляются запрашиваемые / отправляемые байты, внутри выравнивается и умножается на 1024

##### <pre>Возвращает</pre>
[Generator](https://www.php.net/manual/en/class.generator), который отдаёт текущее смещение, а ключом служит количество байтов, которое он ожидает (отправляйте в него байты чанков). По завершении возвращает экземпляр [inputFile](https://tl.liveproto.dev/type/InputFile) или [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

##### <pre>Пример</pre>
```php
$path = './video.mp4';

$stream = fopen($path,'r');

$generator = $client->upload_chunks(size : filesize($path));

while($generator->valid()){
	$generator->send(fread($stream,$generator->key()));
}

$result = $generator->getReturn();

var_dump($result);
```

---

## upload_callback()

Удобная обёртка, которая передаёт в upload_chunks данные, выдаваемые пользовательским callable. Этот callable получает (offset, limit) и должен вернуть байты следующего чанка для отправки

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- lambda(<small>callable</small>) <kbd style="color : red">обязательный</kbd> :
  - Callable, вызываемый для получения каждого чанка. Сигнатура: function(offset,limit): string | null — верните null, чтобы сообщить о завершении

- size(<small>int</small>) <kbd onclick = "alert('по умолчанию : -1')">необязательный</kbd> :
  - Полный размер в байтах (или -1 для стриминга)

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ID дата-центра для отправок

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный колбэк прогресса, получающий проценты

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ шифрования для потока отправки

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный IV, используемый для шифрования

##### <pre>Возвращает</pre>
Возвращает то, что возвращает внутренний генератор `upload_chunks` — обычно экземпляр [inputFile](https://tl.liveproto.dev/type/InputFile) или [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

##### <pre>Пример</pre>
```php
$stream = fopen('./video.mp4','r');

$result = $client->upload_callback(function(int $offset,int $limit) use($stream) : string | null {
	if(fseek($stream,$offset,SEEK_SET) === 0){
		return fread($stream,$limit);
	} else {
		return null;
	}
});
```

---

## upload_file()

Отправляет файл на серверы Telegram

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь к файлу на локальном диске

- dc_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - ID дата-центра для отправки (при null клиент выбирает его сам)

- progresscallback(<small>callable</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательная функция для получения обновлений прогресса (процент)

- key(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный ключ шифрования AES, если файл нужно зашифровать

- iv(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный вектор инициализации (IV) для шифрования

##### <pre>Возвращает</pre>
Экземпляр [inputFile](https://tl.liveproto.dev/type/InputFile) или [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile)

##### <pre>Пример</pre>
```php
$start = microtime(true);

$client->upload_file(path : './file.mp4',progresscallback : function(float $percent) use($start) : bool {
	$finish = microtime(true);

	echo 'Process progress percentage : ' , intval($percent) , '%' , PHP_EOL;

	/* If the output is false the process will stop , so I wrote a timeout example here for 2 minutes */
	return boolval($finish - $start < 2 * 60);
});
```

---

## upload_secret_file()

Шифрует и отправляет на сервер файл для секретных чатов, возвращает metadata и данные шифрования

Доступно для:
- [x] Пользователи
- [ ] Боты

##### <pre>Аргументы</pre>
- path(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Путь к файлу на локальном диске, который нужно зашифровать и отправить

- ...arguments(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные параметры, которые вы укажете, будут переданы в [upload_file](ru/methods.md#upload_file)

##### <pre>Возвращает</pre>
Массив, содержащий экземпляр [InputEncryptedFile](https://tl.liveproto.dev/type/InputEncryptedFile), key и iv

##### <pre>Пример</pre>
```php
$peer = $client->get_input_peer('@TakNone');

$path = './file.unknown';

list($file,$key,$iv) = $client->upload_secret_file(path : $path);

$attributes = array($client->secret->documentAttributeFilename(file_name : $path));

$media = $client->secret->decryptedMessageMediaDocument(thumb : strval(null),thumb_w : 0,thumb_h : 0,mime_type : mime_content_type($path),size : filesize($path),key : $key,iv : $iv,attributes : $attributes,caption : 'The caption');

$client->send_secret_file(peer : $peer,file : $file,message : 'The caption',ttl : 10,media : $media);
```

---

## send_content()

Отправляет текст или медиа указанному peer, длинный текст разбивается на части и отправляется несколькими сообщениями. Поддерживает режимы разбора (HTML / Markdown), загруженное медиа или существующие медиа-объекты и возвращает либо один Updates, либо массив Updates, когда отправлено несколько сообщений

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Текст сообщения делится на части по 4096 байт. Если он помещается в подпись к медиа, это значение уменьшается до 1024 символов, и в результате функция вернёт массив объектов

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Целевой peer (имя пользователя, ID или объект peer)

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Это может быть текст сообщения или подпись к медиа

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный режим разбора для форматирования (например, "HTML", "Markdown", "MarkdownV2"), метод преобразует текст в entities, когда это поддерживается

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Либо путь к локальному файлу для отправки, либо существующий объект типа [MessageMedia](https://tl.liveproto.dev/type/MessageMedia), либо null, если медиа нет

- send_as(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Отправить это сообщение от имени указанного peer

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Объект [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) или массив, ключи которого — аргументы [create_reply_markup](ru/methods.md#create_reply_markup), например `['inline_keyboard'=>$rows]` или `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('по умолчанию : FileType::DOCUMENT')">необязательный</kbd> :
  - Указывает, как обращаться со строковым медиа (document, photo и т. д.), использует enum [`FileType`](ru/enums.md#FileType)

- uploaded(<small>array</small>) <kbd onclick = "alert('по умолчанию : array()')">необязательный</kbd> :
  - Необязательный массив metadata / опций загрузки, передаваемый в [get_input_media_uploaded](ru/methods.md#get_input_media_uploaded) (например, attributes)

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Дополнительные variadic-аргументы, передаваемые в низкоуровневые вызовы [`sendMessage`](https://tl.liveproto.dev/method/messages.sendMessage) / [`sendMedia`](https://tl.liveproto.dev/method/messages.sendMedia) (например, schedule_date)

##### <pre>Возвращает</pre>
Экземпляр [Updates](https://tl.liveproto.dev/type/Updates) или массив экземпляров [Updates](https://tl.liveproto.dev/type/Updates), когда отправлено несколько сообщений

##### <pre>Пример</pre>
```php
$client->send_content(peer : '@TakNone',message : 'Hello <b>world</b> !',parse_mode : 'HTML'); // send text only

$client->send_content(peer : '@TakNone',message : 'Choose one',reply_markup : ['inline_keyboard'=>[[['text'=>'Docs','url'=>'https://docs.liveproto.dev'],['text'=>'Click me','callback_data'=>'clicked']]]]); // send an inline keyboard ( bots )

$attributes = array($client->documentAttributeVideo(duration : 60,w : 512,h : 512)); // this is optional

$client->send_content(peer : '@LiveProtoChat',message : 'This is the media caption',media : './video.mp4',uploaded : ['attributes'=>$attributes]); // send an uploaded media ( path ) as a document with extra upload options
```

---

## edit_content()

Редактирует существующее сообщение в чате, канале, группе или личной переписке

Доступно для:
- [x] Пользователи
- [x] Боты

> [!NOTE]
> Поддерживает редактирование текста, медиа, entities форматирования и reply markup

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Целевой чат, в котором находится сообщение

- id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Идентификатор сообщения, которое нужно отредактировать

- message(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Новый текст сообщения

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Режим разбора для форматирования, поддерживаемые значения: HTML, Markdown

- media(<small>string</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Новое медиа для прикрепления. Может быть путём к локальному файлу или объектом типа [MessageMedia](https://tl.liveproto.dev/type/MessageMedia)

- reply_markup(<small>array</small>,<small>object</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Объект [ReplyMarkup](https://tl.liveproto.dev/type/ReplyMarkup) или массив, ключи которого — аргументы [create_reply_markup](ru/methods.md#create_reply_markup), например `['inline_keyboard'=>$rows]` или `['keyboard'=>$rows,'resize'=>true]`

- file_type(<small>FileType</small>) <kbd onclick = "alert('по умолчанию : FileType::DOCUMENT')">необязательный</kbd> :
  - Тип файла, используемый при отправке локального медиафайла на сервер, использует enum [`FileType`](ru/enums.md#FileType)

- uploaded(<small>array</small>) <kbd onclick = "alert('по умолчанию : array()')">необязательный</kbd> :
  - Дополнительные параметры загрузки, передаваемые в [get_input_media_uploaded](ru/methods.md#get_input_media_uploaded)

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Дополнительные variadic-аргументы, передаваемые в низкоуровневый [`editMessage`](https://tl.liveproto.dev/method/messages.editMessage)

##### <pre>Возвращает</pre>
Экземпляр [Updates](https://tl.liveproto.dev/type/Updates)

##### <pre>Пример</pre>
```php
$client->edit_content(
	peer : 'me',
	id : 123,
	message : '<b>Updated text</b>',
	parse_mode : 'html'
);
```

---

## send_message_draft()

Отправляет typing action с draft, который показывает пользователю черновик сообщения, не отправляя само сообщение

Доступно для:
- [ ] Пользователи
- [x] Боты

> [!NOTE]
> Использует sendMessageTextDraftAction и messages.setTyping. Полезно для AI-ассистентов, предпросмотра набора текста и совместного редактирования

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Целевой чат, в котором должен появиться черновик

- draft_id(<small>int</small>) <kbd style="color : red">обязательный</kbd> :
  - Уникальный идентификатор черновика, по которому Telegram отслеживает черновик, используйте тот же, чтобы обновить тот же черновик

- message(<small>string</small>) <kbd style="color : red">обязательный</kbd> :
  - Текст черновика для отображения

- parse_mode(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Режим разбора для форматирования, поддерживаемые значения: HTML, Markdown

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Дополнительные variadic-аргументы, передаваемые в низкоуровневый [`setTyping`](https://tl.liveproto.dev/method/messages.setTyping)

##### <pre>Возвращает</pre>
Булево значение или массив булевых значений, показывающих, был ли draft action успешно доставлен

##### <pre>Пример</pre>
```php
$client->send_message_draft(
	peer : '@TakNone',
	draft_id : 123456,
	message : 'Typing a *long* response...',
	parse_mode : 'markdown'
);
```

---

## fetch_messages()

Получает сообщения с множеством необязательных фильтров (ID, текстовый запрос, ответы, дата, диапазоны ID и т. д.), возвращает итератор, который отдаёт объекты сообщений, подходящие под фильтры

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Целевой peer (имя пользователя, ID или объект peer), если не указан, запрос не ограничивается одним чатом (глобальный поиск, сообщения по ID, отправленные медиа)

- offset_peer(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Peer, используемый как смещение для пагинации

- offset(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Количество сообщений, которые нужно пропустить, используется для пагинации

- offset_id(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение по ID сообщения, используется для выборки относительно конкретного сообщения

- offset_date(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Смещение по дате (unix timestamp), используется для пагинации

- limit(<small>int</small>) <kbd onclick = "alert('по умолчанию : 100')">необязательный</kbd> :
  - Максимальное количество сообщений, получаемых за один запрос / пакет

- min_id(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Минимальный ID сообщения (отсекает более старые сообщения)

- max_id(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Максимальный ID сообщения (отсекает более новые сообщения)

- min_date(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Минимальная unix-дата (timestamp)

- max_date(<small>int</small>) <kbd onclick = "alert('по умолчанию : 0')">необязательный</kbd> :
  - Максимальная unix-дата (timestamp)

- unread_mentions(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, включаются только сообщения с непрочитанными упоминаниями

- unread_reactions(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, включаются только сообщения с непрочитанными реакциями

- recent_locations(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, включаются недавние сообщения с геопозицией (используется для списка live location)

- posts(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, выполняется поиск по постам публичных каналов с помощью `query` или параметра `hashtag`

- search(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, вызов выполняет поиск (влияет на то, как интерпретируются query / filter)

- saved(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, запрашиваются сообщения saved dialog для `peer` (ваши Saved Messages)

- scheduled(<small>bool</small>) <kbd onclick = "alert('по умолчанию : false')">необязательный</kbd> :
  - Если true, запрашиваются отложенные сообщения `peer`

- id(<small>array&lt;int&gt;</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный список ID сообщений для точной выборки, если он указан, вызов возвращает именно эти сообщения (Vector из int)

- filter(<small>object&lt;MessagesFilter&gt;</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный объект фильтра ([`MessagesFilter`](https://tl.liveproto.dev/type/MessagesFilter)) для ограничения типов сообщений (фото, видео, gif и т. д.)

- query(<small>string</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Текстовый запрос для текстового поиска (используется только если `search` / `posts` равен true или в особых случаях)

- reply_to(<small>int</small>,<small>bool</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Если задан id сообщения, запрашиваются ответы на это сообщение, если true вместе с `id`, запрашиваются сообщения, на которые отвечают эти ID

- shortcut_id(<small>int</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный идентификатор quick reply shortcut для получения сообщений этого shortcut

- hashgen(<small>Closure</small>,<small>array</small>,<small>null</small>) <kbd onclick = "alert('по умолчанию : null')">необязательный</kbd> :
  - Необязательный генератор hash (Closure или массив индексов), используемый для кеширования / проверки наборов сообщений

- ...args(<small>mixed</small>) <kbd onclick = "alert('по умолчанию : empty')">необязательный</kbd> :
  - Любые дополнительные variadic-параметры, которые передаются в низкоуровневые вызовы

##### <pre>Возвращает</pre>
Итератор, возвращающий экземпляры [Message](https://tl.liveproto.dev/type/Message)

##### <pre>Пример</pre>
```php
$messages = $client->fetch_messages(peer : '@TakNone',unread_mentions : true);

$messages = $client->fetch_messages(posts : true,hashtag : 'liveproto');

$messages = $client->fetch_messages(peer : '@LiveProto',id : [13,22]);

$messages = $client->fetch_messages(peer : 'me',scheduled : true);

$messages = $client->fetch_messages(search : true,query : 'LiveProto');

$messages = $client->fetch_messages(peer : '@LiveProtoChat',reply_to : 23);

/*
 * Now let's look at the results of each of the above models
 * All of these results are of the Message type
 */
foreach($messages as $message){
	try {
		echo json_encode($message,flags : JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) , PHP_EOL;
	} catch(Throwable){
		var_dump($message);
	}
}
```

---

## get_input_channel()

Находит и возвращает объект input channel для использования в методах API

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- channel(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Идентификатор канала (имя пользователя, ID или сущность канала)

##### <pre>Возвращает</pre>
Экземпляр [InputChannel](https://tl.liveproto.dev/type/InputChannel)

##### <pre>Пример</pre>
```php
$inputChannel = $client->get_input_channel('@Telegram');
```

---

## get_input_channel_from_message()

Определяет min channel, который был замечен в определённом сообщении определённого чата

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- message(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект сообщения, экземпляр [Message](https://tl.liveproto.dev/type/Message)

##### <pre>Возвращает</pre>
Экземпляр [InputChannel](https://tl.liveproto.dev/type/InputChannel)

##### <pre>Пример</pre>
```php
$inputChannel = $client->get_input_channel_from_message(message : $message);
```

---

## get_input_user()

Находит и возвращает объект input user для использования в методах API

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- user(<small>string</small>,<small>int</small>,<small>null</small>,<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Идентификатор пользователя (имя пользователя, ID или полный объект user)

##### <pre>Возвращает</pre>
Экземпляр [InputUser](https://tl.liveproto.dev/type/InputUser)

##### <pre>Пример</pre>
```php
$inputPeer = $client->get_input_peer('me');

$inputUser = $client->get_input_user('@LiveProtoBot');

$client->messages->startBot(bot : $inputUser,peer : $inputPeer,start_param : 'love',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

---

## get_input_user_from_message()

Определяет min user, который был замечен в определённом сообщении определённого чата

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Аргументы</pre>
- message(<small>object</small>) <kbd style="color : red">обязательный</kbd> :
  - Объект сообщения, экземпляр [Message](https://tl.liveproto.dev/type/Message)

##### <pre>Возвращает</pre>
Экземпляр [InputUser](https://tl.liveproto.dev/type/InputUser)

##### <pre>Пример</pre>
```php
$inputUser = $client->get_input_user_from_message(message : $message);
```

---

## get_me()

Возвращает текущего авторизованного пользователя или бота

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Возвращает</pre>
Экземпляр [User](https://tl.liveproto.dev/constructor/user)

##### <pre>Пример</pre>
```php
var_dump($client->get_me());
```

---

## is_bot()

Проверяет, авторизован ли текущий клиент как бот

Доступно для:
- [x] Пользователи
- [x] Боты

##### <pre>Возвращает</pre>
Возвращает true, если клиент является ботом, и false, если пользователем

##### <pre>Пример</pre>
```php
var_dump($client->is_bot());
```

---

?> Примечание: то, что вы прочитали, — это только собственные методы, созданные библиотекой, а не методы, которые можно вызывать напрямую ! [Вызов raw-функций](ru/invoking.md)
