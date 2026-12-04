const express = require("express");
const pool = require("./db");
const session = require("express-session");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.get("/api/posts", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                blog_id AS id,
                creator_name AS name,
                creator_user_id,
                title,
                body AS content,
                date_created AS time
            FROM blogs
            ORDER BY date_created DESC`
        );

        res.json({
            posts: result.rows,
            user: req.session.user || null
        });
    } catch (error) {
        console.error("Error fetching posts:", error.message);
        res.status(500).json({
            error: "Unable to load blog posts."
        });
    }
});

app.get("/api/me", (req, res) => {
    res.json({
        user: req.session.user || null
    });
});

app.post("/api/posts", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: "You must sign in to create a post."
        });
    }

    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({
            error: "Title and content are required."
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO blogs (creator_name, creator_user_id, title, body)
            VALUES ($1, $2, $3, $4)
            RETURNING
                blog_id AS id,
                creator_name AS name,
                creator_user_id,
                title,
                body AS content,
                date_created AS time`,
            [
                req.session.user.name,
                req.session.user.user_id,
                title.trim(),
                content.trim()
            ]
        );

        res.status(201).json({
            message: "Blog post created successfully.",
            post: result.rows[0]
        });
    } catch (error) {
        console.error("Error creating post:", error.message);
        res.status(500).json({
            error: "Unable to create blog post."
        });
    }
});

app.get("/api/posts/:id", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: "You must sign in."
        });
    }

    try {
        const result = await pool.query(
            `SELECT
                blog_id AS id,
                creator_name AS name,
                creator_user_id,
                title,
                body AS content,
                date_created AS time
            FROM blogs
            WHERE blog_id = $1
                AND creator_user_id = $2`,
            [req.params.id, req.session.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Post not found or you do not have permission to edit it."
            });
        }

        res.json({ post: result.rows[0] });
    } catch (error) {
        console.error("Error fetching post:", error.message);
        res.status(500).json({
            error: "Unable to load blog post."
        });
    }
});

app.put("/api/posts/:id", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: "You must sign in."
        });
    }

    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({
            error: "Title and content are required."
        });
    }

    try {
        const result = await pool.query(
            `UPDATE blogs
            SET title = $1,
                body = $2
            WHERE blog_id = $3
                AND creator_user_id = $4
            RETURNING
                blog_id AS id,
                creator_name AS name,
                creator_user_id,
                title,
                body AS content,
                date_created AS time`,
            [
                title.trim(),
                content.trim(),
                req.params.id,
                req.session.user.user_id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Post not found or you do not have permission to edit it."
            });
        }

        res.json({
            message: "Post updated successfully.",
            post: result.rows[0]
        });
    } catch (error) {
        console.error("Error updating post:", error.message);
        res.status(500).json({
            error: "Unable to update blog post."
        });
    }
});

app.delete("/api/posts/:id", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: "You must be signed in to delete a post." });
    }

    try {
        const result = await pool.query(
            `DELETE FROM blogs
            WHERE blog_id = $1
                AND creator_user_id = $2
            RETURNING blog_id`,
            [req.params.id, req.session.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Blog post not found or you do not have permission to delete it."
            });
        }

        res.json({ message: "Blog post deleted successfully." });
    } catch (error) {
        console.error("Error deleting blog post:", error);
        res.status(500).json({ error: "Failed to delete blog post." });
    }
});

app.get("/api/profile", async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            error: "You must be signed in to view your profile."
        });
    }

    try {
        const userResult = await pool.query(
            `SELECT user_id, name
            FROM users
            WHERE user_id = $1`,
            [req.session.user.user_id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const postsResult = await pool.query(
            `SELECT
                blog_id AS id,
                creator_name AS name,
                creator_user_id,
                title,
                body AS content,
                date_created AS time
            FROM blogs
            WHERE creator_user_id = $1
            ORDER BY date_created DESC`,
            [req.session.user.user_id]
        );

        res.json({
            user: userResult.rows[0],
            posts: postsResult.rows
        });
    } catch (error) {
        console.error("Error loading profile:", error);
        res.status(500).json({ error: "Failed to load profile." });
    }
});

app.post("/api/signup", async (req, res) => {
    const { name, user_id, password } = req.body;

    if (!name?.trim() || !user_id?.trim() || !password) {
        return res.status(400).json({
            error: "All fields are required."
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);

        await pool.query(
            `INSERT INTO users (user_id, password, name)
            VALUES ($1, $2, $3)`,
            [user_id.trim(), passwordHash, name.trim()]
        );

        res.status(201).json({
            message: "Account created successfully."
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                error: "That username is already taken."
            });
        }

        console.error("Error creating account:", error.message);
        res.status(500).json({
            error: "Unable to create account."
        });
    }
});

app.post("/api/signin", async (req, res) => {
    const { user_id, password } = req.body;

    if (!user_id?.trim() || !password) {
        return res.status(400).json({
            error: "Username and password are required."
        });
    }

    try {
        const result = await pool.query(
            `SELECT user_id, name, password
            FROM users
            WHERE user_id = $1`,
            [user_id.trim()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: "Invalid username or password."
            });
        }

        const user = result.rows[0];
        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return res.status(401).json({
                error: "Invalid username or password."
            });
        }

        req.session.user = {
            user_id: user.user_id,
            name: user.name
        };

        req.session.save((error) => {
            if (error) {
                console.error("Session error:", error.message);
                return res.status(500).json({
                    error: "Unable to establish session."
                });
            }

            res.json({
                message: "Signed in successfully.",
                user: req.session.user
            });
        });
    } catch (error) {
        console.error("Error signing in:", error.message);
        res.status(500).json({
            error: "Unable to sign in."
        });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);
            return res.status(500).json({
                error: "Failed to log out."
            });
        }

        res.clearCookie("connect.sid");
        res.json({ message: "Logged out successfully." });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});