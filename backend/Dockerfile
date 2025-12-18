FROM node:18-alpine As development

RUN apk add --no-cache openssl

WORKDIR /usr/src/backend

COPY backend/package*.json ./

RUN npm install

COPY backend/ .
COPY shared/ ../shared/

RUN npx prisma generate

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
