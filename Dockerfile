FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps

COPY . .
EXPOSE 5173

# Listen on 0.0.0.0 so the dev server is reachable from outside the container
CMD ["sh", "-c", "npm run dev -- --host"]
