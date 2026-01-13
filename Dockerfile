FROM node:24.12-alpine3.22

RUN apk add --no-cache bash procps

ENV NODE_ENV=development

WORKDIR /usr/src/app

RUN chown -R node:node /usr/src/app

RUN npm i -g @nestjs/cli

USER node

COPY --chown=node:node package*.json ./

RUN npm install

COPY --chown=node:node . .

RUN mkdir -p dist