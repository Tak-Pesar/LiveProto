<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tests;

use Tak\Liveproto\Errors\NetworkError;

use Tak\Liveproto\Utils\Settings;

use Tak\Asyncio\Socket\TlsContext;

use function Tak\Asyncio\async;

test('proxy : every proxy type carries the connection to the data center',function() : void {
	$files = certificates();
	$socks = new MockProxy;
	$guarded = new MockProxy(username : 'user',password : 'p@ss:word');
	$simple = new MockProxy(username : 'user',password : 'secret');
	$http = new MockProxy(http : true);
	$basic = new MockProxy(http : true,username : 'user',password : 'p@ss:word');
	$https = new MockProxy(http : true,username : 'user',password : 'secret',tls : new TlsContext(certificateFile : $files['cert'],privateKeyFile : $files['key']));
	$wrapped = new MockProxy(tls : new TlsContext(certificateFile : $files['cert'],privateKeyFile : $files['key']));
	$cases = array(
		array($socks,'socks5',array('type'=>'socks5','address'=>'127.0.0.1:'.$socks->port)),
		array($socks,'socks5','socks5://localhost:'.$socks->port),
		array($socks,'socks5',array('url'=>'socks5h://127.0.0.1:'.$socks->port)),
		array($socks,'socks5',array('type'=>'SOCKS5','address'=>'localhost:'.$socks->port)),
		array($socks,'socks4',array('type'=>'socks4','address'=>'127.0.0.1:'.$socks->port,'user'=>'someone')),
		array($socks,'socks4',array('url'=>'socks4a://someone@localhost:'.$socks->port)),
		array($guarded,'socks5',array('type'=>'socks5','address'=>'127.0.0.1:'.$guarded->port,'username'=>'user','password'=>'p@ss:word')),
		array($simple,'socks5',array('url'=>'socks5://user:secret@127.0.0.1:'.$simple->port)),
		array($simple,'socks5',array('type'=>'Socks5','address'=>' localhost:'.$simple->port.' ','username'=>'user','password'=>'secret','user'=>'ignored')),
		array($guarded,'socks5',array('type'=>'socks5','url'=>'https://t.me/socks?server=127.0.0.1&port='.$guarded->port,'username'=>'user','password'=>'p@ss:word')),
		array($http,'http',array('type'=>'http','address'=>'127.0.0.1:'.$http->port)),
		array($http,'http',array('url'=>'http://localhost:'.$http->port)),
		array($basic,'http',array('type'=>'http','address'=>'127.0.0.1:'.$basic->port,'username'=>'user','password'=>'p@ss:word')),
		array($basic,'http',array('url'=>'http://127.0.0.1:'.$basic->port,'username'=>'user','password'=>'p@ss:word')),
		array($https,'https',array('type'=>'https','address'=>'localhost:'.$https->port,'username'=>'user','password'=>'secret','cafile'=>$files['ca'])),
		array($https,'https',array('url'=>'https://user:secret@127.0.0.1:'.$https->port,'cafile'=>$files['ca'])),
		array($https,'https',array('url'=>'https://user:secret@127.0.0.1:'.$https->port,'verify'=>false)),
		array($wrapped,'socks5',array('type'=>'socks5+tls','address'=>'localhost:'.$wrapped->port,'cafile'=>$files['ca'])),
		array($wrapped,'socks5',array('type'=>'SOCKS5s','address'=>'localhost:'.$wrapped->port,'cafile'=>$files['ca'])),
		array($wrapped,'socks5',array('type'=>'socks5tls','address'=>'127.0.0.1:'.$wrapped->port,'verify'=>false))
	);
	foreach($cases as $index => list($proxy,$kind,$setting)):
		$dc = new MockDc;
		$proxy->log = array();
		$client = client($dc,proxy : $setting);
		$client->connect();
		same('XX',$client->help->getNearestDc()->country,'The case '.$index.' did not get through');
		same(1,count($proxy->log),'The case '.$index.' did not use the proxy once');
		truthy(str_starts_with($proxy->log[0],$kind) and str_contains($proxy->log[0],'127.0.0.1:'.$dc->port),'The case '.$index.' spoke '.$proxy->log[0]);
		truthy($kind !== 'socks4' or str_ends_with($proxy->log[0],' as someone'),'The case '.$index.' lost the user , it spoke '.$proxy->log[0]);
		same(1,$dc->accepted);
		$client->disconnect();
	endforeach;
});

