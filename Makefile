# MYSQL_URL  = mysql://tfg_user:tfg_pass@localhost:3306/tfg_db
MYSQL_URL  = mysql://veron:Veron32!!@localhost:3306/tfg_platform
SQLITE_URL = file:./prisma/dev.db

db:
	docker compose up -d

dev:
	cd backend && DATABASE_URL=$(MYSQL_URL) npx prisma migrate deploy --schema prisma/schema.prisma && DATABASE_URL=$(MYSQL_URL) node src/index.js

dev-sqlite:
	cd backend && DATABASE_URL=$(SQLITE_URL) npx prisma db push && DATABASE_URL=$(SQLITE_URL) node src/index.js
