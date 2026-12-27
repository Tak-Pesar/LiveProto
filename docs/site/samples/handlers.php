<?php

use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;
use Tak\Liveproto\Filters\Events\NewMessage;
use Tak\Liveproto\Filters\Events\CallbackQuery;
use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

final class UpdateHandler {
	#[Filter(new NewMessage(new Command('start')))]
	public function newMessage(Incoming & IsPrivate $update) : void {
		list($message,$entities) = $update->markdown('👋 **Hello** , welcome to [LiveProto](https://t.me/LiveProtoChat) !');
		$update->reply(message : $message,entities : $entities);
	}
	#[Filter(new CallbackQuery())]
	public function callbackQuery(IsPrivate $update) : void {
		$update->reaction('❤️');
	}
}

$client->addHandler(new UpdateHandler);

$client->start();
