<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tests;

use Tak\Liveproto\Network\Sender;

use Tak\Liveproto\Network\TcpTransport;

use Tak\Liveproto\Enums\Authentication;

use Tak\Liveproto\Enums\MTProtoKeepAlive;

use Tak\Liveproto\Enums\ProtocolType;

use Tak\Liveproto\Errors\NetworkError;

use Tak\Liveproto\Errors\TransportError;

use Tak\Liveproto\Tl\MTRequest;

use Tak\Liveproto\Tl\Schema;

use function Tak\Asyncio\async;

use function Tak\Asyncio\await;

use function Tak\Asyncio\delay;

test('recovery : the first connection is retried until the data center is reachable',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 6);
	$dc = new MockDc;
	$dc->stop();
	$client = client($dc);
	$pending = async($client->connect(...));
	delay(0.6);
	same(false,$pending->isComplete());
	$dc->start();
	$pending->await();
	same(true,$client->connected);
	same('XX',$client->help->getNearestDc()->country);
	Suite::environment(CONNECT_ATTEMPTS : 2);
	$dc->stop();
	$other = client($dc);
	$error = throws(NetworkError::class,fn() : mixed => $other->connect(),'127.0.0.1:'.$dc->port);
	same(true,$error->recoverable);
	same(false,$other->connected);
});

test('recovery : a reset connection is replaced and the session stays the same',function() : void {
	foreach(array(false,true) as $reset):
		$dc = new MockDc;
		$client = client($dc);
		$client->connect();
		same(true,$client->account->updateStatus(offline : false));
		$dc->drop($reset);
		eventually(fn() : bool => $dc->accepted === 2 and $dc->count('help.getConfig') === 2);
		same(true,$client->account->updateStatus(offline : true));
		same(2,$dc->count('account.updateStatus'));
		same(1,count($dc->sessions));
		same(2,$dc->accepted);
		same(true,$client->connected);
		same(array(),$dc->violations);
	endforeach;
});

test('recovery : requests in flight are answered exactly once after a drop',function() : void {
	foreach(array(null,ProtocolType::ABRIDGED,ProtocolType::OBFUSCATED,ProtocolType::HTTP) as $protocol):
		$dc = new MockDc;
		$client = client($dc,protocol : $protocol);
		$client->connect();
		$dc->lost['account.updateStatus'] = 6;
		$pending = array_map(fn(int $index) : object => async(fn() : bool => $client->account->updateStatus(offline : boolval($index % 2))),range(1,6));
		eventually(fn() : bool => $dc->count('account.updateStatus') === 6);
		delay(0.05);
		same(array_fill(0,6,false),array_map(fn(object $future) : bool => $future->isComplete(),$pending));
		$dc->drop();
		same(array_fill(0,6,true),await($pending));
		same(6,$dc->count('account.updateStatus'));
		same(6,$dc->received['account.updateStatus'] - 6);
		same(1,count($dc->sessions));
		same(2,$dc->accepted);
		same(array(),$dc->violations);
	endforeach;
});

test('recovery : requests made while the connection is down wait for it',function() : void {
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	$dc->stop();
	eventually(fn() : bool => inside(inside($client,'sender'),'online') === false);
	$pending = array_map(fn(int $index) : object => async(fn() : bool => $client->account->updateStatus(offline : false)),range(1,4));
	delay(0.4);
	same(array_fill(0,4,false),array_map(fn(object $future) : bool => $future->isComplete(),$pending));
	same(0,$dc->count('account.updateStatus'));
	$dc->start();
	same(array_fill(0,4,true),await($pending));
	same(4,$dc->count('account.updateStatus'));
	same(0,$dc->duplicates);
	same(1,count($dc->sessions));
});

test('recovery : a connection that stopped answering is found by the ping',function() : void {
	Suite::environment(PING_INTERVAL : 1);
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	$dc->freeze();
	$started = microtime(true);
	same(true,$client->account->updateStatus(offline : false));
	$elapsed = microtime(true) - $started;
	truthy($elapsed > 1.5 and $elapsed < 6,'The stalled connection was noticed after '.round($elapsed,2).' seconds');
	same(1,$dc->count('account.updateStatus'));
	same(2,$dc->accepted);
	$dc->freeze();
	eventually(fn() : bool => $dc->accepted === 3,6,'An idle stalled connection was not replaced');
	same(true,$client->account->updateStatus(offline : true));
	same(1,count($dc->sessions));
	$dc = new MockDc;
	$client = client($dc,protocol : ProtocolType::HTTP);
	$client->connect();
	$dc->freeze();
	same(true,$client->account->updateStatus(offline : false));
	same(1,$dc->count('account.updateStatus'));
	same(2,$dc->accepted);
});

