
const API_URL = "/api/posts";

const postForm = document.getElementById("post-form");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const postList = document.getElementById("post-list");
const postCount = document.getElementById("post-count");
const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const statusMessage = document.getElementById("status-message");

let editingId = null;

// 안내 메시지 표시
function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? "#dc2626" : "#2563eb";
}

// 백엔드 API 요청
async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);

    let data = {};
    try {
        data = await response.json();
    } catch {
        if (!response.ok) {
            throw new Error("서버 응답을 확인할 수 없습니다.");
        }
    }

    if (!response.ok) {
        throw new Error(data.error || "요청 처리에 실패했습니다.");
    }

    return data;
}

// 게시글 목록 조회
async function loadPosts() {
    try {
        const posts = await apiRequest(API_URL);

        postList.replaceChildren();
        postCount.textContent = `${posts.length}개의 게시글`;

        if (posts.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-message";
            empty.textContent = "아직 등록된 게시글이 없습니다.";
            postList.appendChild(empty);
            return;
        }

        posts.forEach((post) => {
            const article = document.createElement("article");
            article.className = "post-item";

            const title = document.createElement("h3");
            title.textContent = post.title;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("div");
            date.className = "post-date";
            date.textContent = `작성일: ${post.created_at}`;

            const actions = document.createElement("div");
            actions.className = "post-actions";

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.textContent = "수정";
            editBtn.addEventListener("click", () => {
                startEdit(post);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.textContent = "삭제";
            deleteBtn.className = "delete-btn";
            deleteBtn.addEventListener("click", () => {
                deletePost(post.id);
            });

            actions.append(editBtn, deleteBtn);
            article.append(title, content, date, actions);
            postList.appendChild(article);
        });

    } catch (error) {
        showMessage(error.message, true);
    }
}

// 수정 모드 시작
function startEdit(post) {
    editingId = post.id;

    titleInput.value = post.title;
    contentInput.value = post.content;

    formTitle.textContent = "게시글 수정";
    submitBtn.textContent = "수정 완료";
    cancelBtn.hidden = false;

    titleInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// 작성 모드로 돌아가기
function resetForm() {
    editingId = null;
    postForm.reset();

    formTitle.textContent = "새 게시글 작성";
    submitBtn.textContent = "게시글 등록";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", resetForm);

// 게시글 작성 또는 수정
postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        showMessage("제목과 내용을 모두 입력하세요.", true);
        return;
    }

    const isEditing = editingId !== null;
    const url = isEditing ? `${API_URL}/${editingId}` : API_URL;

    submitBtn.disabled = true;

    try {
        await apiRequest(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, content })
        });

        resetForm();
        showMessage(isEditing ? "게시글을 수정했습니다." : "게시글을 등록했습니다.");

        await loadPosts();

    } catch (error) {
        showMessage(error.message, true);
    } finally {
        submitBtn.disabled = false;
    }
});

// 게시글 삭제
async function deletePost(id) {
    if (!window.confirm("게시글을 삭제하시겠습니까?")) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (editingId === id) {
            resetForm();
        }

        showMessage("게시글을 삭제했습니다.");
        await loadPosts();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// 페이지를 열면 게시글 목록 자동 조회
loadPosts();

