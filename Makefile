
start: certs
	docker compose up -d --build

certs:
	@./nginx/generate.sh

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

ps:
	docker compose ps -a

dev: certs
	docker compose -f compose.yaml -f compose.dev.yaml up -d --build

down-v:
	docker compose down -v