test('proxy : the settings keep what was given and a wrong proxy fails at connect',function() : void {
	$cases = array(
		array(array('type'=>'socks5','address'=>'127.0.0.1:443','username'=>'ProxyUser','password'=>'ProxyPassword'),array('socks5','127.0.0.1:443','ProxyUser','ProxyPassword',null,null)),
		array(array('type'=>'socks4','address'=>'127.0.0.1:443','user'=>'ProxyUser'),array('socks4','127.0.0.1:443',null,null,'ProxyUser',null)),
		array(array('url'=>'socks5://ProxyUser:ProxyPassword@proxy.example.com:1080'),array('socks5','proxy.example.com:1080','ProxyUser','ProxyPassword','ProxyUser',null)),
		array(array('url'=>'http://[2001:db8::1]:3128'),array('http','[2001:db8::1]:3128',null,null,null,null)),
		array(array('type'=>'HTTPs','address'=>'proxy.example.com:443'),array('HTTPs','proxy.example.com:443',null,null,null,null)),
		array(array('type'=>'mtproxy','url'=>'https://t.me/proxy?server=1.2.3.4&port=443&secret=ee0123456789abcdef0123456789abcdef676f6f676c652e636f6d'),array('mtproxy','1.2.3.4:443',null,null,null,'ee0123456789abcdef0123456789abcdef676f6f676c652e636f6d')),
		array(array('type'=>'mtproxy','url'=>'tg://proxy?server=mt.example.com&port=8443&secret=dd0123456789abcdef0123456789abcdef'),array('mtproxy','mt.example.com:8443',null,null,null,'dd0123456789abcdef0123456789abcdef'))
	);
	foreach($cases as list($setting,$expected)):
		$settings = new Settings;
		$settings->proxy = $setting;
		$proxy = $settings->proxy;
		same($expected,array($proxy['type'],$proxy['address'],$proxy['username'],$proxy['password'],$proxy['user'],$proxy['secret']));
	endforeach;
	$settings = new Settings;
	same(null,$settings->proxy);
	$proxy = $settings->setProxy('socks5://ProxyUser:ProxyPassword@127.0.0.1:1080')->proxy;
	same(array('socks5','127.0.0.1:1080','ProxyUser','ProxyPassword'),array($proxy['type'],$proxy['address'],$proxy['username'],$proxy['password']));
	$proxy = $settings->setProxy('tg://proxy?server=1.2.3.4&port=443&secret=dd0123456789abcdef0123456789abcdef')->proxy;
	same(array('mtproxy','1.2.3.4:443','dd0123456789abcdef0123456789abcdef'),array($proxy['type'],$proxy['address'],$proxy['secret']));
	same('mtproxy',$settings->setProxy(url : 'https://t.me/proxy?server=1.2.3.4&port=443&secret=dd0123456789abcdef0123456789abcdef')->proxy['type']);
	same(null,$settings->setProxy('socks5','127.0.0.1:1080')->proxy);
	same('/path/to/ca.pem',$settings->setProxy(type : 'https',address : '127.0.0.1:443',cafile : '/path/to/ca.pem')->proxy['cafile']);
	throws(\Exception::class,fn() : mixed => $settings->setProxy(address : '1.1.1.1:1')->proxy,'type');
	throws(\Exception::class,fn() : mixed => $settings->setProxy(type : 'socks5')->proxy,'address');
	throws(\Exception::class,fn() : mixed => $settings->setProxy(url : 'socks5://proxy.example.com')->proxy,'address');
	$addresses = array(
		'127.0.0.1:443'=>array('127.0.0.1',443),
		'proxy.example.com:1080'=>array('proxy.example.com',1080),
		'[2001:db8::1]:3128'=>array('2001:db8::1',3128),
		'2001:db8::1:3128'=>array('2001:db8::1',3128),
		' localhost:8080 '=>array('localhost',8080)
	);
	foreach($addresses as $address => $expected):
		$proxy = $settings->setProxy(type : 'socks5',address : $address)->proxy;
		same(trim($address),$proxy['address']);
		same($expected,array(trim(parse_url('tcp://'.$proxy['address'],PHP_URL_HOST),'[]'),parse_url('tcp://'.$proxy['address'],PHP_URL_PORT)));
	endforeach;
	foreach(array('127.0.0.1','::1','::::','127.0.0.1:0','127.0.0.1:99999','127.0.0.1:abc','socks5://127.0.0.1:1080','user:secret@127.0.0.1:1080','127.0.0.1:1080:user:secret','127.0.0.1:1080/path',strval(null)) as $address):
		throws(\Exception::class,fn() : mixed => $settings->setProxy(type : 'socks5',address : $address)->proxy,'ip:port');
	endforeach;
	Suite::environment(CONNECT_ATTEMPTS : 2,CONNECT_TIMEOUT : 1);
	$dc = new MockDc;
	$wrong = array(
		array(array('type'=>'gopher','address'=>'127.0.0.1:1'),'out of supported range'),
		array(array('type'=>'https','address'=>'127.0.0.1:'.$dc->port,'cafile'=>'/nowhere/ca.pem'),'CA file')
	);
	foreach($wrong as list($setting,$message)):
		$client = client($dc,proxy : $setting);
		$error = throws(NetworkError::class,fn() : mixed => $client->connect(),$message);
		same(false,$error->recoverable);
		same(false,$client->connected);
	endforeach;
	throws(\Exception::class,fn() : mixed => client($dc,proxy : array('type'=>'mtproxy','address'=>'127.0.0.1','secret'=>str_repeat('ab',16))),'ip:port');
	throws(\Exception::class,fn() : mixed => client($dc,proxy : array('type'=>'socks5','address'=>'http://127.0.0.1:'.$dc->port)),'ip:port');
	same(0,$dc->accepted);
});