test('recovery : an idle connection is kept alive and renews its salt without reconnecting',function() : void {
	Suite::environment(PING_INTERVAL : 1);
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	same(1,$dc->received['getFutureSalts']);
	inside($client,'load')->salt_valid_until = time() + 30;
	(function() : void {
		$this->salts = array();
	})->call(inside($client,'sender'));
	delay(3.6);
	truthy($dc->pings >= 2,'Only '.$dc->pings.' pings were sent');
	same(2,$dc->received['getFutureSalts'],'The salt was not renewed while the connection was idle');
	same(1,$dc->accepted);
	same('XX',$client->help->getNearestDc()->country);
	same(1,$dc->accepted);
	$short = new MockDc;
	$short->validity = 61;
	$other = client($short);
	$other->connect();
	same(true,$other->account->updateStatus(offline : false));
	same(true,$other->account->updateStatus(offline : true));
	truthy($short->received['getFutureSalts'] <= 3,'The client kept asking for salts it could not use');
});

test('recovery : a frame that stops in the middle does not hang the client',function() : void {
	Suite::environment(READ_TIMEOUT : 1);
	foreach(array('cut','stall') as $fault):
		foreach(array(null,ProtocolType::OBFUSCATED) as $protocol):
			$dc = new MockDc;
			$client = client($dc,protocol : $protocol);
			$client->connect();
			$dc->faults []= $fault;
			$started = microtime(true);
			same(true,$client->account->updateStatus(offline : false));
			truthy(microtime(true) - $started < 5,'Recovering from a '.$fault.' frame took too long');
			same(1,$dc->count('account.updateStatus'));
			same(1,$dc->duplicates);
			same(2,$dc->accepted);
		endforeach;
	endforeach;
});

test('recovery : a damaged packet drops the connection instead of being processed',function() : void {
	foreach(array(null,ProtocolType::INTERMEDIATE,ProtocolType::OBFUSCATED) as $protocol):
		$dc = new MockDc;
		$client = client($dc,protocol : $protocol);
		$client->connect();
		$dc->faults []= 'garbage';
		same(true,$client->account->updateStatus(offline : false));
		same(1,$dc->count('account.updateStatus'));
		same(1,$dc->duplicates);
		same(2,$dc->accepted);
		same(1,count($dc->sessions));
	endforeach;
});

test('recovery : refused connections back off and repeated refusals fail the request',function() : void {
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	$dc->refusals = array(-404,-404);
	$started = microtime(true);
	same(true,$client->account->updateStatus(offline : false));
	truthy(microtime(true) - $started > 0.6,'The client did not wait between the refused connections');
	same(1,$dc->count('account.updateStatus'));
	same(3,$dc->accepted);
	$dc->refusals = array_fill(0,50,-429);
	$started = microtime(true);
	$error = throws(TransportError::class,fn() : mixed => $client->account->updateStatus(offline : true));
	same(429,$error->getCode());
	same(1,$dc->count('account.updateStatus'));
	$accepted = $dc->accepted;
	delay(2.5);
	truthy($dc->accepted - $accepted <= 4,'The client reconnected '.($dc->accepted - $accepted).' times in 2.5 seconds');
	$dc->refusals = array();
	eventually(fn() : bool => inside(inside($client,'sender'),'online'));
	same(true,$client->account->updateStatus(offline : true));
});

test('recovery : media connections reconnect only when needed and fail fast when they cannot',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 2);
	$dc = new MockDc;
	$holder = client($dc);
	$transport = new TcpTransport('127.0.0.1',$dc->port,2);
	$sender = new Sender($transport,inside($holder,'session'),$holder->handler,MTProtoKeepAlive::NONE);
	$call = fn() : mixed => $sender(new MTRequest('functions.help.getNearestDc'));
	try {
		same('XX',$call()->country);
		$dc->drop();
		delay(0.6);
		same(1,$dc->accepted);
		same('XX',$call()->country);
		same(2,$dc->accepted);
		$dc->stop();
		$started = microtime(true);
		$error = throws(NetworkError::class,$call);
		same(true,$error->recoverable);
		truthy(microtime(true) - $started < 4,'Failing took too long');
		$dc->start();
		same('XX',$call()->country);
		same(3,$dc->count('help.getNearestDc'));
	} finally {
		$sender->close();
		$transport->close();
	}
});

