FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y openssl postgresql-client && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./

RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 3000

CMD ["sh","-c","npx prisma db push && psql \"$DATABASE_URL\" -v ON_ERROR_STOP=1 -f prisma/optimize.sql && node src/server.js"]
