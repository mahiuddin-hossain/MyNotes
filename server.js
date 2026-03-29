const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// ================= DATABASE CONNECTION POOL =================
// Single connection এর বদলে Pool ব্যবহার করা হলো, যা ডাটাবেসকে করাপ্ট হওয়া থেকে বাঁচাবে।
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'mynote_db',
    waitForConnections: true,
    connectionLimit: 10, // একসাথে সর্বোচ্চ ১০টি রিকোয়েস্ট হ্যান্ডেল করবে, ডাটাবেসে প্রেশার পড়বে না
    queueLimit: 0
});

// কানেকশন ঠিক আছে কিনা চেক করা
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Database Connection Failed: ', err.code);
    } else {
        console.log('✅ MySQL Database Connected Safely via Connection Pool!');
        connection.release(); // কানেকশন চেক করে ছেড়ে দেওয়া
    }
});


// ================= AUTHENTICATION =================

app.post('/register', (req, res) => {
    const { full_name, email, password } = req.body;
    const sql = 'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)';
    
    pool.query(sql, [full_name, email, password], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).send({ message: 'Email already exists!' });
            }
            console.error(err);
            return res.status(500).send({ message: 'Database Error!' }); // throw err এর বদলে 500 error পাঠানো হলো (সার্ভার ক্র্যাশ করবে না)
        }
        res.send({ message: 'Registration successful!' });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
    
    pool.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Database Error!' });
        }
        if (results.length > 0) {
            res.send({ message: 'Login successful!', userId: results[0].id, name: results[0].full_name });
        } else {
            res.status(401).send({ message: 'Invalid email or password!' });
        }
    });
});

// ================= CRUD OPERATIONS =================

// 1. CREATE
app.post('/notes', (req, res) => {
    const { user_id, title, content } = req.body;
    const sql = 'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)';
    
    pool.query(sql, [user_id, title, content], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Failed to add note' });
        }
        res.send({ message: 'Note added successfully!', id: result.insertId });
    });
});

// 2. READ
app.get('/notes', (req, res) => {
    const userId = req.query.userId;
    const sql = 'SELECT * FROM notes WHERE user_id = ? ORDER BY id DESC';
    
    pool.query(sql, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Failed to fetch notes' });
        }
        res.send(results);
    });
});

// 3. UPDATE
app.put('/notes/:id', (req, res) => {
    const { title, content } = req.body;
    const { id } = req.params;
    const sql = 'UPDATE notes SET title = ?, content = ? WHERE id = ?';
    
    pool.query(sql, [title, content, id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Failed to update note' });
        }
        res.send({ message: 'Note updated successfully!' });
    });
});

// 4. DELETE
app.delete('/notes/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM notes WHERE id = ?';
    
    pool.query(sql, [id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Failed to delete note' });
        }
        res.send({ message: 'Note deleted successfully!' });
    });
});

app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
});