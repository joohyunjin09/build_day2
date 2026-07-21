import { useEffect, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:3000/api/todos';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('할 일 목록을 불러오지 못했습니다.');
        }

        setTodos(await response.json());
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTodos();
  }, []);

  const addTodo = async (event) => {
    event.preventDefault();
    const text = newTodo.trim();

    if (!text) return;

    try {
      setError('');
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('할 일을 추가하지 못했습니다.');
      }

      const createdTodo = await response.json();
      setTodos((currentTodos) => [...currentTodos, createdTodo]);
      setNewTodo('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditingText(todo.text);
  };

  const updateTodo = async (id) => {
    const text = editingText.trim();

    if (!text) return;

    try {
      setError('');
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('할 일을 수정하지 못했습니다.');
      }

      const updatedTodo = await response.json();
      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === id ? updatedTodo : todo)),
      );
      setEditingId(null);
      setEditingText('');
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });

      if (!response.ok) {
        throw new Error('할 일을 삭제하지 못했습니다.');
      }

      setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="todo-page">
      <section className="todo-card">
        <header className="todo-header">
          <p className="eyebrow">TODAY</p>
          <h1>오늘의 할 일</h1>
          <p className="todo-count">
            해야 할 일 <strong>{todos.length}</strong>개
          </p>
        </header>

        <form className="todo-form" onSubmit={addTodo}>
          <input
            type="text"
            value={newTodo}
            onChange={(event) => setNewTodo(event.target.value)}
            placeholder="새로운 할 일을 입력하세요"
            aria-label="새로운 할 일"
          />
          <button type="submit" disabled={!newTodo.trim()}>
            <Plus size={19} aria-hidden="true" />
            추가
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}

        {isLoading ? (
          <p className="state-message">할 일을 불러오는 중입니다...</p>
        ) : todos.length === 0 ? (
          <p className="state-message">등록된 할 일이 없습니다.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id}>
                {editingId === todo.id ? (
                  <input
                    className="edit-input"
                    value={editingText}
                    onChange={(event) => setEditingText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') updateTodo(todo.id);
                      if (event.key === 'Escape') setEditingId(null);
                    }}
                    aria-label="할 일 수정"
                    autoFocus
                  />
                ) : (
                  <span>{todo.text}</span>
                )}

                <div className="todo-actions">
                  {editingId === todo.id ? (
                    <>
                      <button
                        className="icon-button save"
                        type="button"
                        onClick={() => updateTodo(todo.id)}
                        aria-label="수정 완료"
                      >
                        <Check size={18} />
                      </button>
                      <button
                        className="icon-button"
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="수정 취소"
                      >
                        <X size={18} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="icon-button"
                        type="button"
                        onClick={() => startEditing(todo)}
                        aria-label={`${todo.text} 수정`}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-button delete"
                        type="button"
                        onClick={() => deleteTodo(todo.id)}
                        aria-label={`${todo.text} 삭제`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
