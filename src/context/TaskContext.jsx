import { createContext, useState, useEffect, useMemo } from "react";

export const TaskContext = createContext();

function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [subjects, setSubjects] = useState(() => {
    const saved = localStorage.getItem("subjects");
    return saved
      ? JSON.parse(saved)
      : ["Study", "Math", "Science", "Revision"];
  });

  const [filter, setFilter] = useState("all");
  const [subject, setSubject] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const addTask = (text, subject) => {
    const newTask = {
      id: Date.now(),
      text,
      subject,
      completed: false,
    };
    setTasks((prev) => [...prev, newTask]);
  };

  const addSubject = (newSub) => {
    if (!subjects.includes(newSub)) {
      setSubjects((prev) => [...prev, newSub]);
    }
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleComplete = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const editTask = (id) => {
    const newText = prompt("Edit task:");
    if (!newText) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, text: newText } : task
      )
    );
  };

  const deleteSubject = (sub) => {
    setSubjects((prev) => prev.filter((s) => s !== sub));
    setTasks((prev) => prev.filter((task) => task.subject !== sub));
  };

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("subjects", JSON.stringify(subjects));
  }, [subjects]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filter === "completed" && !task.completed) return false;
      if (filter === "pending" && task.completed) return false;

      if (subject !== "all" && task.subject !== subject) return false;

      if (
        searchTerm &&
        !task.text.toLowerCase().includes(searchTerm.toLowerCase())
      )
        return false;

      return true;
    });
  }, [tasks, filter, subject, searchTerm]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        addTask,
        deleteTask,
        toggleComplete,
        editTask,
        addSubject,
        deleteSubject,
        subjects,
        setFilter,
        setSubject,
        setSearchTerm,
        subject,
        filter,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export default TaskProvider;