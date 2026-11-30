
FROM python:3.10-slim

# 컨테이너 내부 작업 디렉토리
WORKDIR /app

# 필요한 Python 라이브러리 설치
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Flask 백엔드 코드 복사
COPY app.py .

# SQLite 데이터베이스 저장 경로
RUN mkdir -p /data
ENV DB_PATH=/data/board.db

# Flask 백엔드 포트
EXPOSE 5000

# Gunicorn으로 백엔드 서버 실행
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "1", "app:app"]

