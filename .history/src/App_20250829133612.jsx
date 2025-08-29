// App.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [geminiPrompt, setGeminiPrompt] = useState("");
  const [geminiResponse, setGeminiResponse] = useState("");

  // Fetch all todos
  const fetchTodos = async () => {
    const res = await axios.get(`${API_URL}/todos`);
    setTodos(res.data);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Add new todo
  const addTodo = async () => {
    if (!newTodo) return;
    const res = await axios.post(`${API_URL}/todos`, { todo: newTodo });
    setTodos([...todos, res.data]);
    setNewTodo("");
  };

  // Delete todo
  const deleteTodo = async (id) => {
    await axios.delete(`${API_URL}/todos/${id}`);
    setTodos(todos.filter((t) => t.id !== id));
  };

  // Update todo
  const updateTodo = async (id) => {
    const updatedText = prompt("Enter new todo text:");
    if (!updatedText) return;
    const res = await axios.put(`${API_URL}/todos/${id}`, { todo: updatedText });
    setTodos(todos.map((t) => (t.id === id ? res.data : t)));
  };

  // Search todos
  const searchTodos = async () => {
    const res = await axios.get(`${API_URL}/todos/search?q=${searchQuery}`);
    setTodos(res.data);
  };

  // Send prompt to Gemini AI
  const sendGeminiPrompt = async () => {
    if (!geminiPrompt) return;
    const res = await axios.post(`${API_URL}/gemini`, { prompt: geminiPrompt });
    setGeminiResponse(res.data.response);
    setGeminiPrompt("");
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>AI To-Do List</h1>

      {/* Add Todo */}
      <div>
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          placeholder="New todo"
        />
        <button onClick={addTodo}>Add</button>
      </div>

      {/* Search Todo */}
      <div style={{ marginTop: "1rem" }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search todos"
        />
        <button onClick={searchTodos}>Search</button>
        <button onClick={fetchTodos}>Reset</button>
      </div>

      {/* Todo List */}
      <ul style={{ marginTop: "1rem" }}>
        {todos.map((todo) => (
          <li key={todo.id} style={{ marginBottom: "0.5rem" }}>
            {todo.todo}{" "}
            <button onClick={() => updateTodo(todo.id)}>Edit</button>{" "}
            <button onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {/* Gemini AI */}
      <div style={{ marginTop: "2rem" }}>
        <h2>Ask Gemini AI</h2>
        <input
          type="text"
          value={geminiPrompt}
          onChange={(e) => setGeminiPrompt(e.target.value)}
          placeholder="Ask AI..."
          style={{ width: "300px" }}
        />
        <button onClick={sendGeminiPrompt}>Send</button>
        {geminiResponse && (
          <div style={{ marginTop: "1rem", background: "#f0f0f0", padding: "1rem" }}>
            <strong>AI Response:</strong>
            <p>{geminiResponse}</p>
          </div>
        )}
      </div>
    </div>
  );
}
