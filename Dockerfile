FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./

# Install dependencies with legacy peer deps to avoid conflicts and removed overwrite from package.json
#  "overrides": {
#    "react": "^19.1.0",
#    "react-dom": "^19.1.0"
# },

RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
