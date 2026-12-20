FROM nginx:1.28-alpine
RUN apk upgrade --no-cache
RUN rm -rf /usr/share/nginx/html/*
COPY src/ /usr/share/nginx/html/src/
COPY static /usr/share/nginx/html/static
COPY index.html /usr/share/nginx/html/index.html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
