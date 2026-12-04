
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditPost() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:3000/api/posts/${id}`, {
            credentials: "include"
        })
            .then(response => response.json().then(data => {
                if (!response.ok) {
                    throw new Error(data.error);
                }
                return data;
            }))
            .then(data => {
                setTitle(data.post.title);
                setContent(data.post.content);
            })
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch(
                `http://localhost:3000/api/posts/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({ title, content })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            navigate("/");
        } catch (error) {
            setError(error.message);
        }
    };

    if (loading) {
        return <h2>Loading post...</h2>;
    }

    return (
        <div className="post-form">
            <h1>Edit Blog Post</h1>

            {error && <p className="error">{error}</p>}

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                />

                <button type="submit">Save Changes</button>
                <button type="button" onClick={() => navigate("/")}>
                    Cancel
                </button>
            </form>
        </div>
    );
}

export default EditPost;
