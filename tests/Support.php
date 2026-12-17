<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tests;

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Crypto\Aes;

use Tak\Liveproto\Crypto\AuthKey;

use Tak\Liveproto\Crypto\Obfuscation;

use Tak\Liveproto\Errors\RpcError;

use Tak\Liveproto\Utils\Binary;

use Tak\Liveproto\Utils\Helper;

use Tak\Liveproto\Utils\Settings;

use Tak\Liveproto\Tl\Schema;

use Tak\Asyncio\Socket\Server;

use Tak\Asyncio\Socket\Connection;

use Tak\Asyncio\Socket\StreamSocket;

use Tak\Asyncio\Socket\TlsContext;

use phpseclib3\Crypt\AES as Cipher;

use function Tak\Asyncio\async;

use function Tak\Asyncio\delay;

use function Tak\Asyncio\Socket\connect;

final class Skipped extends \Exception {
}

final class Failed extends \Exception {
}

abstract class Suite {
	public const array ENVIRONMENT = array('PING_INTERVAL'=>60,'RECONNECT_MAX_DELAY'=>1,'CONNECT_TIMEOUT'=>3,'CONNECT_ATTEMPTS'=>3,'HANDSHAKE_TIMEOUT'=>2,'READ_TIMEOUT'=>60);

	static public array $tests = array();
	static public int $assertions = 0;
	static public bool $verbose = false;
	static public array $opened = array();

	static public function prepare() : void {
		self::environment();
	}
	static public function environment(int ...$values) : void {
		foreach($values + self::ENVIRONMENT as $name => $value):
			putenv($name.chr(61).$value);
			$_ENV[$name] = $value;
		endforeach;
	}
	static public function cleanup() : void {
		foreach(array_reverse(self::$opened) as $resource):
			try {
				if($resource instanceof Client):
					$resource->connected and $resource->disconnect();
				else:
					$resource->stop();
				endif;
			} catch(\Throwable){
			}
		endforeach;
		self::$opened = array();
	}
}

function test(string $name,callable $callback) : void {
	Suite::$tests[$name] = $callback;
}

function skip(string $reason) : never {
	throw new Skipped($reason);
}

function truthy(mixed $value,string $message = 'The value is not truthy') : void {
	Suite::$assertions++;
	$value || throw new Failed($message);
}

function same(mixed $expected,mixed $actual,string $message = 'The values are not identical') : void {
	Suite::$assertions++;
	if($expected !== $actual):
		throw new Failed($message.chr(10).'    expected : '.describe($expected).chr(10).'    actual   : '.describe($actual));
	endif;
}

function throws(string $class,callable $callback,? string $contains = null) : \Throwable {
	Suite::$assertions++;
	try {
		$callback();
	} catch(\Throwable $error){
		if($error instanceof $class === false):
			throw new Failed('Expected '.$class.' but '.get_class($error).' was thrown : '.$error->getMessage());
		elseif(is_null($contains) === false and str_contains($error->getMessage(),$contains) === false):
			throw new Failed('Expected the message of '.$class.' to contain `'.$contains.'` , got : '.$error->getMessage());
		endif;
		return $error;
	}
	throw new Failed('Expected '.$class.' but nothing was thrown');
}

function eventually(callable $condition,float $timeout = 5,string $message = 'The condition was not met in time') : void {
	Suite::$assertions++;
	$deadline = microtime(true) + $timeout;
	while(boolval($condition()) === false):
		if(microtime(true) >= $deadline):
			throw new Failed($message);
		endif;
		delay(0.01);
	endwhile;
}

function describe(mixed $value) : string {
	$text = (is_string($value) and preg_match('~[^\x20-\x7e]~',$value)) ? '0x'.bin2hex($value) : var_export($value,true);
	$text = preg_replace('~\s+~',chr(32),$text);
	return strlen($text) > 400 ? substr($text,0,400).' ...' : $text;
}

function inside(object $object,string $property) : mixed {
	return (fn() : mixed => $this->$property)->call($object);
}

