import { useContext, useEffect, useState, useRef } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { TaskContext } from "./context/TaskContext";
import TaskForm from "./components/TaskForm";
import "./App.css";

function SubjectsPage() {
  const { subjects, deleteSubject, setSubject, setFilter } =
    useContext(TaskContext);
  const navigate = useNavigate();

  return (
    <div>
      <h2>All Subjects</h2>
      <ul>
        {subjects.map((sub) => (
          <li key={sub} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px", padding: "10px" }}>
            <span>{sub}</span>
            <button onClick={() => {
              setSubject(sub);
              setFilter("all");
              navigate("/tasks");
            }}>
              View Tasks
            </button>
            <button onClick={() => deleteSubject(sub)}>❌</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TasksPage() {
  const {
    filteredTasks,
    deleteTask,
    toggleComplete,
    editTask,
    setFilter,
    setSearchTerm,
    setSubject,
    subject,
    filter,
    subjects,
  } = useContext(TaskContext);

  const searchRef = useRef(null);
  const handleSearchChange = (e) => {
    const value = e.target.value;
    clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      setSearchTerm(value);
    }, 400);
  };

  const getHeading = () => {
    if (subject === "all") {
      if (filter === "all") return "All Tasks";
      if (filter === "completed") return "Completed Tasks";
      if (filter === "pending") return "Pending Tasks";
    } else {
      if (filter === "all") return `${subject} - All Tasks`;
      if (filter === "completed") return `${subject} - Completed Tasks`;
      if (filter === "pending") return `${subject} - Pending Tasks`;
    }
  };

  return (
    <div className="layout">
      <div className="main">
        <div className="card">
          <TaskForm />
        </div>

        <input
          type="text"
          placeholder="Search tasks..."
          onChange={handleSearchChange}
          style={{ margin: "10px 0", padding: "8px", width: "100%" }}
        />

        <h2>{getHeading()}</h2>

        <div className="card">
          <ul>
            {filteredTasks.length === 0 ? (
              <p>No tasks found.</p>
            ) : (
              filteredTasks.map((task) => (
                <li key={task.id}>
                  <span
                    onClick={() => toggleComplete(task.id)}
                    style={{
                      textDecoration: task.completed ? "line-through" : "none",
                      cursor: "pointer",
                    }}
                  >
                    📚 {task.text} ({task.subject})
                  </span>
                  <div>
                    <button onClick={() => editTask(task.id)}>Edit</button>
                    <button onClick={() => deleteTask(task.id)}>Delete</button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="sidebar">
        <h3>Subjects</h3>
        <button onClick={() => { setSubject("all"); setFilter("all"); }}>
          All Subjects
        </button>
        <div className="sidebar-section">
          {subjects.map((sub) => (
            <div key={sub} style={{ display: "flex", gap: "5px" }}>
              <button onClick={() => { setSubject(sub); setFilter("all"); }}>
                {sub}
              </button>
            </div>
          ))}
        </div>

        <h3>Status</h3>
        <div className="sidebar-section">
          <button onClick={() => setFilter("all")}>All</button>
          <button onClick={() => setFilter("completed")}>Completed</button>
          <button onClick={() => setFilter("pending")}>Pending</button>
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const [quote, setQuote] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const quotes = [
    "The secret of getting ahead is getting started.",
    "It always seems impossible until it's done.",
    "Don't watch the clock; do what it does. Keep going.",
    "Success is the sum of small efforts repeated day in and day out.",
    "Believe you can and you're halfway there.",
    "Stay focused and keep learning!",
    "Push yourself, because no one else is going to do it for you.",
    "Great things never come from comfort zones.",
  ];

  useEffect(() => {
    const random = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(random);
    setLoading(false);
  }, []);

  return (
    <div>
      <div className="header">
        <h1>Student Study Planner</h1>
        <p>Manage your study tasks efficiently 📚</p>
      </div>

      <div className="card">
        {loading ? <p>Loading quote...</p> : <p>"{quote}"</p>}
      </div>

      <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
        <button onClick={() => navigate("/tasks")}>Go to Tasks</button>
        <button onClick={() => navigate("/subjects")}>View Subjects</button>
        <button onClick={() => navigate("/quiz")}>Take a Quiz 🧠</button>
      </div>
    </div>
  );
}

function QuizPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [finished, setFinished] = useState(false);
  const [category, setCategory] = useState("18");

  const categories = [
    { label: "Computer Science", value: "18" },
    { label: "Math", value: "19" },
    { label: "Science", value: "17" },
    { label: "General Knowledge", value: "9" },
    { label: "Geography", value: "22" },
    { label: "History", value: "23" },
  ];

  const fetchQuiz = () => {
    setLoading(true);
    setError(false);
    setQuestions([]);
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setFinished(false);

    fetch(`https://opentdb.com/api.php?amount=5&category=${category}&type=multiple`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        const formatted = data.results.map((q) => {
          const options = [...q.incorrect_answers, q.correct_answer].sort(
            () => Math.random() - 0.5
          );
          return {
            question: q.question,
            options,
            answer: q.correct_answer,
          };
        });
        setQuestions(formatted);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  };

  const handleAnswer = (option) => {
    if (selected) return;
    setSelected(option);
    if (option === questions[current].answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrent((prev) => prev + 1);
      setSelected(null);
    }
  };

  return (
    <div style={{ maxWidth: "650px", margin: "0 auto" }}>
      <h2>Study Quiz 🧠</h2>
      <p style={{ color: "#aaa" }}>Test your knowledge with random questions!</p>

      {!questions.length && !loading && !error && !finished && (
        <div className="card">
          <h3>Select a Subject</h3>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              background: "#111",
              color: "white",
              border: "1px solid #333",
              marginBottom: "15px",
            }}
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <button onClick={fetchQuiz}>Start Quiz</button>
        </div>
      )}

      {loading && <p>Loading questions...</p>}

      {error && (
        <div>
          <p style={{ color: "red" }}>Could not load questions. Try again!</p>
          <button onClick={fetchQuiz}>Retry</button>
        </div>
      )}

      {finished && (
        <div className="card" style={{ textAlign: "center" }}>
          <h3>Quiz Finished! 🎉</h3>
          <p>Your Score: {score} / {questions.length}</p>
          <button onClick={() => {
            setQuestions([]);
            setFinished(false);
            setSelected(null);
          }} style={{ marginTop: "10px" }}>
            Try Another Subject
          </button>
        </div>
      )}

      {!loading && !finished && questions.length > 0 && (
        <div className="card">
          <p style={{ color: "#aaa", fontSize: "13px" }}>
            Question {current + 1} of {questions.length}
          </p>
          <p
            style={{ marginBottom: "15px" }}
            dangerouslySetInnerHTML={{ __html: questions[current].question }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {questions[current].options.map((option, i) => {
              let bg = "linear-gradient(135deg, #a855f7, #6366f1)";
              if (selected) {
                if (option === questions[current].answer) bg = "#16a34a";
                else if (option === selected) bg = "#dc2626";
              }
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  style={{ background: bg, textAlign: "left" }}
                  dangerouslySetInnerHTML={{ __html: option }}
                />
              );
            })}
          </div>
          {selected && (
            <button onClick={handleNext} style={{ marginTop: "15px" }}>
              {current + 1 >= questions.length ? "See Results" : "Next →"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <div>
      <nav className="navbar">
        <h2>Study Planner</h2>
        <div style={{ display: "flex", gap: "15px" }}>
          <Link to="/">Home</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/subjects">Subjects</Link>
          <Link to="/quiz">Quiz</Link>
        </div>
        <div>
          <button>Login</button>
          <button>Signup</button>
        </div>
      </nav>

      <div style={{ padding: "20px" }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/quiz" element={<QuizPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;