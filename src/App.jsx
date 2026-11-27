import MyEnrollments from "./MyEnrollments";
import CourseDetails from "./CourseDetails";
import InstructorDashboard from "./InstructorDashboard";
import Profile from "./Profile";
import MyReviews from "./MyReviews";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authError, setAuthError] = useState("");

  const [courses, setCourses] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => {
        setMessage("");
        setError("");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [message, error]);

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

      if (!response.ok) {
        setError("Unable to load courses.");
        return;
      }

      const data = await response.json();
      setCourses(data);
      setError("");
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const handleAuth = async (event) => {
    event.preventDefault();

    if (authMode === "signup" && !name.trim()) {
      setAuthError("Name is required.");
      return;
    }

    if (!email.trim()) {
      setAuthError("Email is required.");
      return;
    }

    if (!password || password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }

    setAuthError("");
    setAuthMessage("");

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
        setAuthError(
          typeof data === "string"
            ? data
            : "Invalid email or password."
        );
        return;
      }

      setUser(data);
      localStorage.setItem("learnovaUser", JSON.stringify(data));

      setName("");
      setEmail("");
      setPassword("");
      setAuthMessage(
        authMode === "signup"
          ? "Account created successfully!"
          : "Logged in successfully!"
      );
    } catch (error) {
      setAuthError("Unable to connect to the server.");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("learnovaUser");
    setAuthMessage("");
    setAuthError("");
    navigate("/");
  };

  const startEditing = (course) => {
    setEditingCourseId(course.id);
    setTitle(course.title);
    setDescription(course.description);
    setPrice(course.price);
    setCategory(course.category || "");
    setMessage("");
    setError("");
  };

  const cancelEditing = () => {
    setEditingCourseId(null);
    setTitle("");
    setDescription("");
    setPrice("");
    setCategory("");
    setMessage("");
    setError("");
  };

  const saveCourse = async (event) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Course title is required.");
      return;
    }

    if (!description.trim()) {
      setError("Course description is required.");
      return;
    }

    if (price === "" || isNaN(Number(price)) || Number(price) < 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    setError("");
    setMessage("");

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
        setError(
          editingCourseId
            ? "Unable to update course."
            : "Unable to add course."
        );
        return;
      }

      cancelEditing();
      setMessage(
        editingCourseId
          ? "Course updated successfully!"
          : "Course added successfully!"
      );

      loadCourses();
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const deleteCourse = async (id) => {
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/courses/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        setError("Unable to delete course. You may not have permission.");
        return;
      }

      setMessage("Course deleted successfully!");
      loadCourses();
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const isAdmin =
    user &&
    (user.role === "ADMIN" || user.role === "ROLE_ADMIN");

  const isCourseOwner = (course) =>
    course.instructor && course.instructor.id === user.id;

  const renderStars = (rating) => {
    const fullStars = Math.round(rating || 0);

    return (
      <>
        {"★".repeat(fullStars)}
        {"☆".repeat(5 - fullStars)}
      </>
    );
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
            <Link to="/profile">Profile</Link>
            <Link to="/my-reviews">My Reviews</Link>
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
                      onClick={() => {
                        setAuthMode(
                          authMode === "signup" ? "login" : "signup"
                        );
                        setAuthError("");
                        setAuthMessage("");
                      }}
                    >
                      {authMode === "signup"
                        ? "Already have an account? Login"
                        : "Need an account? Sign Up"}
                    </button>

                    {authError && (
                      <p className="error-message">{authError}</p>
                    )}

                    {authMessage && (
                      <p className="success-message">{authMessage}</p>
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
                        />

                        <textarea
                          placeholder="Description"
                          value={description}
                          onChange={(event) =>
                            setDescription(event.target.value)
                          }
                        />

                        <input
                          type="number"
                          placeholder="Price"
                          value={price}
                          onChange={(event) => setPrice(event.target.value)}
                        />

                        <select
                          value={category}
                          onChange={(event) =>
                            setCategory(event.target.value)
                          }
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

                      {error && (
                        <p className="error-message">{error}</p>
                      )}

                      {message && (
                        <p className="success-message">{message}</p>
                      )}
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

                      {error && (
                        <p className="error-message">{error}</p>
                      )}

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

                              <div className="course-rating">
                                <span className="stars">
                                  {renderStars(course.averageRating)}
                                </span>

                                <span>
                                  {(course.averageRating || 0).toFixed(1)}{" "}
                                  ({course.reviewCount || 0} review
                                  {course.reviewCount === 1 ? "" : "s"})
                                </span>
                              </div>

                              {(isCourseOwner(course) || isAdmin) && (
                                <div className="course-actions">
                                  {isCourseOwner(course) && (
                                    <button
                                      onClick={(event) => {
                                        event.preventDefault();
                                        startEditing(course);
                                      }}
                                    >
                                      Edit
                                    </button>
                                  )}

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

          <Route
            path="/profile"
            element={<Profile user={user} setUser={setUser} />}
          />

          <Route path="/my-reviews" element={<MyReviews />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;