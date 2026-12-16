<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Utils;

use Tak\Asyncio\Socket\Proxy;

final class Settings {
	protected array $data;

	public function __get(string $name) : mixed {
		$index = strtolower($name);
		$value = isset($this->data[$index]) ? $this->data[$index] : self::envGuess($index);
		switch($index):
			case 'apiid':
				if(is_int($value) and $value <= 0) throw new \Exception('In the Settings , a valid value for the API ID has not been set');
				is_int($value) || $value = 21724;
				break;
			case 'apihash':
				if(is_string($value) and strlen($value) !== 32) throw new \Exception('In the Settings , a valid value for the API HASH has not been set');
				is_string($value) || $value = '3e0cb5efcd52300aec5994fdfc5bdc16';
				break;
			case 'devicemodel':
				is_string($value) || $value = php_uname('s');
				break;
			case 'systemversion':
				is_string($value) || $value = php_uname('r');
				break;
			case 'appversion':
				is_string($value) || $value = '0.26.8.1721-universal';
				break;
			case 'systemlangcode':
				is_string($value) || $value = (extension_loaded('intl') ? locale_get_primary_language(locale_get_default()).'-'.locale_get_region(locale_get_default()) : 'en-US');
				break;
			case 'langpack':
				is_string($value) || $value = 'android';
				break;
			case 'langcode':
				is_string($value) || $value = (extension_loaded('intl') ? locale_get_primary_language(locale_get_default()) : 'en');
				break;
			case 'hotreload':
				is_bool($value) || $value = true;
				break;
			case 'floodsleepthreshold':
				is_int($value) || $value = 120;
				break;
			case 'receiveupdates':
				is_bool($value) || $value = true;
				break;
			case 'maxconnections':
				is_int($value) || $value = 10;
				$value = min(max($value,1),100);
				break;
			case 'minconnections':
				is_int($value) || $value = 5;
				$value = min(max($value,1),$this->maxConnections);
				break;
			case 'mediaworkers':
				is_int($value) || $value = 3;
				$value = max($value,1);
				break;
			case 'paralleldownloads':
				is_int($value) || $value = 8;
				$value = min(max($value,1),100);
				break;
			case 'paralleluploads':
				is_int($value) || $value = 10;
				$value = min(max($value,1),100);
				break;
			case 'autoreconnect':
				is_bool($value) || $value = true;
				break;
			case 'autocachepeers':
				is_bool($value) || $value = false;
				break;
			case 'ipv6':
				is_bool($value) || $value = false;
				break;
			case 'takeout':
				is_array($value) || $value = false;
				break;
			case 'protocol':
				is_a($value,'Tak\\Liveproto\\Enums\\ProtocolType') || $value = null;
				break;
			case 'proxy':
				if(is_string($value)):
					$value = array('url'=>$value);
				endif;
				if(is_array($value) and array_is_list($value) === false):
					$value = array_change_key_case($value,CASE_LOWER);
					$value['type'] = isset($value['type']) && is_string($value['type']) ? strtolower(trim($value['type'])) : null;
					if(isset($value['url']) and is_string($value['url'])):
						$url = trim($value['url']);
						parse_str(strval(parse_url($url,PHP_URL_QUERY)),$query);
						if(isset($query['server'],$query['port'])):
							$kind = strtolower(basename(strval(parse_url($url,PHP_URL_PATH) ?: parse_url($url,PHP_URL_HOST))));
							$value['type'] ??= ($kind === 'socks' ? 'socks5' : 'mtproxy');
							$value['address'] ??= (str_contains($query['server'],chr(58)) ? chr(91).trim($query['server'],'[]').chr(93) : $query['server']).chr(58).min(abs(intval($query['port'])),65535);
							$value['secret'] ??= $query['secret'] ?? null;
							$value['username'] ??= $query['user'] ?? null;
							$value['password'] ??= $query['pass'] ?? null;
						else:
							if(preg_match('~^(?<scheme>[a-z][a-z0-9+.-]*)://(?<rest>.*)$~is',$url,$match)):
								$value['type'] ??= strtolower($match['scheme']);
								$url = $match['rest'];
							endif;
							$at = strrpos($url,chr(64));
							if($at !== false):
								list($username,$password) = array_pad(explode(chr(58),substr($url,0,$at),2),2,null);
								$value['username'] ??= rawurldecode($username);
								$value['password'] ??= is_null($password) ? null : rawurldecode($password);
								$url = substr($url,$at + 1);
							endif;
							$value['address'] ??= $url;
						endif;
					endif;
					if(is_null($value['type'])) throw new \Exception('The `type` parameter value must be set in the proxy');
					if(isset($value['address']) === false) throw new \Exception('The `address` parameter value must be set in the proxy');
					if(is_string($value['address']) === false) throw new \Exception('The value of the `address` parameter in the proxy must be of string type');
					foreach(array('username','password','user','secret','cafile') as $key):
						if(isset($value[$key]) === false || is_string($value[$key]) === false):
							$value[$key] = null;
						endif;
					endforeach;
					$value['verify'] = boolval($value['verify'] ?? true);
					$mtproxy = in_array($value['type'],array('mtproxy','mtproto'),true);
					if($mtproxy and is_null($value['secret'])) throw new \Exception('The `secret` parameter value must be set in the mtproxy');
					try {
						$hop = Proxy::parse($value['address'],null,$mtproxy ? 'https' : $value['type']);
					} catch(\InvalidArgumentException $error){
						throw new \InvalidArgumentException(str_contains($error->getMessage(),'scheme') ? 'Proxy type '.$value['type'].' is out of supported range : socks5 , socks5h , socks4 , socks4a , http , https , mtproxy' : 'The proxy address '.$value['address'].' is invalid , it must be like host:port',0,$error);
					}
					$value['type'] = $mtproxy ? 'mtproxy' : strstr(strval($hop),'://',true);
					$value['host'] = $hop->host;
					$value['port'] = $hop->port;
					$value['address'] = (str_contains($hop->host,chr(58)) ? chr(91).$hop->host.chr(93) : $hop->host).chr(58).$hop->port;
					$value['username'] ??= $hop->username;
					$value['password'] ??= $hop->password;
					$value['user'] ??= $value['username'];
				else:
					$value = null;
				endif;
				break;
			case 'params':
				is_object($value) || $value = null;
				break;
		endswitch;
		switch($index):
			case 'testmode':
				is_bool($value) || $value = false;
				break;
			case 'dc':
				is_int($value) || $value = 0;
				$value = min(max($value,0),5);
				break;
			case 'savetime':
				is_numeric($value) || $value = 0x3;
				$value = min(max($value,1),60);
				break;
			case 'server':
				is_string($value) || $value = 'localhost';
				break;
			case 'username':
				is_string($value) || $value = strval(null);
				break;
			case 'password':
				is_string($value) || $value = strval(null);
				break;
			case 'database':
				is_string($value) || $value = $this->username;
				break;
		endswitch;
		return $value;
	}
	public function __set(string $name,mixed $value) : void {
		$this->data[strtolower($name)] = $value;
	}
	public function __unset(string $name) : void {
		unset($this->data[strtolower($name)]);
	}
	public function __isset(string $name) : bool {
		return is_null($this->$name) === false;
	}
	public function __call(string $method,array $arguments) : mixed {
		if(preg_match('~^set([a-z0-9]+)$~i',$method,$match)):
			$name = $match[true];
			$this->$name = (array_is_list($arguments) and count($arguments) === 1) ? $arguments[false] : $arguments;
			return $this;
		elseif(preg_match('~^get([a-z0-9]+)$~i',$method,$match)):
			$name = $match[true];
			return $this->$name;
		else:
			throw new \Exception('Call to undefined function '.$method.'()');
		endif;
	}
	public function __debugInfo() : array {
		return $this->data;
	}
	static public function envGuess(string $name,mixed $default = null) : mixed {
		$camel = Tools::snakeTocamel(strtolower($name));
		$snake = Tools::camelTosnake($name);
		$names = array($name,$camel,lcfirst($camel),$snake,strtoupper($snake));
		foreach($names as $name):
			$env = $_ENV[$name] ?? null;
			if(is_null($env) === false):
				return $env;
			endif;
			/* Env can be `true` / `false` / `integer` / `JSON` (array) */
			$env = getenv($name);
			if($env !== false):
				$json = json_decode(strval($env),true);
				return match(true){
					is_numeric($env) => intval($env),
					boolval(is_null($json) === false) => $json,
					default => $env
				};
			endif;
		endforeach;
		return $default;
	}
}

?>