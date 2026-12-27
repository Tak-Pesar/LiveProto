<?php

use Tak\Liveproto\Errors\RpcError;

use function Tak\Asyncio\delay;

try {
	sendmessage:
	$peer = $client->get_input_peer('@TakNone');
	$client->messages->sendMessage(peer : $peer,message : 'Hello',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
} catch(RpcError $error){
	if($error->getCode() == 420){
		delay($error->getValue());
		goto sendmessage;
	}
}
