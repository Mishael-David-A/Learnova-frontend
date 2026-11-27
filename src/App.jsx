import MyEnrollments from "./MyEnrollments";
import CourseDetails from "./CourseDetails";
import InstructorDashboard from "./InstructorDashboard";
import { Link, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

const categories = [
  "Programming",
  "Web Development",
  "Data Science",
  "Design",
  "Business",
];

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");

  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("learnovaUser");

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => {
      loadCourses();
    }, 300);

    return () => clearTimeout(delay);
  }, [selectedCategory, searchTerm]);

  const loadCourses = async () => {
    try {
      const params = new URLSearchParams();

      if (selectedCategory) {
        params.append("category", selectedCategory);
      }

      if (searchTerm.trim()) {
        params.append("search", searchTerm.trim());
      }

      const queryString = params.toString();

      const url = queryString
        ? `http://localhost:8080/api/courses?${queryString}`
        : "http://localhost:8080/api/courses";

      const response = await fetch(url);
      const data = await response.json();

      setCourses(data);
    } catch (error) {
      setMessage("Unable to load courses");
    }
  };

  const handleAuth = async (event) => {
    event.preventDefault();

    const endpoint = authMode === "signup" ? "signup" : "login";
    const requestBody =
      authMode === "signup"
        ? { name, email, password }
        : { email, password };

    try {
      const response = await fetch(
        `http://localhost:8080/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(requestBody),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setAuthMessage(
          typeof data === "string" ? data : "Authentication failed"
        );
        return;
      }

      setUser(data);
      localStorage.setItem("learnovaUser", JSON.stringify(data));

      setName("");
      setEmail("");
      setPassword("");
      setAuthMessage("");
    } catch (error) {
      setAuthMessage("Unable to connect to server");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("learnovaUser");
    setAuthMessage("");
  };

  const startEditing = (course) => {
    setEditingCourseId(course.id);
    setTitle(course.title);
    setDescription(course.description);
    setPrice(course.price);
    setCategory(course.category || "");
    setMessage("");
  };

  const cancelEditing = () => {
    setEditingCourseId(null);
    setTitle("");
    setDescription("");
    setPrice("");
    setCategory("");
    setMessage("");
  };

  const saveCourse = async (event) => {
    event.preventDefault();

    const courseData = {
      title,
      description,
      price: Number(price),
      category,
    };

    try {
      const url = editingCourseId
        ? `http://localhost:8080/api/courses/${editingCourseId}`
        : "http://localhost:8080/api/courses";

      const response = await fetch(url, {
        method: editingCourseId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(courseData),
      });

      if (!response.ok) {
        throw new Error("Unable to save course");
      }

      cancelEditing();
      setMessage(
        editingCourseId
          ? "Course updated successfully!"
          : "Course added successfully!"
      );

      loadCourses();
    } catch (error) {
      setMessage(
        editingCourseId
          ? "Unable to update course"
          : "Unable to add course"
      );
    }
  };

  const deleteCourse = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/courses/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete course");
      }

      setMessage("Course deleted successfully!");
      loadCourses();
    } catch (error) {
      setMessage("Unable to delete course");
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Learnova</h1>
        <p>Your online learning platform</p>

        {user && (
          <nav className="main-nav">
            <Link to="/">Home</Link>
            <Link to="/my-enrollments">My Enrollments</Link>
            <Link to="/instructor-dashboard">Instructor Dashboard</Link>
          </nav>
        )}

        {user ? (
          <div>
            <p>
              Welcome, <strong>{user.name}</strong>
            </p>
            <button onClick={logout}>Logout</button>
          </div>
        ) : (
          <p>Please log in or create an account</p>
        )}
      </header>

      <main className="main">
        <Routes>
          <Route
            path="*"
            element={
              <>
                {!user && (
                  <section className="auth-section">
                    <h2>
                      {authMode === "signup" ? "Create Account" : "Login"}
                    </h2>

                    <form onSubmit={handleAuth}>
                      {authMode === "signup" && (
                        <input
                          type="text"
                          placeholder="Full name"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          required
                        />
                      )}

                      <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                      />

                      <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(event) =>
                          setPassword(event.target.value)
                        }
                        required
                      />

                      <button type="submit">
                        {authMode === "signup" ? "Sign Up" : "Login"}
                      </button>
                    </form>

                    <button
                      type="button"
                      onClick={() =>
                        setAuthMode(
                          authMode === "signup" ? "login" : "signup"
                        )
                      }
                    >
                      {authMode === "signup"
                        ? "Already have an account? Login"
                        : "Need an account? Sign Up"}
                    </button>

                    {authMessage && (
                      <p className="message">{authMessage}</p>
                    )}
                  </section>
                )}

                {user && (
                  <>
                    <section className="form-section">
                      <h2>
                        {editingCourseId ? "Edit Course" : "Add a Course"}
                      </h2>

                      <form onSubmit={saveCourse}>
                        <input
                          type="text"
                          placeholder="Title"
                          value={title}
                          onChange={(event) => setTitle(event.target.value)}
                          required
                        />

                        <textarea
                          placeholder="Description"
                          value={description}
                          onChange={(event) =>
                            setDescription(event.target.value)
                          }
                          required
                        />

                        <input
                          type="number"
                          placeholder="Price"
                          value={price}
                          onChange={(event) => setPrice(event.target.value)}
                          required
                        />

                        <select
                          value={category}
                          onChange={(event) =>
                            setCategory(event.target.value)
                          }
                          required
                        >
                          <option value="">Select a category</option>
                          {categories.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>

                        <button type="submit">
                          {editingCourseId
                            ? "Update Course"
                            : "Add Course"}
                        </button>

                        {editingCourseId && (
                          <button type="button" onClick={cancelEditing}>
                            Cancel
                          </button>
                        )}
                      </form>

                      {message && <p className="message">{message}</p>}
                    </section>

                    <section className="courses-section">
                      <h2>Courses</h2>

                      <input
                        type="text"
                        placeholder="Search courses by title"
                        value={searchTerm}
                        onChange={(event) =>
                          setSearchTerm(event.target.value)
                        }
                        className="search-input"
                      />

                      <select
                        className="category-filter"
                        value={selectedCategory}
                        onChange={(event) =>
                          setSelectedCategory(event.target.value)
                        }
                      >
                        <option value="">All Categories</option>
                        {categories.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>

                      <div className="course-list">
                        {courses.map((course) => (
                          <Link
                            to={`/courses/${course.id}`}
                            className="course-card-link"
                            key={course.id}
                          >
                            <div className="course-card">
                              <h3>{course.title}</h3>

                              <p>{course.description}</p>

                              <p>
                                <strong>Instructor:</strong>{" "}
                                {course.instructor
                                  ? course.instructor.name
                                  : "Unknown"}
                              </p>

                              <p>
                                <strong>Price:</strong> ₹{course.price}
                              </p>

                              <p>
                                <strong>Category:</strong> {course.category}
                              </p>

                              {course.instructor &&
                                course.instructor.id === user.id && (
                                  <div className="course-actions">
                                    <button
                                      onClick={(event) => {
                                        event.preventDefault();
                                        startEditing(course);
                                      }}
                                    >
                                      Edit
                                    </button>

                                    <button
                                      className="delete-button"
                                      onClick={(event) => {
                                        event.preventDefault();
                                        deleteCourse(course.id);
                                      }}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </section>
                  </>
                )}
              </>
            }
          />

          <Route path="/courses/:id" element={<CourseDetails />} />

          <Route
            path="/instructor-dashboard"
            element={<InstructorDashboard />}
          />

          <Route path="/my-enrollments" element={<MyEnrollments />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;