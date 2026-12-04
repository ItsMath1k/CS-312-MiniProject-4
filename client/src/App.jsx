import { useEffect, useState } from "react";
import { Link, Routes, Route, useNavigate } from "react-router-dom";
import PostList from "./components/PostList";
import BlogPostForm from "./components/BlogPostForm";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import EditPost from "./pages/EditPost";
import Profile from "./pages/Profile";
import "./App.css";

function Home() {
    const [posts, setPosts] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:3000/api/posts", {
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch posts");
                }
                return response.json();
            })
            .then(data => {
                setPosts(data.posts);
                setUser(data.user);
            })
            .catch(error => console.error(error))
            .finally(() => setLoading(false));
    }, []);

    const handlePostCreated = (newPost) => {
        setPosts(prevPosts => [newPost, ...prevPosts]);
    };

    const handlePostDeleted = (id) => {
        setPosts(prevPosts => prevPosts.filter(post => post.id !== id));
    };

    if (loading) {
        return <h2>Loading posts...</h2>;
    }

    return (
        <div>
            <h1>My Blog</h1>

            <BlogPostForm onPostCreated={handlePostCreated} />

            <PostList
                posts={posts}
                user={user}
                onPostDeleted={handlePostDeleted}
            />
        </div>
    );
}

function App() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
      fetch("http://localhost:3000/api/me", {
        credentials: "include"
      })
          .then(response => response.json())
          .then(data => setUser(data.user))
          .catch(error => console.error(error))
          .finally(() => setAuthLoading(false));
    }, []);

    const handleLogout = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/logout", {
            method: "POST",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        setUser(null);  
        navigate("/signin");
      } catch (error) {
          alert(error.message);
      }
    };
    return (
        <>
            <nav>
                <Link to="/">Home</Link>
                
                {!authLoading && (
                  user ? (
                    <> 
                      <Link to="/profile">My Profile</Link>
                      <button className="removal" type="button" onClick={handleLogout}>
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/signin">Sign In</Link>
                      <Link to="/signup">Sign Up</Link>
                    </>
                  )
                )}
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/signin" element={<SignIn onLogin={setUser} />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/posts/:id/edit" element={<EditPost />} />
                <Route path="/profile" element={<Profile />} />
            </Routes>
        </>
    );
}

export default App;
