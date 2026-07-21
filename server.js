import 'dotenv/config';
import express from 'express';
import db from './db.js';

const app = express();
const port = 3000;

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

const getTodoId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const getTodoText = (value) => (
  typeof value === 'string' && value.trim() ? value.trim() : null
);

const sendDatabaseError = (res, error) => {
  console.error(error);
  return res.status(500).json({ message: '데이터베이스 요청에 실패했습니다.' });
};

app.get('/api/todos', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, text FROM public.todos ORDER BY id ASC',
    );
    res.json(result.rows);
  } catch (error) {
    return sendDatabaseError(res, error);
  }
});

app.get('/api/todos/:id', async (req, res) => {
  const todoId = getTodoId(req.params.id);

  if (!todoId) {
    return res.status(400).json({ message: '올바른 ID를 입력해주세요.' });
  }

  let todo;

  try {
    const result = await db.query(
      'SELECT id, text FROM public.todos WHERE id = $1',
      [todoId],
    );
    [todo] = result.rows;
  } catch (error) {
    return sendDatabaseError(res, error);
  }

  if (!todo) return res.status(404).json({ message: '없는 할 일입니다.' });

  res.json(todo);
});

app.post('/api/todos', async (req, res) => {
  const text = getTodoText(req.body.text);

  if (!text) {
    return res.status(400).json({ message: '할 일을 입력해주세요.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO public.todos (text) VALUES ($1) RETURNING id, text',
      [text],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    return sendDatabaseError(res, error);
  }
});

app.put('/api/todos/:id', async (req, res) => {
  const todoId = getTodoId(req.params.id);
  const text = getTodoText(req.body.text);

  if (!todoId) {
    return res.status(400).json({ message: '올바른 ID를 입력해주세요.' });
  }

  if (!text) {
    return res.status(400).json({ message: '할 일을 입력해주세요.' });
  }

  let todo;

  try {
    const result = await db.query(
      'UPDATE public.todos SET text = $1 WHERE id = $2 RETURNING id, text',
      [text, todoId],
    );
    [todo] = result.rows;
  } catch (error) {
    return sendDatabaseError(res, error);
  }

  if (!todo) return res.status(404).json({ message: '없는 할 일입니다.' });

  res.json(todo);
});

app.delete('/api/todos/:id', async (req, res) => {
  const todoId = getTodoId(req.params.id);

  if (!todoId) {
    return res.status(400).json({ message: '올바른 ID를 입력해주세요.' });
  }

  let todo;

  try {
    const result = await db.query(
      'DELETE FROM public.todos WHERE id = $1 RETURNING id, text',
      [todoId],
    );
    [todo] = result.rows;
  } catch (error) {
    return sendDatabaseError(res, error);
  }

  if (!todo) return res.status(404).json({ message: '없는 할 일입니다.' });

  res.json(todo);
});

app.listen(port, () => {
  console.log(`서버가 실행중 : http://localhost:${port}`);
});
