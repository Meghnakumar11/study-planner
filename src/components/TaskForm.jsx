import { useState, useContext, useEffect, useRef } from "react";
import { TaskContext } from "../context/TaskContext";

function TaskForm() {
  const [task, setTask] = useState("");
  const [subject, setSubject] = useState("Study");
  const inputRef = useRef(null);

  const { addTask, subjects, addSubject } = useContext(TaskContext);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  const handleSubjectChange = (e) => {
    if (e.target.value === "new") {
      const newSub = prompt("Enter new subject:");
      if (newSub && newSub.trim() !== "") {
        addSubject(newSub);
        setSubject(newSub);
      }
    } else {
      setSubject(e.target.value);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!task.trim()) return;
    addTask(task, subject);
    setTask("");
    inputRef.current.focus();
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        type="text"
        placeholder="Enter task"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />

      <select value={subject} onChange={handleSubjectChange}>
        {subjects.map((sub, index) => (
          <option key={index} value={sub}>
            {sub}
          </option>
        ))}
        <option value="new">+ Add New Subject</option>
      </select>

      <button type="submit">Add</button>
    </form>
  );
}

export default TaskForm;