function client(MockDc $dc,mixed ...$options) : Client {
	$settings = new Settings;
	$settings->hideLog = boolval(Suite::$verbose === false);
	$settings->maxSizeLog = 0;
	$settings->receiveUpdates = false;
	$key = boolval($options['key'] ?? true);
	unset($options['key']);
	foreach($options as $name => $value):
		$settings->$name = $value;
	endforeach;
	$client = new Client(null,null,$settings);
	$prepare = function() use($dc,$key) : void {
		$this->setDC('127.0.0.1',$dc->port,2);
		if($key):
			$this->load->auth_key = $dc->key;
		endif;
	};
	$prepare->call($client);
	Suite::$opened []= $client;
	return $client;
}

function certificates() : array {
	static $files = null;
	if(is_null($files) === false):
		return $files;
	endif;
	extension_loaded('openssl') || skip('The openssl extension is not loaded');
	$directory = sys_get_temp_dir().DIRECTORY_SEPARATOR.'liveproto-certs-'.getmypid();
	is_dir($directory) || mkdir($directory,0700,true);
	$config = $directory.DIRECTORY_SEPARATOR.'openssl.cnf';
	file_put_contents($config,implode(chr(10),array(
		'[req]','default_bits = 2048','distinguished_name = dn','[dn]',
		'[ca]','basicConstraints = critical,CA:TRUE','keyUsage = critical,keyCertSign,cRLSign','subjectKeyIdentifier = hash',
		'[server]','basicConstraints = CA:FALSE','keyUsage = critical,digitalSignature,keyEncipherment','extendedKeyUsage = serverAuth','subjectAltName = DNS:localhost,IP:127.0.0.1'
	)));
	$make = static function(string $name,string $section,? array $issuer) use($directory,$config) : array {
		$key = openssl_pkey_new(array('private_key_type'=>OPENSSL_KEYTYPE_EC,'curve_name'=>'prime256v1','config'=>$config));
		$request = openssl_csr_new(array('commonName'=>$name),$key,array('config'=>$config,'digest_alg'=>'sha256'));
		$certificate = openssl_csr_sign($request,$issuer['certificate'] ?? null,$issuer['key'] ?? $key,2,array('config'=>$config,'digest_alg'=>'sha256','x509_extensions'=>$section),random_int(1,PHP_INT_MAX));
		$files = array('cert'=>$directory.DIRECTORY_SEPARATOR.$name.'.pem','key'=>$directory.DIRECTORY_SEPARATOR.$name.'.key');
		openssl_x509_export_to_file($certificate,$files['cert']);
		openssl_pkey_export_to_file($key,$files['key'],null,array('config'=>$config));
		return $files + array('certificate'=>$certificate,'key_object'=>$key);
	};
	$ca = $make('liveproto-ca','ca',null);
	$server = $make('localhost','server',array('certificate'=>$ca['certificate'],'key'=>$ca['key_object']));
	register_shutdown_function(static function() use($directory) : void {
		array_map(unlink(...),glob($directory.DIRECTORY_SEPARATOR.'*'));
		@rmdir($directory);
	});
	return $files = array('ca'=>$ca['cert'],'cert'=>$server['cert'],'key'=>$server['key']);
}

final class Peer {
	public string $kind = 'unknown';
	public string $framing = 'unknown';
	public int $dc = 0;
	public bool $frozen = false;
	private ? Cipher $encryptor = null;
	private ? Cipher $decryptor = null;
	private bool $records = false;
	private string $buffer;
	private int $incoming = 0;
	private int $outgoing = 0;

