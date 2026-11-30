
from flask import Flask, request, jsonify
import sqlite3
import os

app = Flask(__name__)

DB_PATH = os.environ.get(
    "DB_PATH",
    os.path.join(os.path.dirname(__file__), "board.db")
)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)


# 게시글 목록 조회
@app.route("/api/posts", methods=["GET"])
def get_posts():
    with get_db() as conn:
        posts = conn.execute(
            "SELECT * FROM posts ORDER BY id DESC"
        ).fetchall()

    return jsonify([dict(post) for post in posts])


# 게시글 작성
@app.route("/api/posts", methods=["POST"])
def create_post():
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    content = data.get("content")

    if not isinstance(title, str) or not title.strip() or \
       not isinstance(content, str) or not content.strip():
        return jsonify({"error": "제목과 내용을 입력하세요."}), 400

    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO posts (title, content) VALUES (?, ?)",
            (title, content)
        )
        post_id = cursor.lastrowid

    return jsonify({"id": post_id, "message": "작성 완료"}), 201


# 게시글 수정
@app.route("/api/posts/<int:post_id>", methods=["PUT"])
def update_post(post_id):
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    content = data.get("content")

    if not isinstance(title, str) or not title.strip() or \
       not isinstance(content, str) or not content.strip():
        return jsonify({"error": "제목과 내용을 입력하세요."}), 400

    with get_db() as conn:
        cursor = conn.execute(
            "UPDATE posts SET title=?, content=? WHERE id=?",
            (title, content, post_id)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "게시글 없음"}), 404

    return jsonify({"message": "수정 완료"})


# 게시글 삭제
@app.route("/api/posts/<int:post_id>", methods=["DELETE"])
def delete_post(post_id):
    with get_db() as conn:
        cursor = conn.execute(
            "DELETE FROM posts WHERE id=?",
            (post_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "게시글 없음"}), 404

    return jsonify({"message": "삭제 완료"})


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)

