
import { useState } from "react";

function BlogPostForm({ onPostCreated }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch("http://localhost:3000/api/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ title, content })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            onPostCreated(data.post);
            setTitle("");
            setContent("");
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="post-form">
            <h2>Create a Blog Post</h2>

            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Blog Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    placeholder="Write your blog post..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />

                <button type="submit">Create Post</button>
            </form>
        </div>
    );
}

export default BlogPostForm;