	public function __construct(public readonly Connection $connection,public readonly StreamSocket $socket,private readonly ? string $secret = null,private readonly bool $slow = false){
		$this->buffer = strval(null);
	}
	private function raw(int $length) : string {
		if($this->records === false):
			return $this->connection->read($length);
		endif;
		while(strlen($this->buffer) < $length):
			$header = $this->connection->read(5);
			$data = $this->connection->read(unpack('n',substr($header,3,2))[1]);
			if(ord($header[0]) === 0x17):
				$this->buffer .= $data;
			endif;
		endwhile;
		$data = substr($this->buffer,0,$length);
		$this->buffer = substr($this->buffer,$length);
		return $data;
	}
	private function unread(string $data) : void {
		if($this->records):
			$this->buffer = $data.$this->buffer;
		else:
			$this->connection->unread($data);
		endif;
	}
	private function read(int $length) : string {
		$data = $this->raw($length);
		return is_null($this->decryptor) ? $data : $this->decryptor->encrypt($data);
	}
	public function write(string $data) : void {
		if(is_null($this->encryptor) === false):
			$data = $this->encryptor->encrypt($data);
		endif;
		if($this->records):
			$data = implode(array_map(fn(string $chunk) : string => pack('C3n',0x17,0x3,0x3,strlen($chunk)).$chunk,str_split($data,2878)));
		endif;
		$this->connection->write($data,10);
	}
	public function open() : void {
		$head = $this->raw(1);
		if($head === chr(0xef)):
			$this->kind = $this->framing = 'abridged';
			return;
		endif;
		$head .= $this->raw(3);
		if($head === str_repeat(chr(0xee),4)):
			$this->kind = $this->framing = 'intermediate';
			return;
		elseif($head === str_repeat(chr(0xdd),4)):
			$this->kind = $this->framing = 'padded';
			return;
		elseif($head === 'POST'):
			$this->unread($head);
			$this->kind = $this->framing = 'http';
			return;
		elseif($this->records === false and substr($head,0,3) === pack('C3',0x16,0x3,0x1)):
			$this->handshake($head.$this->raw(1));
			$this->open();
			$this->kind = 'faketls';
			return;
		endif;
		$head .= $this->raw(4);
		if($this->records === false and substr($head,4,4) === str_repeat(chr(0),4)):
			$this->unread($head);
			$this->kind = $this->framing = 'full';
			return;
		endif;
		$init = $head.$this->raw(56);
		$reversed = strrev($init);
		$keys = array(substr($init,8,32),substr($reversed,8,32));
		if(is_null($this->secret) === false):
			$keys = array_map(fn(string $key) : string => hash('sha256',$key.$this->secret,true),$keys);
		endif;
		$this->decryptor = $this->cipher($keys[0],substr($init,40,16));
		$this->encryptor = $this->cipher($keys[1],substr($reversed,40,16));
		$plain = $this->decryptor->encrypt($init);
		$this->framing = match(substr($plain,56,4)){
			str_repeat(chr(0xef),4) => 'abridged',
			str_repeat(chr(0xee),4) => 'intermediate',
			str_repeat(chr(0xdd),4) => 'padded',
			default => throw new \RuntimeException('The obfuscated header does not carry a known protocol')
		};
		$this->dc = unpack('s',substr($plain,60,2))[1];
		$this->kind = 'obfuscated';
	}
	private function cipher(string $key,string $iv) : Cipher {
		$cipher = new Cipher('ctr');
		$cipher->enableContinuousBuffer();
		$cipher->setKey($key);
		$cipher->setIV($iv);
		return $cipher;
	}
	private function handshake(string $header) : void {
		$hello = $header.$this->connection->read(unpack('n',substr($header,3,2))[1]);
		$digest = substr($hello,11,32);
		$expected = hash_hmac('sha256',substr_replace($hello,str_repeat(chr(0),32),11,32),strval($this->secret),true);
		if(is_null($this->secret) or substr($digest,0,28) !== substr($expected,0,28)):
			throw new \RuntimeException('The client hello is not signed with the secret');
		elseif(abs(unpack('V',substr($digest,28,4) ^ substr($expected,28,4))[1] - time()) > 120):
			throw new \RuntimeException('The client hello carries a wrong time');
		endif;
		$body = pack('C6',0x2,0x0,0x0,0x76,0x3,0x3).str_repeat(chr(0),32).random_bytes(84);
		$tail = random_bytes(random_int(64,256));
		$answer = pack('C3n',0x16,0x3,0x3,strlen($body)).$body.pack('C6',0x14,0x3,0x3,0x0,0x1,0x1).pack('C3n',0x17,0x3,0x3,strlen($tail)).$tail;
		$answer = substr_replace($answer,hash_hmac('sha256',$digest.$answer,$this->secret,true),11,32);
		foreach($this->slow ? array(substr($answer,0,9),substr($answer,9,121),substr($answer,130)) : array($answer) as $piece):
			$this->connection->write($piece,10);
			$this->slow and delay(0.05);
		endforeach;
		$this->records = true;
	}
	public function receive() : string {
		switch($this->framing):
			case 'full':
				$length = $this->read(4);
				$sequence = $this->read(4);
				$body = $this->read(unpack('V',$length)[1] - 12);
				$checksum = $this->read(4);
				if(unpack('V',$sequence)[1] !== $this->incoming++ or unpack('V',$checksum)[1] !== crc32($length.$sequence.$body)):
					throw new \RuntimeException('The frame of the full transport is corrupted');
				endif;
				return $body;
			case 'abridged':
				$length = ord($this->read(1));
				if($length >= 0x7f):
					$length = unpack('V',$this->read(3).chr(0))[1];
				endif;
				return $this->read($length << 2);
			case 'http':
				$length = 0;
				do {
					$line = $this->connection->line() ?? throw new \RuntimeException('The client closed the connection');
					if(stripos($line,'Content-Length:') === 0):
						$length = intval(substr($line,15));
					endif;
				} while($line !== strval(null));
				return $this->connection->read($length);
			default:
				return $this->read(unpack('V',$this->read(4))[1]);
		endswitch;
	}
	public function frame(string $packet) : string {
		switch($this->framing):
			case 'full':
				$frame = pack('VV',strlen($packet) + 12,$this->outgoing++).$packet;
				return $frame.pack('V',crc32($frame));
			case 'abridged':
				$length = strlen($packet) >> 2;
				return ($length < 0x7f ? chr($length) : chr(0x7f).substr(pack('V',$length),0,3)).$packet;
			case 'http':
				return 'HTTP/1.1 200 OK'.chr(13).chr(10).'Connection: keep-alive'.chr(13).chr(10).'Content-Length: '.strlen($packet).str_repeat(chr(13).chr(10),2).$packet;
			case 'padded':
				$packet .= substr(random_bytes(16),0,random_int(0,15));
			default:
				return pack('V',strlen($packet)).$packet;
		endswitch;
	}
	public function send(string $packet) : void {
		$this->write($this->frame($packet));
	}
	public function code(int $code) : void {
		$this->write(match($this->framing){
			'full' => pack('l',$code),
			'abridged' => chr(1).pack('l',$code),
			'http' => 'HTTP/1.1 '.abs($code).' Error'.chr(13).chr(10).'Connection: close'.chr(13).chr(10).'Content-Length: 0'.str_repeat(chr(13).chr(10),2),
			default => pack('Vl',4,$code)
		});
	}
	public function close(bool $reset = false) : void {
		if($reset):
			try {
				$this->socket->setOption(SO_LINGER,array('l_onoff'=>1,'l_linger'=>0));
			} catch(\Throwable){
			}
		endif;
		$this->connection->close();
	}
}

