
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function SignIn({ onLogin }) {
    const [user_id, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch("http://localhost:3000/api/signin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({ user_id, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            onLogin(data.user);
            navigate("/");
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Sign In</h1>

                {error && <p className="error">{error}</p>}

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Username"
                        value={user_id}
                        onChange={(e) => setUserId(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Sign In</button>
                </form>

                <p>
                    Don't have an account? <Link to="/signup">Sign Up</Link>
                </p>
            </div>
        </div>
    );
}

export default SignIn;
