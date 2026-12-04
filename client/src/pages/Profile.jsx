
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PostList from "../components/PostList";

function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch("http://localhost:3000/api/profile", {
            credentials: "include"
        })
            .then(async response => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error);
                }

                return data;
            })
            .then(data => setProfile(data))
            .catch(error => setError(error.message))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <h2>Loading profile...</h2>;

    if (error) {
        return (
            <div>
                <p>{error}</p>
                <Link to="/signin">Sign In</Link>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <h1>My Profile</h1>

            <div className="profile-info">
                <h2>{profile.user.name}</h2>
                <p>Username: {profile.user.user_id}</p>
            </div>

            <h2>My Blog Posts</h2>

            {profile.posts.length === 0 ? (
                <p>You haven't published any posts yet.</p>
            ) : (
                <PostList
                    posts={profile.posts}
                    user={profile.user}
                    onPostDeleted={() => {}}
                />
            )}
        </div>
    );
}

export default Profile;
