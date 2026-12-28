FROM node:22-alpine AS base
WORKDIR /app
COPY package.json ./
COPY packages ./packages
COPY frontend/website ./frontend/website
RUN npm install --workspace=frontend/website
RUN npm run build:website
EXPOSE 3000
CMD ["npm", "run", "dev:website"]
