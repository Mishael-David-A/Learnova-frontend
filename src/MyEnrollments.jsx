import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyEnrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEnrollments = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/enrollments/my",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          setLoading(false);
          return;
        }

        const data = await response.json();
        setEnrollments(data);
      } catch (error) {
        console.error("Unable to load enrollments");
      } finally {
        setLoading(false);
      }
    };

    loadEnrollments();
  }, []);

  if (loading) {
    return <p>Loading your enrollments...</p>;
  }

  return (
    <section className="enrollments-page">
      <h2>My Enrollments</h2>

      {enrollments.length === 0 ? (
        <p>You have not enrolled in any courses yet.</p>
      ) : (
        <div className="course-list">
          {enrollments.map((enrollment) => (
            <Link
              to={`/courses/${enrollment.course.id}`}
              className="course-card-link"
              key={enrollment.id}
            >
              <div className="course-card">
                <h3>{enrollment.course.title}</h3>

                <p>{enrollment.course.description}</p>

                <p>
                  <strong>Instructor:</strong>{" "}
                  {enrollment.course.instructor
                    ? enrollment.course.instructor.name
                    : "Unknown"}
                </p>

                <p>
                  <strong>Price:</strong> ₹{enrollment.course.price}
                </p>

                <p>
                  <strong>Category:</strong> {enrollment.course.category}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyEnrollments;