
FROM nginx:stable-alpine

# 기본 Nginx 설정을 우리가 만든 설정으로 교체
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 게시판 프론트엔드 파일 복사
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY app.js /usr/share/nginx/html/

# 웹 서버 포트
EXPOSE 80

# Nginx 실행
CMD ["nginx", "-g", "daemon off;"]