final class MockDc {
	public readonly AuthKey $key;
	public readonly int $port;
	public int $salt;
	public int $validity = 3600;
	public bool $silent = false;
	public bool $slow = false;
	public int $accepted = 0;
	public int $unknown = 0;
	public int $duplicates = 0;
	public int $acknowledged = 0;
	public int $pings = 0;
	public array $executed = array();
	public array $received = array();
	public array $sessions = array();
	public array $kinds = array();
	public array $handlers = array();
	public array $lost = array();
	public array $refusals = array();
	public array $faults = array();
	public array $violations = array();
	private array $peers = array();
	private ? Server $server = null;
	private int $last = 0;
	private readonly ? string $secret;

	public function __construct(? string $secret = null){
		$this->key = new AuthKey(gab : gmp_strval(gmp_import(chr(random_int(1,255)).random_bytes(255))),expires_at : 0);
		$this->salt = Helper::generateRandomLong();
		$this->secret = is_null($secret) ? null : Obfuscation::truncate(Obfuscation::fromLink($secret));
		$this->handlers['help.getConfig'] = $this->config(...);
		$this->handlers['help.getNearestDc'] = fn() : object => Schema::create('nearestDc',['country'=>'XX','this_dc'=>2,'nearest_dc'=>2]);
		$this->start();
		Suite::$opened []= $this;
	}
	public function start() : void {
		if(is_null($this->server)):
			$this->server = Server::listen('127.0.0.1',isset($this->port) ? $this->port : 0);
			isset($this->port) || $this->port = $this->server->getPort();
			$this->server->start($this->accept(...));
		endif;
	}
	public function stop() : void {
		$server = $this->server;
		$this->server = null;
		$server?->close();
		$this->drop();
	}
	public function drop(bool $reset = false) : void {
		foreach($this->peers as $peer):
			$peer->close($reset);
		endforeach;
	}
	public function freeze() : void {
		foreach($this->peers as $peer):
			$peer->frozen = true;
		endforeach;
	}
	public function connections() : int {
		return count($this->peers);
	}
	public function count(string $name) : int {
		return $this->executed[$name] ?? 0;
	}
	private function config() : object {
		$values = array('date'=>time(),'expires'=>time() + 3600,'this_dc'=>2,'dc_options'=>array(Schema::create('dcOption',['id'=>2,'ip_address'=>'127.0.0.1','port'=>$this->port])));
		foreach(Schema::constructor('config')->params as $name => $type):
			if(array_key_exists($name,$values) === false and is_string($type)):
				$values[$name] = match($type){
					'int' , 'long' => 0,
					'string' => strval(null),
					'Bool' => false,
					default => null
				};
			endif;
		endforeach;
		return Schema::create('config',array_filter($values,fn(mixed $value) : bool => is_null($value) === false));
	}
	private function accept(StreamSocket $socket) : void {
		$this->accepted++;
		$peer = new Peer(new Connection($socket),$socket,$this->secret,$this->slow);
		$this->peers[spl_object_id($peer)] = $peer;
		try {
			$peer->open();
			$this->kinds []= $peer->kind;
			while(true):
				$packet = $peer->receive();
				if($this->silent or $peer->frozen):
					continue;
				elseif(empty($this->refusals) === false):
					$peer->code(array_shift($this->refusals));
					break;
				endif;
				$this->packet($peer,$packet);
			endwhile;
		} catch(\Throwable $error){
			Suite::$verbose and fwrite(STDERR,'mock dc : '.$error->getMessage().PHP_EOL);
		} finally {
			unset($this->peers[spl_object_id($peer)]);
		}
	}
	private function packet(Peer $peer,string $packet) : void {
		if(strlen($packet) < 56 or substr($packet,0,8) !== pack('q',$this->key->id)):
			$this->unknown++;
			$peer->code(-404);
			return;
		endif;
		$messageKey = substr($packet,8,16);
		$cipher = substr($packet,24);
		$cipher = substr($cipher,0,strlen($cipher) - strlen($cipher) % 16);
		list($key,$iv) = Helper::keyCalculate($this->key->key,$messageKey,true);
		$plain = Aes::decrypt($cipher,$key,$iv);
		if(substr(hash('sha256',substr($this->key->key,88,32).$plain,true),8,16) !== $messageKey):
			$this->violations []= 'The message key of a packet does not match';
			return;
		endif;
		list('salt'=>$salt,'session'=>$sessionId,'message'=>$messageId,'sequence'=>$sequence,'length'=>$length) = unpack('qsalt/qsession/qmessage/Vsequence/Vlength',$plain);
		$body = substr($plain,32,$length);
		if($messageId % 4 !== 0):
			$this->violations []= 'The message id '.$messageId.' is not divisible by 4';
		endif;
		$answers = array();
		if(array_key_exists($sessionId,$this->sessions) === false):
			$this->sessions[$sessionId] = (object) array('sequence'=>0,'answers'=>array());
			$answers []= array(pack('Vqqq',0x9ec20908,$messageId,Helper::generateRandomLong(),$this->salt),true);
		endif;
		$session = $this->sessions[$sessionId];
		if($salt !== $this->salt):
			$answers []= array(pack('VqVVq',0xedab447b,$messageId,$sequence,48,$this->salt),false);
		else:
			$this->body($session,$messageId,$body,$answers);
		endif;
		if(empty($answers)):
			if($peer->framing !== 'http'):
				return;
			endif;
			$answers []= array(pack('VVVq',0x62d6b459,0x1cb5c415,1,$messageId),false);
		endif;
		$messages = array();
		foreach($answers as list($answer,$content)):
			$messages []= pack('qVV',$this->identifier(),$content ? $session->sequence++ * 2 + 1 : $session->sequence * 2,strlen($answer)).$answer;
		endforeach;
		if(count($messages) > 1):
			$container = pack('VV',0x73f1f8dc,count($messages)).implode($messages);
			$message = pack('qVV',$this->identifier(),$session->sequence * 2,strlen($container)).$container;
		else:
			$message = current($messages);
		endif;
		$plain = pack('qq',$this->salt,$sessionId).$message;
		$plain .= random_bytes(12 + (16 - (strlen($plain) + 12) % 16) % 16);
		$messageKey = substr(hash('sha256',substr($this->key->key,96,32).$plain,true),8,16);
		list($key,$iv) = Helper::keyCalculate($this->key->key,$messageKey,false);
		$packet = pack('q',$this->key->id).$messageKey.Aes::encrypt($plain,$key,$iv);
		switch(array_shift($this->faults)):
			case 'garbage':
				$peer->send(pack('q',$this->key->id).random_bytes(strlen($packet) - 8));
				break;
			case 'cut':
				$frame = $peer->frame($packet);
				$peer->write(substr($frame,0,intdiv(strlen($frame),2)));
				$peer->close();
				break;
			case 'stall':
				$frame = $peer->frame($packet);
				$peer->write(substr($frame,0,intdiv(strlen($frame),2)));
				break;
			default:
				$peer->send($packet);
		endswitch;
	}
	private function identifier() : int {
		$this->last = max($this->last + 4,time() << 32);
		return $this->last | 1;
	}
	private function body(object $session,int $messageId,string $body,array & $answers) : void {
		$constructor = unpack('V',$body)[1];
		if($constructor === 0x73f1f8dc):
			$count = unpack('V',$body,4)[1];
			for($i = 0,$offset = 8;$i < $count;$i++):
				$length = unpack('V',$body,$offset + 12)[1];
				$this->body($session,unpack('q',$body,$offset)[1],substr($body,$offset + 16,$length),$answers);
				$offset += 16 + $length;
			endfor;
			return;
		endif;
		$reader = new Binary();
		$reader->write($body);
		if($constructor === 0x3072cfa1):
			$reader->readInt();
			$this->body($session,$messageId,gzdecode($reader->readBytes()),$answers);
			return;
		endif;
		$request = $reader->readObject();
		$name = $request->getClass();
		while(in_array($name,array('invokeWithLayer','initConnection','invokeWithoutUpdates','invokeAfterMsg','invokeWithTakeout'),true)):
			$request = $request->query;
			$name = $request->getClass();
		endwhile;
		switch($name):
			case 'msgsAck':
				$this->acknowledged += count($request->msg_ids);
				return;
			case 'httpWait':
				return;
			case 'ping':
			case 'pingDelayDisconnect':
				$this->pings++;
				$answers []= array(pack('Vqq',0x347773c5,$messageId,$request->ping_id),false);
				return;
			case 'getFutureSalts':
				$this->received[$name] = ($this->received[$name] ?? 0) + 1;
				$answers []= array(pack('VqVVVVq',0xae500895,$messageId,time(),1,time() - 60,time() + $this->validity,$this->salt),false);
				return;
		endswitch;
		$this->received[$name] = ($this->received[$name] ?? 0) + 1;
		if(array_key_exists($messageId,$session->answers)):
			$this->duplicates++;
		else:
			$this->executed[$name] = ($this->executed[$name] ?? 0) + 1;
			try {
				$result = array_key_exists($name,$this->handlers) ? call_user_func($this->handlers[$name],$request,$this) : pack('V',0x997275b5);
			} catch(RpcError $error){
				$writer = new Binary();
				$writer->writeInt(0x2144ca19);
				$writer->writeInt($error->getCode());
				$writer->writeBytes($error->getMessage());
				$result = $writer->read();
			}
			$session->answers[$messageId] = is_string($result) ? $result : $result->write(new Binary(true))->read();
		endif;
		if(($this->lost[$name] ?? 0) > 0):
			$this->lost[$name]--;
			return;
		endif;
		$result = $session->answers[$messageId];
		if(strlen($result) > 1024):
			$writer = new Binary();
			$writer->writeInt(0x3072cfa1);
			$writer->writeBytes(gzencode($result));
			$result = $writer->read();
		endif;
		$answers []= array(pack('Vq',0xf35c6d01,$messageId).$result,true);
	}
}

