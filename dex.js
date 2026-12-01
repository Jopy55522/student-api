const express = require('express');
const app = express();

const pool = require('./db');
const PORT = 3003;
const cors = require('cors');
app.use(cors());


app.use(express.json());
app.post('/api/students', async (req, res) => {
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({
            error: 'All fields are required'
        });
    }

    try {
        const result = await pool.query(
            'INSERT INTO students (name, email, student_id, course, meal_plan) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [name, email, studentId, course, mealPlan]
        );

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({error: 'Email or StudentId already exists'});
        }
        console.error(error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
});


app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM students ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


app.put('/api/students/:studentId', async (req, res) => {
    const { name, email, course, mealPlan } = req.body;

    try {
        const result = await pool.query(
            `UPDATE students
             SET name = COALESCE($1, name),
                 email = COALESCE($2, email),
                 course = COALESCE($3, course),
                 meal_plan = COALESCE($4, meal_plan)
             WHERE student_id = $5
             RETURNING *`,
            [name, email, course, mealPlan, req.params.studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email already exists' });
        }
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


app.delete('/api/students/:studentId', async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM students WHERE student_id = $1 RETURNING *',
            [req.params.studentId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted', student: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});































app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});