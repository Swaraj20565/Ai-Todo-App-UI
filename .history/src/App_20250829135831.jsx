import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [aiCommand, setAiCommand] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  const fetchTodos = async () => {
    const res = await axios.get(`${API_URL}/todos`);
    setTodos(res.data);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAiCommand = async () => {
    if (!aiCommand) return;

    try {
      const res = await axios.post(`${API_URL}/gemini`, { prompt: aiCommand });
      setAiResponse(JSON.stringify(res.data, null, 2));

      const { action, parameters } = res.data;

      switch (action) {
        case "createTodo":
          if (parameters.todo) {
            const created = await axios.post(`${API_URL}/todos`, { todo: parameters.todo });
            setTodos((prev) => [...prev, created.data]);
          }
          break;
        case "updateTodoById":
          if (parameters.id && parameters.todo) {
            const updated = await axios.put(`${API_URL}/todos/${parameters.id}`, { todo: parameters.todo });
            setTodos((prev) => prev.map((t) => (t._id === updated.data._id ? updated.data : t)));
          }
          break;
        case "deleteTodoById":
          if (parameters.id) {
            await axios.delete(`${API_URL}/todos/${parameters.id}`);
            setTodos((prev) => prev.filter((t) => t._id !== parameters.id));
          }
          break;
        case "getAllTodos":
          fetchTodos();
          break;
        case "searchTodo":
          if (parameters.query) {
            const searched = await axios.get(`${API_URL}/todos/search?q=${parameters.query}`);
            setTodos(searched.data);
          }
          break;
        case "error":
          alert(`AI Error: ${parameters.message}`);
          break;
        default:
          console.log("Unknown action:", action);
      }
    } catch (err) {
      console.error("Error handling AI command:", err);
    }

    setAiCommand("");
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif", maxWidth: "700px", margin: "auto" }}>
      <h1 style={{ textAlign: "center" }}>🤖 AI To-Do Assistant</h1>

      <div style={{ display: "flex", marginBottom: "1rem" }}>
        <input
          type="text"
          value={aiCommand}
          onChange={(e) => setAiCommand(e.target.value)}
          placeholder="Type a command like 'Add todo Buy milk'"
          style={{ flex: 1, padding: "0.5rem", fontSize: "16px", border: "1px solid #ccc", borderRadius: "4px" }}
        />
        <button
          onClick={handleAiCommand}
          style={{ marginLeft: "0.5rem", padding: "0.5rem 1rem", fontSize: "16px", backgroundColor: "#4caf50", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          Send
        </button>
      </div>

      {aiResponse && (
        <div style={{ marginBottom: "1rem", background: "#f0f0f0", padding: "1rem", borderRadius: "4px" }}>
          <strong>AI JSON Response:</strong>
          <pre style={{ whiteSpace: "pre-wrap" }}>{aiResponse}</pre>
        </div>
      )}

      <div>
        <h2>📝 My Todos</h2>
        {todos.length === 0 ? (
          <p>No todos yet. Add one using AI command!</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {todos.map((todo) => (
              <li key={todo._id} style={{ background: "#fafafa", marginBottom: "0.5rem", padding: "0.5rem 1rem", borderRadius: "4px", display: "flex", justifyContent: "space-between" }}>
                <span>{todo.todo}</span>
                <span style={{ fontSize: "12px", color: "#555" }}>ID: {todo._id}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
