
import { Link } from "react-router-dom";

function PostList({ posts, user, onPostDeleted }) {
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this post?")) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/posts/${id}`, {
                method: "DELETE",
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            onPostDeleted(id);
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div className="post-list">
            {posts.length === 0 ? <p>No blog posts available.</p> :
                posts.map(post => (
                    <div className="post-card" key={post.id}>
                        <h2>{post.title}</h2>
                        <p>{post.content}</p>
                        <small>By {post.name}</small>

                        {user && user.user_id === post.creator_user_id && (
                            <div>
                                <Link to={`/posts/${post.id}/edit`}>
                                    <button type="button">Edit</button>
                                </Link>
                                <button className="removal" type="button" onClick={() => handleDelete(post.id)}>
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                ))}
        </div>
    );
}

export default PostList;
