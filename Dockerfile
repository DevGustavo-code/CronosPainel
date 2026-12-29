# 1) compila o front em React
FROM node:22-alpine AS front
WORKDIR /front
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) Apache + PHP servindo o front compilado e a API
FROM php:8.3-apache
RUN docker-php-ext-install pdo_mysql
COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
COPY api /var/www/app/api
COPY config /var/www/app/config
COPY controllers /var/www/app/controllers
COPY --from=front /front/dist /var/www/app/public
