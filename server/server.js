const express = require("express"); //creates backend
const cors = require("cors"); //lets frontend talk to backend
const jwt = require("jsonwebtoken"); //handles login
const multer = require("multer"); //handles file uploads
const fs = require("fs"); //reads and writes db.json
const path = require("path"); //helps node find our files

//its like saying Create an Express application and run it on port 4000
const app = express();
const PORT = 4000;
const SECRET = "djs-compute-secret";

//tells our server where our database is
const DB_PATH = path.join(
    __dirname,
    "data",
    "db.json"
);

app.use(cors());
app.use(express.json());
app.use(
    express.static(
        path.join(__dirname, "..", "client")
    )
);

function readDB() {
    const data = fs.readFileSync(
        DB_PATH,
        "utf8"
    );

    return JSON.parse(data);
}

function writeDB(db) {
    fs.writeFileSync(
        DB_PATH,
        JSON.stringify(db, null, 2)
    );
}

// =============================
// LOGIN
// =============================

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    const db = readDB();

    const user = db.users.find(
        user =>
            user.email === email &&
            user.password === password
    );

    if (!user) {

        return res.status(401).json({
            error: "Invalid email or password"
        });

    }

    const token = jwt.sign(
        {
            id: user.id,
            name: user.name,
            role: user.role,
            domain: user.domain
        },
        SECRET,
        {
            expiresIn: "8h"
        }
    );

    res.json({

        message: "Login successful",

        token,

        user: {
            id: user.id,
            name: user.name,
            role: user.role,
            domain: user.domain
        }

    });

});

// =============================
// AUTHENTICATION MIDDLEWARE
// =============================

function authenticate(req, res, next) {

    const header =
        req.headers.authorization;

    if (!header) {

        return res.status(401).json({
            error: "Please login first"
        });

    }

    const token =
        header.replace("Bearer ", "");

    try {

        const user =
            jwt.verify(
                token,
                SECRET
            );

        req.user = user;

        next();

    } catch {

        return res.status(401).json({
            error: "Invalid or expired token"
        });

    }

}

// =============================
// ROLE AUTHORIZATION
// =============================

function requireRole(...roles) {

    return (req, res, next) => {

        if (!roles.includes(req.user.role)) {

            return res.status(403).json({
                error: "Access denied"
            });

        }

        next();

    };

}

// =============================
// CURRENT USER
// =============================

app.get(
    "/api/me",
    authenticate,
    (req, res) => {

        res.json({
            user: req.user
        });

    }
);

app.get("/api/test", (req, res) => {

    const db = readDB();

    res.json({
        message: "Backend is working!",
        users: db.users.length,
        domains: db.domains
    });

});

// =============================
// LEADERBOARD
// =============================

app.get(
    "/api/leaderboard",
    authenticate,
    (req, res) => {

        const db = readDB();

        const leaderboard = db.users
            .filter(
                user =>
                    user.role === "mentee"
            )
            .map(user => {

                const score =
                    db.submissions
                        .filter(
                            submission =>
                                submission.menteeId ===
                                user.id &&
                                submission.status ===
                                "reviewed"
                        )
                        .reduce(
                            (total, submission) =>
                                total +
                                Number(
                                    submission.score || 0
                                ),
                            0
                        );

                return {
                    id: user.id,
                    name: user.name,
                    domain: user.domain,
                    score
                };

            })
            .sort(
                (a, b) =>
                    b.score - a.score
            )
            .map(
                (user, index) => ({
                    ...user,
                    rank: index + 1
                })
            );

        res.json({
            leaderboard
        });

    }
);

app.get(
    "/api/tasks",
    authenticate,
    (req, res) => {

        const db = readDB();

        let tasks = db.tasks || [];

        if (req.user.role === "mentee") {
            tasks = tasks.filter(task =>
                !task.assignedTo ||
                task.assignedTo.includes(req.user.id)
            );
        }

        if (req.user.role === "mentor") {
            tasks = tasks.filter(task =>
                task.domain === req.user.domain
            );
        }

        res.json({ tasks });
    }
);

app.get(
    "/api/events",
    authenticate,
    (req, res) => {

        const db = readDB();

        res.json({
            events: db.events || []
        });
    }
);

app.listen(
    PORT,
    () => {
        console.log(
            `DJS Compute server running at http://localhost:${PORT}`
        );
    }
);