test('recovery : closing the client fails what is pending and stops reconnecting',function() : void {
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	$dc->lost['account.updateStatus'] = 1;
	$pending = async(fn() : bool => $client->account->updateStatus(offline : false));
	eventually(fn() : bool => $dc->count('account.updateStatus') === 1);
	$client->disconnect();
	$error = throws(NetworkError::class,fn() : mixed => $pending->await(),'closed');
	same(false,$error->recoverable);
	delay(0.5);
	same(1,$dc->accepted);
	$client->connect();
	$dc->stop();
	eventually(fn() : bool => inside(inside($client,'sender'),'online') === false);
	$client->disconnect();
	$dc->start();
	delay(1.5);
	same(2,$dc->accepted);
	same(0,$dc->connections());
});

test('recovery : without autoReconnect the connection returns only when a request needs it',function() : void {
	$dc = new MockDc;
	$client = client($dc,autoReconnect : false);
	$client->connect();
	$dc->drop();
	delay(0.8);
	same(1,$dc->accepted);
	same(true,$client->account->updateStatus(offline : false));
	same(2,$dc->accepted);
	same(1,count($dc->sessions));
});

test('recovery : updates missed during an outage are fetched after the reconnect',function() : void {
	$dc = new MockDc;
	$dc->handlers['updates.getState'] = fn() : object => Schema::create('updates.state',['pts'=>1,'qts'=>0,'date'=>time(),'seq'=>0,'unread_count'=>0]);
	$dc->handlers['updates.getDifference'] = fn() : object => Schema::create('updates.differenceEmpty',['date'=>time(),'seq'=>0]);
	$client = client($dc,receiveUpdates : true);
	inside($client,'load')->step = Authentication::LOGIN;
	$client->connect();
	same(0,$dc->count('updates.getDifference'));
	$dc->drop();
	eventually(fn() : bool => $dc->count('updates.getDifference') === 1);
	same(2,$dc->count('help.getConfig'));
	same(true,$client->account->updateStatus(offline : false));
});

test('recovery : a request that waited too long is failed instead of being sent twice',function() : void {
	$dc = new MockDc;
	$client = client($dc);
	$client->connect();
	$dc->lost['account.updateStatus'] = 1;
	$pending = async(fn() : bool => $client->account->updateStatus(offline : false));
	eventually(fn() : bool => $dc->count('account.updateStatus') === 1);
	foreach(inside(inside($client,'sender'),'queue') as $request):
		$request->messageId -= 600 << 32;
	endforeach;
	$dc->drop();
	throws(NetworkError::class,fn() : mixed => $pending->await(),'too long');
	eventually(fn() : bool => $dc->count('help.getConfig') === 2);
	same(1,$dc->count('account.updateStatus'));
	same(0,$dc->duplicates);
	same(true,$client->account->updateStatus(offline : false));
});

test('recovery : a flapping connection loses nothing and repeats nothing',function() : void {
	foreach(array(null,ProtocolType::OBFUSCATED) as $protocol):
		$dc = new MockDc;
		$seen = array();
		$dc->handlers['upload.saveFilePart'] = function(object $request) use(& $seen) : string {
			$seen[$request->file_part] = ($seen[$request->file_part] ?? 0) + 1;
			return pack('V',0x997275b5);
		};
		$client = client($dc,protocol : $protocol);
		$client->connect();
		$pending = array();
		for($round = 0;$round < 12;$round++):
			for($index = 0;$index < 5;$index++):
				$part = $round * 5 + $index;
				$pending []= async(fn() : bool => $client->upload->saveFilePart(file_id : 1,file_part : $part,bytes : random_bytes(random_int(16,20000))));
			endfor;
			delay(mt_rand(0,30) / 1000);
			$dc->drop(boolval($round % 2));
			delay(mt_rand(0,60) / 1000);
		endfor;
		same(array_fill(0,60,true),await($pending));
		ksort($seen);
		same(array_fill(0,60,1),$seen,'A request was executed more than once or not at all');
		same(1,count($dc->sessions));
		same(array(),$dc->violations);
	endforeach;
});

?>
