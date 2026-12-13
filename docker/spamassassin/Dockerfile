FROM node:22-alpine

RUN apk add --no-cache spamassassin spamassassin-client \
  && sa-update || true

WORKDIR /app
COPY server.mjs ./server.mjs

EXPOSE 8080

CMD ["sh", "-c", "spamd -d --listen=127.0.0.1 --port=783 --max-children=4 && node server.mjs"]
