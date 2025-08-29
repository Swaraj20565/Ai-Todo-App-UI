import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [aiCommand, setAiCommand] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  // Fetch all todos
  const fetchTodos = async () => {
    const res = await axios.get(`${API_URL}/todos`);
    setTodos(res.data);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Handle AI command
  const handleAiCommand = async () => {
    if (!aiCommand) return;

    try {
      const res = await axios.post(`${API_URL}/gemini`, { prompt: aiCommand });
      const responseText = res.data.response;
      setAiResponse(responseText);

      // Safely parse JSON
      let json;
      try {
        json = JSON.parse(responseText);
      } catch (err) {
        console.error("AI response is not valid JSON:", responseText);
        alert("AI response is not JSON. Check console for details.");
        setAiCommand("");
        return;
      }

      const { action, parameters } = json;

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

        default:
          console.log("Unknown action:", action);
      }
    } catch (err) {
      console.error("Error handling AI command:", err);
    }

    setAiCommand("");
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>AI To-Do Assistant</h1>

      <div>
        <input
          type="text"
          value={aiCommand}
          onChange={(e) => setAiCommand(e.target.value)}
          placeholder="Type a command like 'Add todo Buy milk'"
          style={{ width: "400px" }}
        />
        <button onClick={handleAiCommand}>Send</button>
      </div>

      {aiResponse && (
        <div style={{ marginTop: "1rem", background: "#f0f0f0", padding: "1rem" }}>
          <strong>AI JSON Response:</strong>
          <pre>{aiResponse}</pre>
        </div>
      )}

      <div style={{ marginTop: "2rem" }}>
        <h2>My Todos</h2>
        <ul>
          {todos.map((todo) => (
            <li key={todo._id}>
              {todo.todo} (ID: {todo._id})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
