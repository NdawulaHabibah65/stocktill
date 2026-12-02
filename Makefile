.PHONY: install migrate run test lint typecheck web

# Backend (Django) — reads DATABASE_URL (your Neon connection string) from .env / the shell.
install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

migrate:
	cd backend && python manage.py migrate && python manage.py seed_admin

run:
	cd backend && python manage.py runserver 8000

web:
	cd frontend && npm run dev

test:
	cd backend && pytest
	cd frontend && npx vitest run

lint:
	cd backend && ruff check . && ruff format --check .

typecheck:
	cd backend && mypy .
	cd frontend && npx tsc --noEmit
