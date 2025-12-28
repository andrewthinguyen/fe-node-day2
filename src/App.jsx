import { useEffect, useState } from "react";
import "./App.css";

const BASE_URL = "http://localhost:3000";
const api = {
  posts: `${BASE_URL}/api/posts`,
  comments: `${BASE_URL}/api/comments`,
};

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      (data && (data.message || data.error)) || `Request failed: ${res.status}`;
    throw new Error(msg);
  }

  // ưu tiên dạng {data: ...}
  return data?.data ?? data;
}

export default function App() {
  const [error, setError] = useState("");

  // ===== POSTS state =====
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [editPostTitle, setEditPostTitle] = useState("");
  const [editPostBody, setEditPostBody] = useState("");

  // ===== COMMENTS state =====
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [editCommentContent, setEditCommentContent] = useState("");

  // ===== POSTS CRUD =====
  const fetchPosts = async () => {
    setError("");
    setPostsLoading(true);
    try {
      const data = await request(api.posts);
      setPosts(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setPostsLoading(false);
    }
  };

  const createPost = async () => {
    const title = postTitle.trim();
    const body = postBody.trim();
    if (!title || !body) return;

    setError("");
    try {
      await request(api.posts, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      setPostTitle("");
      setPostBody("");
      await fetchPosts();
    } catch (e) {
      setError(e.message);
    }
  };

  const selectPost = (p) => {
    setSelectedPostId(p.id);
    setEditPostTitle(p.title ?? "");
    setEditPostBody(p.body ?? "");
  };

  const updatePost = async () => {
    if (!selectedPostId) return;

    const title = editPostTitle.trim();
    const body = editPostBody.trim();
    if (!title || !body) return;

    setError("");
    try {
      await request(`${api.posts}/${selectedPostId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      await fetchPosts();
    } catch (e) {
      setError(e.message);
    }
  };

  const deletePost = async (id) => {
    setError("");
    try {
      await request(`${api.posts}/${id}`, { method: "DELETE" });
      if (id === selectedPostId) {
        setSelectedPostId(null);
        setEditPostTitle("");
        setEditPostBody("");
      }
      await fetchPosts();
    } catch (e) {
      setError(e.message);
    }
  };

  // ===== COMMENTS CRUD =====
  const fetchComments = async () => {
    setError("");
    setCommentsLoading(true);
    try {
      const data = await request(api.comments);
      setComments(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setCommentsLoading(false);
    }
  };

  const createComment = async () => {
    const content = commentContent.trim();
    if (!content) return;

    setError("");
    try {
      await request(api.comments, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      setCommentContent("");
      await fetchComments();
    } catch (e) {
      setError(e.message);
    }
  };

  const selectComment = (c) => {
    setSelectedCommentId(c.id);
    setEditCommentContent(c.content ?? "");
  };

  const updateComment = async () => {
    if (!selectedCommentId) return;

    const content = editCommentContent.trim();
    if (!content) return;

    setError("");
    try {
      await request(`${api.comments}/${selectedCommentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      await fetchComments();
    } catch (e) {
      setError(e.message);
    }
  };

  const deleteComment = async (id) => {
    setError("");
    try {
      await request(`${api.comments}/${id}`, { method: "DELETE" });
      if (id === selectedCommentId) {
        setSelectedCommentId(null);
        setEditCommentContent("");
      }
      await fetchComments();
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchComments();
  }, []);

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">API Tester: Posts | Comments</div>
        <div className="muted">BASE: {BASE_URL}</div>
      </header>

      {error && (
        <div className="alert">
          <span>⚠️ {error}</span>
          <button className="ghost" onClick={() => setError("")}>
            Đóng
          </button>
        </div>
      )}

      <div className="grid">
        {/* POSTS */}
        <section className="panel">
          <div className="panelTitle">
            <h2>Posts</h2>
            <button
              className="ghost"
              onClick={fetchPosts}
              disabled={postsLoading}
            >
              Refresh
            </button>
          </div>

          <div className="card">
            <div className="cardTitle">Tạo Post</div>
            <div className="form">
              <input
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="title..."
              />
              <textarea
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="body..."
                rows={4}
              />
              <button onClick={createPost}>POST /api/posts</button>
            </div>
          </div>

          <div className="card">
            <div className="panelTitle tight">
              <div>
                <div className="cardTitle">Sửa Post</div>
                <div className="muted small">
                  {selectedPostId
                    ? `id: ${selectedPostId}`
                    : "Chọn 1 post để sửa"}
                </div>
              </div>
              <button
                className="danger"
                onClick={() => selectedPostId && deletePost(selectedPostId)}
                disabled={!selectedPostId}
              >
                DELETE
              </button>
            </div>

            <div className="form">
              <input
                value={editPostTitle}
                onChange={(e) => setEditPostTitle(e.target.value)}
                placeholder="edit title..."
                disabled={!selectedPostId}
              />
              <textarea
                value={editPostBody}
                onChange={(e) => setEditPostBody(e.target.value)}
                placeholder="edit body..."
                rows={4}
                disabled={!selectedPostId}
              />
              <button onClick={updatePost} disabled={!selectedPostId}>
                PUT /api/posts/:id
              </button>
            </div>
          </div>

          <div className="list">
            {postsLoading && <div className="loading">Đang tải posts...</div>}
            {!postsLoading && posts.length === 0 && (
              <div className="empty">Chưa có post.</div>
            )}

            {posts.map((p) => (
              <div
                key={p.id}
                className={`rowWrap ${p.id === selectedPostId ? "active" : ""}`}
              >
                <button className="row" onClick={() => selectPost(p)}>
                  <div className="rowTitle">{p.title}</div>
                  <div className="rowMeta">id: {p.id}</div>
                </button>
                <button
                  className="mini danger"
                  onClick={() => deletePost(p.id)}
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* COMMENTS */}
        <section className="panel">
          <div className="panelTitle">
            <h2>Comments</h2>
            <button
              className="ghost"
              onClick={fetchComments}
              disabled={commentsLoading}
            >
              Refresh
            </button>
          </div>

          <div className="card">
            <div className="cardTitle">Tạo Comment</div>
            <div className="form">
              <input
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="content..."
              />
              <button onClick={createComment}>POST /api/comments</button>
            </div>
          </div>

          <div className="card">
            <div className="panelTitle tight">
              <div>
                <div className="cardTitle">Sửa Comment</div>
                <div className="muted small">
                  {selectedCommentId
                    ? `id: ${selectedCommentId}`
                    : "Chọn 1 comment để sửa"}
                </div>
              </div>
              <button
                className="danger"
                onClick={() =>
                  selectedCommentId && deleteComment(selectedCommentId)
                }
                disabled={!selectedCommentId}
              >
                DELETE
              </button>
            </div>

            <div className="form">
              <input
                value={editCommentContent}
                onChange={(e) => setEditCommentContent(e.target.value)}
                placeholder="edit content..."
                disabled={!selectedCommentId}
              />
              <button onClick={updateComment} disabled={!selectedCommentId}>
                PUT /api/comments/:id
              </button>
            </div>
          </div>

          <div className="list">
            {commentsLoading && (
              <div className="loading">Đang tải comments...</div>
            )}
            {!commentsLoading && comments.length === 0 && (
              <div className="empty">Chưa có comment.</div>
            )}

            {comments.map((c) => (
              <div
                key={c.id}
                className={`rowWrap ${
                  c.id === selectedCommentId ? "active" : ""
                }`}
              >
                <button className="row" onClick={() => selectComment(c)}>
                  <div className="rowTitle">{c.content}</div>
                  <div className="rowMeta">id: {c.id}</div>
                </button>
                <button
                  className="mini danger"
                  onClick={() => deleteComment(c.id)}
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
