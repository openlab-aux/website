FROM node:26-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

COPY . /app
WORKDIR /app

RUN npm i -g pnpm \
  pnpm install --prod --frozen-lockfile && \
  pnpm run build

ENV HOST=0.0.0.0
ENV PORT=4321
CMD [ "node", "/app/dist/server/entry.mjs" ]
EXPOSE 4321