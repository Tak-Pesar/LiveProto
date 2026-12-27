# Formatting

> Telegram does not understand HTML or Markdown , a formatted text is a plain text with a list of [entities](https://tl.liveproto.dev/#/type/MessageEntity) , the library has two parsers that make them for you

---

## Using a parser

> The easy way is the `parse_mode` parameter of the [library methods](en/messages.md) and the [bound methods](en/bound.md)

```php
$client->send_content(peer : 'me',message : '<b>Bold</b> and <i>italic</i>',parse_mode : 'html');

$client->send_content(peer : 'me',message : '**Bold** and _italic_',parse_mode : 'markdown');
```

> For the [raw methods](en/invoking.md) call the parser yourself , it returns the plain text and the entities

```php
list($message,$entities) = $client->html('<b>Bold</b> and <i>italic</i>');

$client->messages->sendMessage(peer : $client->get_input_peer('me'),message : $message,entities : $entities,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));

list($message,$entities) = $client->markdown('**Bold** and _italic_');
```

?> Note, The values of `parse_mode` are `html` ( or `htm` ) and `markdown` ( or `md` , `markdownv2` ) , they are not case sensitive

---

## HTML

| Style | Tags |
|------------|------------|
| Bold | `<b>` `<strong>` `<bold>` |
| Italic | `<i>` `<em>` `<italic>` |
| Underline | `<u>` `<ins>` `<underline>` |
| Strikethrough | `<s>` `<del>` `<strike>` |
| Spoiler | `<spoiler>` `<tg-spoiler>` `<span class = "tg-spoiler">` |
| Inline code | `<code>` |
| Code block | `<pre>` , with the language `<pre language = "php">` or `<pre><code class = "language-php">` |
| Quote | `<blockquote>` `<q>` `<quote>` , collapsed with `<blockquote expandable>` |
| Link | `<a href = "https://liveproto.dev">` |
| Mention of a user | `<a href = "tg://user?id=777000">` or `<a href = "mention:777000">` |
| Custom emoji | `<tg-emoji emoji-id = "5233599134019100925">👋</tg-emoji>` or `<emoji id = "...">` |
| Date and time | `<tg-time unix = "1767225600" format = "wDT">text</tg-time>` or `<time>` |
| New line | `<br>` |

```php
$text = <<<'HTML'
<b>Bold</b> , <i>italic</i> , <u>underline</u> , <s>strike</s> , <spoiler>spoiler</spoiler>
<code>inline code</code>
<pre language = "php">echo 'Hello';</pre>
<blockquote>A quote</blockquote>
<a href = "https://t.me/LiveProto">A link</a> and <a href = "tg://user?id=777000">a mention</a>
<tg-emoji emoji-id = "5233599134019100925">👋</tg-emoji>
HTML;

$client->send_content(peer : 'me',message : $text,parse_mode : 'html');
```

!> The text must be a well formed HTML , every tag has to be closed and the `&` and `<` characters of your own text must be escaped , otherwise a `ParseError` is thrown

- The names of the tags are case sensitive , write them in lower case
- A tag that is not in the table is ignored and its text is kept

> Escape the texts that come from somewhere else with `html_escape`

```php
$name = $client->html_escape('Tom & <Jerry>');

$client->send_content(peer : 'me',message : 'Hello <b>'.$name.'</b>',parse_mode : 'html');
```

---

## Markdown

| Style | Syntax |
|------------|------------|
| Bold | `**text**` or `*text*` |
| Italic | `_text_` |
| Underline | `__text__` |
| Strikethrough | `~~text~~` |
| Spoiler | `\|\|text\|\|` |
| Inline code | `` `text` `` |
| Code block | Three backticks before and after , with the language right after the first three |
| Quote | `"text"` or `''text''` |
| Link | `[text](https://liveproto.dev)` |
| Mention of a user | `[text](tg://user?id=777000)` or `[text](mention:777000)` |
| Custom emoji | `[👋](tg://emoji?id=5233599134019100925)` or `[👋](emoji:5233599134019100925)` |
| Date and time | `[text](tg://time?unix=1767225600&format=wDT)` or `[text](time:1767225600&format:wDT)` |

````php
$text = <<<'MARKDOWN'
**Bold** , _italic_ , __underline__ , ~~strike~~ , ||spoiler||
`inline code`
```php
echo 'Hello';
```
"A quote"
[A link](https://t.me/LiveProto) and [a mention](tg://user?id=777000)
[👋](tg://emoji?id=5233599134019100925)
MARKDOWN;

$client->send_content(peer : 'me',message : $text,parse_mode : 'markdown');
````

- A character that has a `\` before it is not a style any more
- Escape the texts that come from somewhere else with `markdown_escape`

```php
$name = $client->markdown_escape('snake_case_name');

$client->send_content(peer : 'me',message : 'Hello **'.$name.'**',parse_mode : 'markdown');
```

!> A `"` starts a quote in this Markdown , so escape the quotation marks of a normal text or use HTML for it

---

## Date and time

> A date entity shows a moment in the time zone and the language of each reader , the `format` says how it is shown

| Letter | Meaning |
|------------|------------|
| `r` | Relative , like `in 2 hours` , it is used alone |
| `w` | The day of the week |
| `d` | The short date |
| `D` | The long date |
| `t` | The short time |
| `T` | The long time |

```php
$time = time() + 3600;

$client->send_content(peer : 'me',message : 'The sale ends <tg-time unix = "'.$time.'" format = "r">soon</tg-time> , on <tg-time unix = "'.$time.'" format = "wDt">that day</tg-time>',parse_mode : 'html');
```

?> Note, The letters are written in this order : `w` , then `d` or `D` , then `t` or `T` , without the `format` the default form of the application is used

---

## Reading the entities

> For a message you received , `format_entities` gives you each entity with the part of the text it covers

```php
#[Filter(new NewMessage())]
function newMessage(Incoming & HasEntity $update) : void {
	foreach($update->message->format() as $entity){
		echo $entity->getClass(),' : ',$entity->text,PHP_EOL;
	}
}
```

- `$update->message->format()` is the same as `$client->format_entities($update->message->message,$update->message->entities)`
- The `offset` and the `length` of an entity are counted in UTF-16 units and not in bytes , that is why the library cuts the text for you
