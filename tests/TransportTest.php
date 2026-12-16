<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tests;

use Tak\Liveproto\Enums\ProtocolType;

use Tak\Liveproto\Errors\NetworkError;

use Tak\Liveproto\Errors\TransportError;

use Tak\Liveproto\Tl\Schema;

use function Tak\Asyncio\async;

use function Tak\Asyncio\await;

test('transport : every protocol exchanges requests with the data center',function() : void {
	$kinds = array('full','full','abridged','intermediate','padded','obfuscated','http');
	foreach(array(null,ProtocolType::FULL,ProtocolType::ABRIDGED,ProtocolType::INTERMEDIATE,ProtocolType::PADDEDINTERMEDIATE,ProtocolType::OBFUSCATED,ProtocolType::HTTP) as $index => $protocol):
		$dc = new MockDc;
		$client = client($dc,protocol : $protocol);
		$client->connect();
		same(2,$client->config->this_dc,'The config was not received over '.$kinds[$index]);
		same('XX',$client->help->getNearestDc()->country);
		same(true,$client->account->updateStatus(offline : false));
		same(array($kinds[$index]),$dc->kinds);
		same(1,$dc->count('account.updateStatus'));
		same(1,count($dc->sessions));
		same(array(),$dc->violations);
		$client->disconnect();
		same(false,$client->connected);
	endforeach;
});

test('transport : many large requests written at the same time arrive intact',function() : void {
	foreach(array(ProtocolType::FULL,ProtocolType::ABRIDGED,ProtocolType::OBFUSCATED) as $protocol):
		$dc = new MockDc;
		$seen = array();
		$dc->handlers['upload.saveFilePart'] = function(object $request) use(& $seen) : string {
			$seen[$request->file_part] = md5($request->bytes);
			return pack('V',0x997275b5);
		};
		$client = client($dc,protocol : $protocol);
		$client->connect();
		$parts = array_map(fn(int $index) : string => random_bytes(131072 + $index * 1024),range(0,23));
		$results = await(array_map(fn(int $index) : object => async(fn() : bool => $client->upload->saveFilePart(file_id : 7,file_part : $index,bytes : $parts[$index])),array_keys($parts)));
		same(array_fill(0,24,true),$results);
		ksort($seen);
		same(array_map(md5(...),$parts),$seen,'The parts were damaged on the way over '.$protocol->value);
		same(1,$dc->accepted);
		same(array(),$dc->violations);
	endforeach;
});

test('transport : a big answer comes back compressed and complete',function() : void {
	foreach(array(ProtocolType::ABRIDGED,ProtocolType::PADDEDINTERMEDIATE,ProtocolType::HTTP) as $protocol):
		$dc = new MockDc;
		$country = str_repeat('liveproto',40000);
		$dc->handlers['help.getNearestDc'] = fn() : object => Schema::create('nearestDc',['country'=>$country,'this_dc'=>2,'nearest_dc'=>2]);
		$client = client($dc,protocol : $protocol);
		$client->connect();
		same($country,$client->help->getNearestDc()->country);
		same(1,$dc->accepted);
	endforeach;
});

test('transport : an error of the data center reaches the caller and the connection stays',function() : void {
	$dc = new MockDc;
	$dc->handlers['account.updateStatus'] = fn() : never => throw new \Tak\Liveproto\Errors\RpcError('STATUS_INVALID',400);
	$client = client($dc);
	$client->connect();
	$error = throws(\Tak\Liveproto\Errors\RpcError::class,fn() : mixed => $client->account->updateStatus(offline : false),'STATUS_INVALID');
	same(400,$error->getCode());
	same('XX',$client->help->getNearestDc()->country);
	same(1,$dc->accepted);
});

test('transport : the handshake gives up when the data center stays silent',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 2,HANDSHAKE_TIMEOUT : 1);
	$dc = new MockDc;
	$dc->silent = true;
	$client = client($dc,key : false);
	$started = microtime(true);
	$error = throws(NetworkError::class,fn() : mixed => $client->connect(),'handshake');
	same(true,$error->recoverable);
	same(2,$dc->accepted);
	same(false,$client->connected);
	truthy(microtime(true) - $started < 6,'Giving up took too long');
});

test('transport : a data center that does not know the key refuses right away',function() : void {
	$dc = new MockDc;
	$client = client($dc,key : false);
	$error = throws(TransportError::class,fn() : mixed => $client->connect());
	same(404,$error->getCode());
	same(1,$dc->accepted);
	same(false,$client->connected);
});

?>