final class MockProxy {
	public readonly int $port;
	public int $accepted = 0;
	public bool $refuse = false;
	public bool $mute = false;
	public bool $filtered = false;
	public array $log = array();
	private array $tunnels = array();
	private ? Server $server = null;

	public function __construct(private readonly bool $http = false,private readonly ? string $username = null,private readonly ? string $password = null,private readonly ? TlsContext $tls = null){
		$this->start();
		Suite::$opened []= $this;
	}
	public function start() : void {
		if(is_null($this->server)):
			$this->server = Server::listen('127.0.0.1',isset($this->port) ? $this->port : 0,$this->tls);
			isset($this->port) || $this->port = $this->server->getPort();
			$this->server->start($this->accept(...));
		endif;
	}
	public function stop() : void {
		$server = $this->server;
		$this->server = null;
		$server?->close();
		$this->drop();
	}
	public function drop() : void {
		foreach($this->tunnels as list($client,$upstream)):
			$client->close();
			$upstream->close();
		endforeach;
	}
	public function tunnels() : int {
		return count($this->tunnels);
	}
	private function accept(StreamSocket $socket) : void {
		$this->accepted++;
		$client = new Connection($socket,10);
		if($this->mute):
			$client->chunk(timeout : 30);
			delay(30);
			return;
		endif;
		$established = $this->http ? $this->http($client) : $this->socks($client);
		if(is_null($established)):
			return;
		endif;
		list($host,$port,$success,$failure) = $established;
		$upstream = $this->refuse ? false : connect($host,$port,3);
		if($upstream === false):
			$client->write($failure);
			return;
		endif;
		$client->write($success);
		$this->tunnels[spl_object_id($client)] = array($client,$upstream);
		async(function() use($client,$upstream) : void {
			try {
				while(is_string($data = $upstream->read()) and $data !== strval(null)):
					$client->write($data);
				endwhile;
			} catch(\Throwable){
			} finally {
				$client->close();
				$upstream->close();
			}
		});
		try {
			while(is_null($data = $client->chunk(timeout : -1)) === false and $upstream->write($data) !== false):
			endwhile;
		} catch(\Throwable){
		} finally {
			unset($this->tunnels[spl_object_id($client)]);
			$client->close();
			$upstream->close();
		}
	}
	private function socks(Connection $client) : ? array {
		$version = ord($client->read(1));
		if($version === 4):
			$request = $client->read(7);
			$user = $client->line(delimiter : chr(0));
			$named = boolval(substr($request,3,3) === str_repeat(chr(0),3) and $request[6] !== chr(0));
			$host = $named ? $client->line(delimiter : chr(0)) : inet_ntop(substr($request,3,4));
			$port = unpack('n',substr($request,1,2))[1];
			$this->log []= ($named ? 'socks4a ' : 'socks4 ').$host.chr(58).$port.($user === strval(null) ? strval(null) : ' as '.$user);
			if(is_null($this->username) === false and $user !== $this->username):
				$client->write(chr(0).chr(0x5d).str_repeat(chr(0),6));
				return null;
			endif;
			return array($host,$port,chr(0).chr(0x5a).str_repeat(chr(0),6),chr(0).chr(0x5b).str_repeat(chr(0),6));
		elseif($version !== 5):
			$client->write('HTTP/1.1 400 Bad Request'.str_repeat(chr(13).chr(10),2));
			return null;
		endif;
		$methods = $client->read(ord($client->read(1)));
		if(is_null($this->username)):
			$client->write(chr(5).chr(0));
		elseif(str_contains($methods,chr(2)) === false):
			$client->write(chr(5).chr(255));
			return null;
		else:
			$client->write(chr(5).chr(2));
			$header = $client->read(2);
			$username = $client->read(ord($header[1]));
			$password = $client->read(ord($client->read(1)));
			$valid = boolval($username === $this->username and $password === strval($this->password));
			$client->write(chr(1).chr($valid ? 0 : 1));
			if($valid === false):
				return null;
			endif;
		endif;
		$request = $client->read(4);
		$host = match(ord($request[3])){
			1 => inet_ntop($client->read(4)),
			4 => inet_ntop($client->read(16)),
			3 => $client->read(ord($client->read(1)))
		};
		$port = unpack('n',$client->read(2))[1];
		$this->log []= (ord($request[3]) === 3 ? 'socks5h ' : 'socks5 ').$host.chr(58).$port;
		return array($host,$port,chr(5).chr(0).chr(0).chr(1).str_repeat(chr(0),6),chr(5).chr(5).chr(0).chr(1).str_repeat(chr(0),6));
	}
	private function http(Connection $client) : ? array {
		$request = strval($client->line());
		$headers = array();
		while(is_string($line = $client->line()) and $line !== strval(null)):
			$headers []= $line;
		endwhile;
		if($this->filtered and preg_grep('~^Host:~i',$headers)):
			$this->log []= 'filter';
			$client->write('HTTP/1.1 302 found'.chr(13).chr(10).'Location: http://10.10.34.35:80'.str_repeat(chr(13).chr(10),2));
			return null;
		endif;
		if(preg_match('~^CONNECT (\S+):(\d+) HTTP/1\.[01]$~',$request,$match) !== 1):
			$client->write('HTTP/1.1 405 Method Not Allowed'.str_repeat(chr(13).chr(10),2));
			return null;
		endif;
		$this->log []= ($this->tls ? 'https ' : 'http ').$match[1].chr(58).$match[2];
		if(is_null($this->username) === false and in_array('Proxy-Authorization: Basic '.base64_encode($this->username.chr(58).$this->password),$headers,true) === false):
			$client->write('HTTP/1.1 407 Proxy Authentication Required'.chr(13).chr(10).'Proxy-Authenticate: Basic realm="proxy"'.chr(13).chr(10).'Content-Length: 0'.str_repeat(chr(13).chr(10),2));
			return null;
		endif;
		return array(trim($match[1],'[]'),intval($match[2]),'HTTP/1.1 200 Connection established'.str_repeat(chr(13).chr(10),2),'HTTP/1.1 502 Bad Gateway'.str_repeat(chr(13).chr(10),2));
	}
}

?>
