FROM node:22-alpine AS base
WORKDIR /app
COPY package.json ./
COPY packages ./packages
COPY backend ./backend
RUN npm install --workspace=backend
EXPOSE 4000
CMD ["npm", "run", "start:backend"]
