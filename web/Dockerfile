FROM node:24-alpine

COPY src app/src
COPY package.json app
COPY package-lock.json app
COPY tsconfig.json app
COPY nuxt.config.ts app

WORKDIR app

RUN npm ci
RUN npm run build

ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000
EXPOSE 8000

CMD ["npm", "run", "start"]
