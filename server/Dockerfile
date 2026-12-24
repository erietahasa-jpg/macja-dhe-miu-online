# Ndërtohet nga dosja kryesore: docker build -f server/Dockerfile -t macja .
FROM node:22-alpine
WORKDIR /app
COPY server/package*.json server/
RUN npm ci --prefix server --omit=dev
COPY server/index.js server/
COPY server/public server/public
COPY web/package.json web/
COPY web/src web/src
ENV DATA_DIR=/data
RUN mkdir /data && chown node /data
VOLUME /data
USER node
CMD ["node", "server/index.js"]