test('proxy : MTProxy secrets of every kind reach the data center',function() : void {
	$plain = bin2hex(random_bytes(16));
	$domain = 'ee'.bin2hex(random_bytes(16)).bin2hex('www.example.com');
	$cases = array(
		array($plain,'obfuscated',false),
		array('dd'.$plain,'obfuscated',false),
		array($domain,'faketls',false),
		array($domain,'faketls',true),
		array(rtrim(strtr(base64_encode(hex2bin($domain)),'+/','-_'),'='),'faketls',false)
	);
	foreach($cases as $index => list($secret,$kind,$slow)):
		$dc = new MockDc($secret);
		$dc->slow = $slow;
		$client = client($dc,proxy : $index % 2 ? 'tg://proxy?server=127.0.0.1&port='.$dc->port.'&secret='.$secret : array('type'=>'mtproxy','address'=>'127.0.0.1:'.$dc->port,'secret'=>$secret));
		$client->connect();
		same('XX',$client->help->getNearestDc()->country,'The secret '.$index.' did not get through');
		same(array($kind),$dc->kinds);
		$dc->drop();
		same(true,$client->account->updateStatus(offline : false));
		same(array($kind,$kind),$dc->kinds);
		same(1,count($dc->sessions));
		$client->disconnect();
	endforeach;
});

test('proxy : a wrong MTProxy secret fails instead of hanging',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 2);
	foreach(array(bin2hex(random_bytes(16)),'ee'.bin2hex(random_bytes(16)).bin2hex('www.example.com')) as $secret):
		$dc = new MockDc($secret);
		$wrong = substr($secret,0,2).bin2hex(random_bytes(15)).substr($secret,32);
		$client = client($dc,proxy : array('type'=>'mtproxy','address'=>'127.0.0.1:'.$dc->port,'secret'=>$wrong));
		$started = microtime(true);
		throws(NetworkError::class,fn() : mixed => $client->connect());
		same(false,$client->connected);
		same(array(),$dc->executed);
		truthy(microtime(true) - $started < 8,'Failing took too long');
	endforeach;
});

