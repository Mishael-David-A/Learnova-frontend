import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function InstructorDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [message, setMessage] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentsMessage, setStudentsMessage] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/instructor/dashboard",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          setMessage("Unable to load instructor dashboard");
          return;
        }

        const data = await response.json();
        setDashboard(data);
      } catch (error) {
        setMessage("Unable to connect to server");
      }
    };

    loadDashboard();
  }, []);

  const viewStudents = async (course) => {
    setSelectedCourse(course);
    setStudents([]);
    setStudentsMessage("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/enrollments/course/${course.id}/students`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        setStudentsMessage("Unable to load enrolled students.");
        return;
      }

      const data = await response.json();

      if (data.length === 0) {
        setStudentsMessage("No students have enrolled in this course yet.");
      } else {
        setStudents(data);
      }
    } catch (error) {
      setStudentsMessage("Unable to connect to server.");
    }
  };

  const closeStudents = () => {
    setSelectedCourse(null);
    setStudents([]);
    setStudentsMessage("");
  };

  if (message) {
    return <p className="message">{message}</p>;
  }

  if (!dashboard) {
    return <p>Loading instructor dashboard...</p>;
  }

  return (
    <section className="instructor-dashboard">
      <h2>Instructor Dashboard</h2>

      <div className="dashboard-stats">
        <div className="dashboard-card">
          <h3>{dashboard.totalCourses}</h3>
          <p>Total Courses</p>
        </div>

        <div className="dashboard-card">
          <h3>{dashboard.totalStudents}</h3>
          <p>Total Students</p>
        </div>
      </div>

      <h3>My Courses</h3>

      {dashboard.courses.length === 0 ? (
        <p>You have not created any courses yet.</p>
      ) : (
        <div className="course-list">
          {dashboard.courses.map((course) => (
            <div className="course-card" key={course.id}>
              <h4>{course.title}</h4>

              <p>{course.description}</p>

              <p>
                <strong>Price:</strong> ₹{course.price}
              </p>

              <p>
                <strong>Category:</strong> {course.category}
              </p>

              <div className="course-actions">
                <Link to={`/courses/${course.id}`}>
                  Open Course
                </Link>

                <button
                  onClick={() => viewStudents(course)}
                >
                  Students Enrolled
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCourse && (
        <section className="students-section">
          <h3>
            Students Enrolled in {selectedCourse.title}
          </h3>

          <button onClick={closeStudents}>
            Close
          </button>

          {studentsMessage && (
            <p className="message">{studentsMessage}</p>
          )}

          {students.length > 0 && (
            <ul className="student-list">
              {students.map((studentName, index) => (
                <li key={index}>
                  {studentName}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </section>
  );
}

export default InstructorDashboard;