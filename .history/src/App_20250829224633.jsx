// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [inputText, setInputText] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('http://localhost:5000/api/todos');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Error fetching todos:', error);
      setError('Failed to load todos. Please check if the server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Create a new todo
  const createTodo = async (text) => {
    try {
      setError('');
      const response = await fetch('http://localhost:5000/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ todo: text }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      
      const newTodo = await response.json();
      setTodos([newTodo, ...todos]);
      setInputText('');
    } catch (error) {
      console.error('Error creating todo:', error);
      setError(error.message || 'Failed to create todo');
    }
  };

  // Update a todo
  const updateTodo = async (id, newText) => {
    try {
      setError('');
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ todo: newText }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => todo._id === id ? updatedTodo : todo));
    } catch (error) {
      console.error('Error updating todo:', error);
      setError('Failed to update todo');
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    try {
      setError('');
      const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      setTodos(todos.filter(todo => todo._id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError('Failed to delete todo');
    }
  };

  // Search todos
  const searchTodos = async (query) => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`http://localhost:5000/api/todos/search?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Error searching todos:', error);
      setError('Failed to search todos');
    } finally {
      setLoading(false);
    }
  };

  // Handle AI command
  const handleAICommand = async () => {
    if (!aiPrompt.trim()) return;

    try {
      setAiLoading(true);
      setError('');
      const response = await fetch('http://localhost:5000/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const aiResponse = await response.json();
      
      // Execute the AI's command
      switch (aiResponse.action) {
        case 'create_todo':
          await createTodo(aiResponse.parameters.todo);
          break;
        case 'get_all_todos':
          await fetchTodos();
          break;
        case 'update_todo':
          alert('Update functionality requires specific todo ID');
          break;
        case 'delete_todo':
          alert('Delete functionality requires specific todo ID');
          break;
        case 'search_todos':
          await searchTodos(aiResponse.parameters.query);
          break;
        case 'error':
          setError(`AI Error: ${aiResponse.parameters.message}`);
          break;
        default:
          setError('Unknown AI command');
      }
      
      setAiPrompt('');
    } catch (error) {
      console.error('Error with AI command:', error);
      setError('Failed to process AI command. Make sure the server is running.');
    } finally {
      setAiLoading(false);
    }
  };

  // Handle manual form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      createTodo(inputText.trim());
    }
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchTodos(searchQuery.trim());
    } else {
      fetchTodos();
    }
  };

  // Clear search and show all todos
  const clearSearch = () => {
    setSearchQuery('');
    fetchTodos();
  };

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>AI Todo App</h1>
          <p>Manage your tasks with AI assistance</p>
        </header>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* AI Command Section */}
        <div className="ai-section">
          <h2>AI Assistant</h2>
          <div className="ai-input-group">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Tell AI what to do (e.g., 'Add buy groceries to my list')"
              className="ai-input"
              disabled={aiLoading}
            />
            <button 
              onClick={handleAICommand} 
              className="ai-button"
              disabled={aiLoading || !aiPrompt.trim()}
            >
              {aiLoading ? 'Processing...' : 'Ask AI'}
            </button>
          </div>
          <div className="ai-examples">
            <p>Try these examples:</p>
            <ul>
              <li>"Add buy milk to my todos"</li>
              <li>"Show me all my tasks"</li>
              <li>"Find todos containing shopping"</li>
              <li>"Create a todo for gym workout"</li>
            </ul>
          </div>
        </div>

        {/* Search Section */}
        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search todos..."
              className="search-input"
            />
            <button type="submit" className="search-button">
              Search
            </button>
            {searchQuery && (
              <button type="button" onClick={clearSearch} className="clear-button">
                Clear
              </button>
            )}
          </form>
        </div>

        {/* Add Todo Form */}
        <form onSubmit={handleSubmit} className="todo-form">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Add a new todo..."
            className="todo-input"
          />
          <button type="submit" disabled={!inputText.trim()} className="add-button">
            Add Todo
          </button>
        </form>

        {/* Todos List */}
        <div className="todos-section">
          <h2>Your Todos ({todos.length})</h2>
          {loading ? (
            <div className="loading">Loading todos...</div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <p>No todos yet. Add one above or ask AI to create one for you!</p>
            </div>
          ) : (
            <div className="todos-list">
              {todos.map((todo) => (
                <TodoItem
                  key={todo._id}
                  todo={todo}
                  onUpdate={updateTodo}
                  onDelete={deleteTodo}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Todo Item Component
function TodoItem({ todo, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.todo);

  const handleUpdate = () => {
    if (editText.trim() && editText !== todo.todo) {
      onUpdate(todo._id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(todo.todo);
    setIsEditing(false);
  };

  return (
    <div className="todo-item">
      {isEditing ? (
        <div className="edit-mode">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="edit-input"
            autoFocus
          />
          <div className="edit-actions">
            <button onClick={handleUpdate} className="save-button">Save</button>
            <button onClick={handleCancel} className="cancel-button">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="view-mode">
          <span className="todo-text">{todo.todo}</span>
          <div className="todo-actions">
            <button onClick={() => setIsEditing(true)} className="edit-button">
              Edit
            </button>
            <button onClick={() => onDelete(todo._id)} className="delete-button">
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;



