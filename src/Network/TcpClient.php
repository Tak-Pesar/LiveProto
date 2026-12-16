<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Network;

use Tak\Liveproto\Crypto\Obfuscation;

use Tak\Liveproto\Errors\NetworkError;

use Tak\Asyncio\Socket\Proxy;

use Tak\Asyncio\Socket\Connector;

use Tak\Asyncio\Socket\Connection;

use Tak\Asyncio\Socket\TlsContext;

use Tak\Asyncio\Socket\StreamSocket;

use Tak\Asyncio\Errors\TimeoutError;

use Throwable;

final class TcpClient {
	private TlsSocket | Connection | null $socket = null;
	public bool $connected {
		get => boolval(is_null($this->socket) === false and $this->socket->isClosed() === false);
	}

	public function __construct(private readonly float $timeout = 10,private readonly int $patience = 60){
	}
	public function connect(string $ip,int $port,? array $proxy = null) : void {
		$this->close();
		try {
			if(is_null($proxy)):
				$this->socket = new Connection($this->open($ip,$port));
			elseif($proxy['type'] === 'mtproxy'):
				$this->socket = $this->mtproxy($proxy);
			else:
				$context = match(true){
					is_string($proxy['cafile']) => new TlsContext(caFile : $proxy['cafile'],verifyPeer : $proxy['verify'],verifyPeerName : $proxy['verify']),
					$proxy['verify'] === false => new TlsContext(verifyPeer : false,verifyPeerName : false),
					default => null
				};
				$hop = new Proxy($proxy['type'],$proxy['host'],$proxy['port'],str_starts_with($proxy['type'],'socks4') ? $proxy['user'] : $proxy['username'],$proxy['password'],$context);
				$this->socket = new Connection($this->open($ip,$port,$hop));
			endif;
		} catch(Throwable $error){
			$this->close();
			throw NetworkError::from($error,is_null($proxy) ? 'Connection to '.$ip.chr(58).$port.' failed' : 'Connection through the '.$proxy['type'].' proxy '.$proxy['address'].' failed');
		}
	}
	private function open(string $host,int $port,? Proxy $proxy = null) : StreamSocket {
		$connector = new Connector(timeout : $this->timeout,proxy : $proxy);
		$socket = $connector->connect($host,$port);
		if(defined('TCP_KEEPIDLE')):
			$socket->setOption(TCP_KEEPIDLE,5,SOL_TCP);
		endif;
		return $socket;
	}
	private function mtproxy(array $proxy) : TlsSocket | Connection {
		if(Obfuscation::emulateTls(Obfuscation::fromLink($proxy['secret'])) === false):
			return new Connection($this->open($proxy['host'],$proxy['port']));
		endif;
		for($useLegacy = false , $retry = 3; $retry >= 0; $retry--):
			$socket = $this->open($proxy['host'],$proxy['port']);
			try {
				$tls = new TlsHandshake(proxy : $proxy);
				return $tls->exchange(socket : $socket,useLegacy : $useLegacy,timeout : $this->timeout);
			} catch(Throwable $error){
				$socket->close();
				$useLegacy = boolval($useLegacy === false);
				if($retry === 0) throw $error;
			}
		endfor;
		throw new NetworkError('The TLS handshake with the proxy failed !');
	}
	public function close() : bool {
		$socket = $this->socket;
		$this->socket = null;
		$socket?->close();
		return is_null($socket) === false;
	}
	public function write(string $data,int $timeout = 60) : void {
		$socket = $this->socket ?? throw new NetworkError('The connection was completely closed !');
		try {
			$socket->write($data,$timeout > 0 ? $timeout : -1);
		} catch(Throwable $error){
			$this->close();
			throw NetworkError::from($error,'Writing to the connection failed');
		}
	}
	public function read(int $size,? int $timeout = null) : string {
		$socket = $this->socket ?? throw new NetworkError('The connection was completely closed !');
		$timeout ??= $this->patience;
		try {
			return $socket->read($size,$timeout > 0 ? $timeout : -1);
		} catch(TimeoutError $error){
			$this->close();
			throw new NetworkError('The connection stalled in the middle of a packet !',true,$error);
		} catch(Throwable $error){
			$this->close();
			throw new NetworkError('Connection closed by remote host ( EOF ) !',true,$error);
		}
	}
	public function wait(float $timeout) : void {
		$socket = $this->socket ?? throw new NetworkError('The connection was completely closed !');
		try {
			$byte = $socket->peek(1,$timeout);
		} catch(TimeoutError $error){
			throw $error;
		} catch(Throwable $error){
			$this->close();
			throw new NetworkError('Connection closed by remote host ( EOF ) !',true,$error);
		}
		if($byte === strval(null)):
			$this->close();
			throw new NetworkError('Connection closed by remote host ( EOF ) !');
		endif;
	}
	public function __destruct(){
		$this->close();
	}
}

?>
