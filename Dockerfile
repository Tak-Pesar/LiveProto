FROM php:8.4-cli

ENV DEBIAN_FRONTEND=noninteractive

RUN set -eux; \
	apt-get update; \
	apt-get install -y --no-install-recommends \
	  build-essential autoconf pkg-config ca-certificates gnupg wget curl \
	  git unzip lsb-release apt-transport-https \
	  libzip-dev zlib1g-dev libicu-dev libgmp-dev libcurl4-openssl-dev \
	  libxml2-dev libonig-dev libsqlite3-dev libmagic-dev; \
	rm -rf /var/lib/apt/lists/*

RUN set -eux; \
	docker-php-ext-configure zip; \
	docker-php-ext-install -j"$(nproc)" gmp; \
	docker-php-ext-install -j"$(nproc)" zip; \
	docker-php-ext-install -j"$(nproc)" sockets; \
	docker-php-ext-install -j"$(nproc)" intl; \
	docker-php-ext-install -j"$(nproc)" pcntl;

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

ENV COMPOSER_ALLOW_SUPERUSER=1 \
	COMPOSER_HOME=/tmp/composer \
	LIVEPROTO_HOME=/opt/liveproto

WORKDIR $LIVEPROTO_HOME

COPY .github/composer.json $LIVEPROTO_HOME/
RUN set -eux; \
	composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader; \
	composer clear-cache; \
	rm -rf "$COMPOSER_HOME"

COPY examples $LIVEPROTO_HOME/examples

RUN set -eux; \
	{ \
	  echo "include_path = \".:/usr/local/lib/php:$LIVEPROTO_HOME\""; \
	  echo "memory_limit = -1"; \
	} > "$PHP_INI_DIR/conf.d/liveproto.ini"

WORKDIR /app

CMD ["php", "-v"]