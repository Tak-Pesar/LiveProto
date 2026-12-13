<?php

declare(strict_types = 1);

namespace Tak\Liveproto\Tl;

final class All {
	static public function getConstructor(int $constructorId) : object {
		return Schema::id($constructorId)->create();
	}
}

?>