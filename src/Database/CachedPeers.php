<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Database;

use Tak\Liveproto\Utils\Tools;

use Tak\Liveproto\Tl\TLObject;

final class CachedPeers {
	private array $datas;
	protected ? object $connection = null;

	public function __construct(private readonly ? string $name){
		$this->datas = [
			'users'=>array(),
			'chats'=>array(),
			'secrets'=>array()
		];
	}
	public function init(object $connection) : void {
		if(is_null($this->name) === false and is_subclass_of($connection,AbstractPeers::class)):
			foreach(array_keys($this->datas) as $key):
				$connection->initPeer($this->name.chr(95).strtoupper($key));
			endforeach;
			$this->connection = $connection;
		endif;
	}
	public function getPeer(string $type,string $by,mixed $what) : array | null {
		if($found = $this->findPeer($type,$by,$what)):
			return $found;
		elseif(isset($this->connection)):
			$found = $this->connection->getPeer($this->name.chr(95).strtoupper($type),$by,$what);
			return is_null($found) ? $found : Tools::marshal($found);
		else:
			return null;
		endif;
	}
	public function setPeers(string $type,array $peers) : void {
		if(isset($this->connection)):
			foreach($peers as $peer):
				$this->connection->setPeer($this->name.chr(95).strtoupper($type),Tools::marshal($peer));
			endforeach;
		else:
			foreach($peers as $peer):
				if(isset($peer['id'])):
					$this->datas[$type][$peer['id']] = $peer;
				else:
					$this->datas[$type] []= $peer;
				endif;
			endforeach;
		endif;
	}
	public function deletePeer(string $type,string $by,mixed $what) : void {
		if(isset($this->connection)):
			$this->connection->deletePeer($this->name.chr(95).strtoupper($type),$by,$what);
		else:
			$this->datas[$type] = array_filter($this->datas[$type],fn(array $row) : bool => ($row[$by] ?? null) !== $what);
		endif;
	}
	private function findPeer(string $type,string $by,mixed $what) : array | null {
		if($by === 'id' and (is_int($what) or is_string($what))):
			$found = $this->datas[$type][$what] ?? null;
			return (is_array($found) and $found['id'] === $what) ? $found : null;
		else:
			foreach($this->datas[$type] as $row):
				if(($row[$by] ?? null) === $what):
					return $row;
				endif;
			endforeach;
			return null;
		endif;
	}
	public function __debugInfo() : array {
		return array('peers'=>$this->datas);
	}
	public function __sleep() : array {
		return array('name','datas');
	}
	public function __wakeup() : void {
		foreach($this->datas as $type => $rows):
			$this->datas[$type] = array();
			$this->setPeers($type,array_reverse(TLObject::revive($rows)));
		endforeach;
	}
}

?>