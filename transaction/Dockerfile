FROM node:24-alpine

WORKDIR /transaction

RUN apk add --no-cache python3 make g++

COPY . .
COPY .env.example .env

RUN npm cache clean --force
RUN npm install -g @nestjs/cli argon2 ts-node rimraf

RUN yarn install --frozen-lockfile
RUN yarn build

CMD ["yarn", "start:prod"]