test('proxy : wrong credentials and refused tunnels are told apart',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 2,CONNECT_TIMEOUT : 1);
	$dc = new MockDc;
	$socks = new MockProxy(username : 'user',password : 'secret');
	$http = new MockProxy(http : true,username : 'user',password : 'secret');
	$permanent = array(
		array($socks,array('url'=>'socks5://user:wrong@127.0.0.1:'.$socks->port)),
		array($socks,array('url'=>'socks5://127.0.0.1:'.$socks->port)),
		array($http,array('url'=>'http://user:wrong@127.0.0.1:'.$http->port)),
		array($http,array('url'=>'http://127.0.0.1:'.$http->port)),
		array($socks,array('url'=>'http://user:secret@127.0.0.1:'.$socks->port))
	);
	foreach($permanent as $index => list($proxy,$setting)):
		$proxy->accepted = 0;
		$client = client($dc,proxy : $setting);
		$error = throws(NetworkError::class,fn() : mixed => $client->connect(),'proxy');
		same(false,$error->recoverable,'The case '.$index.' must not be retried');
		same(1,$proxy->accepted,'The case '.$index.' was retried');
		same(false,$client->connected);
		truthy(str_contains($error->getMessage(),'secret') === false and str_contains($error->getMessage(),'wrong') === false,'The password leaked into the message');
	endforeach;
	$open = new MockProxy;
	$open->refuse = true;
	$silent = new MockProxy;
	$silent->mute = true;
	$gone = new MockProxy;
	$gone->stop();
	foreach(array($open,$silent,$gone) as $index => $proxy):
		$client = client($dc,proxy : array('url'=>'socks5://127.0.0.1:'.$proxy->port));
		$started = microtime(true);
		$error = throws(NetworkError::class,fn() : mixed => $client->connect(),'proxy');
		same(true,$error->recoverable,'The case '.$index.' is worth retrying');
		same($index === 2 ? 0 : 2,$proxy->accepted);
		truthy(microtime(true) - $started < 6,'Giving up took too long');
	endforeach;
	same(0,$dc->accepted);
});

test('proxy : an HTTP proxy is reached through a filter that answers the first request with a redirect',function() : void {
	Suite::environment(CONNECT_ATTEMPTS : 2,CONNECT_TIMEOUT : 2);
	$dc = new MockDc;
	$proxy = new MockProxy(http : true,username : 'user',password : 'secret');
	$proxy->filtered = true;
	$client = client($dc,proxy : array('type'=>'http','address'=>'127.0.0.1:'.$proxy->port,'username'=>'user','password'=>'secret'));
	$client->connect();
	same(true,$client->account->updateStatus(offline : false));
	same(array('filter','http 127.0.0.1:'.$dc->port),$proxy->log);
	$proxy->drop();
	same(true,$client->account->updateStatus(offline : false));
	same(array('filter','http 127.0.0.1:'.$dc->port,'http 127.0.0.1:'.$dc->port),$proxy->log);
	same(3,$proxy->accepted);
	$guarded = new MockProxy(http : true,username : 'user',password : 'secret');
	$guarded->filtered = true;
	$client = client($dc,proxy : array('url'=>'http://user:wrong@127.0.0.1:'.$guarded->port));
	$error = throws(NetworkError::class,fn() : mixed => $client->connect(),'it rejected the credentials');
	same(false,$error->recoverable);
	same(array('filter','http 127.0.0.1:'.$dc->port),$guarded->log);
	$guarded->refuse = true;
	$client = client($dc,proxy : array('url'=>'http://user:secret@127.0.0.1:'.$guarded->port));
	$error = throws(NetworkError::class,fn() : mixed => $client->connect(),'status 502 Bad Gateway');
	same(true,$error->recoverable);
});

test('proxy : a tunnel that drops is rebuilt and nothing is executed twice',function() : void {
	foreach(array(false,true) as $http):
		$dc = new MockDc;
		$proxy = new MockProxy(http : $http,username : 'user',password : 'secret');
		$client = client($dc,proxy : array('url'=>($http ? 'http' : 'socks5').'://user:secret@127.0.0.1:'.$proxy->port));
		$client->connect();
		$dc->lost['account.updateStatus'] = 1;
		$pending = async(fn() : bool => $client->account->updateStatus(offline : false));
		eventually(fn() : bool => $dc->count('account.updateStatus') === 1);
		$proxy->drop();
		same(true,$pending->await());
		same(1,$dc->count('account.updateStatus'));
		same(1,$dc->duplicates);
		same(2,$proxy->accepted);
		same(1,count($dc->sessions));
		same(1,$proxy->tunnels());
	endforeach;
});

test('proxy : the client comes back when a proxy that went away returns',function() : void {
	$dc = new MockDc;
	$proxy = new MockProxy;
	$client = client($dc,proxy : array('type'=>'socks5','address'=>'127.0.0.1:'.$proxy->port));
	$client->connect();
	$proxy->stop();
	$pending = async(fn() : string => $client->help->getNearestDc()->country);
	\Tak\Asyncio\delay(1.2);
	same(false,$pending->isComplete());
	$proxy->start();
	same('XX',$pending->await());
	same(1,$dc->count('help.getNearestDc'));
	same(true,$client->connected);
});

?>
