import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:8080";

function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState("");

  const user = JSON.parse(
    localStorage.getItem("learnovaUser") || "null"
  );

  const loadCourses = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/courses`,
        {
          withCredentials: true,
        }
      );

      const instructorCourses = response.data.filter(
        (course) =>
          course.instructor &&
          course.instructor.email === user.email
      );

      setCourses(instructorCourses);
    } catch (error) {
      console.error(error);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/reviews/instructor`,
        {
          withCredentials: true,
        }
      );

      setReviews(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (user) {
      loadCourses();
      loadReviews();
    }
  }, []);

  const deleteReview = async (reviewId) => {
    try {
      await axios.delete(
        `${API_URL}/api/reviews/${reviewId}`,
        {
          withCredentials: true,
        }
      );

      setMessage("Review deleted successfully");
      loadReviews();
    } catch (error) {
      setMessage(
        error.response?.data || "Could not delete review"
      );
    }
  };

  return (
    <div className="instructor-dashboard">
      <h2>Instructor Dashboard</h2>

      <p>Welcome, {user?.name}</p>

      {message && <p className="message">{message}</p>}

      <div className="dashboard-section">
        <h3>Your Courses</h3>

        {courses.length === 0 ? (
          <p>You have not created any courses yet.</p>
        ) : (
          <div className="course-list">
            {courses.map((course) => (
              <div className="course-card" key={course.id}>
                <h4>{course.title}</h4>

                <p>{course.category}</p>

                <p>₹{course.price}</p>

                <Link to={`/course/${course.id}`}>
                  Open Course
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-section">
        <h3>Students Enrolled</h3>

        <p>
          Enrollment details are available inside each course.
        </p>
      </div>

      <div className="dashboard-section">
        <h3>Review Management</h3>

        {reviews.length === 0 ? (
          <p>No reviews have been received yet.</p>
        ) : (
          <div className="review-management-list">
            {reviews.map((review) => (
              <div
                className="review-management-card"
                key={review.id}
              >
                <h4>{review.courseTitle}</h4>

                <p>
                  <strong>Student:</strong>{" "}
                  {review.studentName}
                </p>

                <p>
                  <strong>Rating:</strong>{" "}
                  {review.rating} / 5
                </p>

                <p>
                  <strong>Comment:</strong>{" "}
                  {review.comment || "No comment"}
                </p>

                <button
                  onClick={() =>
                    deleteReview(review.id)
                  }
                >
                  Delete Review
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default InstructorDashboard;