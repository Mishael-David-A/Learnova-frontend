import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function CourseDetails() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrolled, setEnrolled] = useState(false);
  const [message, setMessage] = useState("");

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);

  const user = JSON.parse(localStorage.getItem("learnovaUser") || "null");

  const isInstructor =
    user &&
    course &&
    course.instructor &&
    course.instructor.id === user.id;

  const canViewLessons = isInstructor || enrolled;

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/courses/${id}`
        );

        if (!response.ok) {
          setMessage("Unable to load course");
          return;
        }

        const data = await response.json();
        setCourse(data);
      } catch (error) {
        setMessage("Unable to connect to server");
      }
    };

    loadCourse();
  }, [id]);

  const loadLessons = async () => {
    if (!user) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8080/api/courses/${id}/lessons`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        setLessons([]);
        return;
      }

      const data = await response.json();
      setLessons(data);
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  useEffect(() => {
    loadLessons();
  }, [id, enrolled, user]);

  useEffect(() => {
    const checkEnrollment = async () => {
      if (!user) {
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:8080/api/enrollments/my",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          return;
        }

        const enrollments = await response.json();

        const isEnrolled = enrollments.some(
          (enrollment) => enrollment.course.id === Number(id)
        );

        setEnrolled(isEnrolled);
      } catch (error) {
        console.error("Unable to check enrollment");
      }
    };

    checkEnrollment();
  }, [id, user]);

  const enroll = async () => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/enrollments/course/${id}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        setMessage("Unable to enroll in this course");
        return;
      }

      setEnrolled(true);
      setMessage("You have enrolled in this course.");
      loadLessons();
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  const unenroll = async () => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/enrollments/course/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        setMessage("Unable to unenroll from this course");
        return;
      }

      setEnrolled(false);
      setSelectedLesson(null);
      setLessons([]);
      setMessage("You have unenrolled from this course.");
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  const saveLesson = async (event) => {
    event.preventDefault();

    const lessonData = {
      title: lessonTitle,
      content: lessonContent,
    };

    try {
      const url = editingLessonId
        ? `http://localhost:8080/api/lessons/${editingLessonId}`
        : `http://localhost:8080/api/courses/${id}/lessons`;

      const response = await fetch(url, {
        method: editingLessonId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(lessonData),
      });

      if (!response.ok) {
        setMessage(
          editingLessonId
            ? "Unable to update lesson"
            : "Unable to add lesson"
        );
        return;
      }

      setLessonTitle("");
      setLessonContent("");
      setEditingLessonId(null);
      setMessage(
        editingLessonId
          ? "Lesson updated successfully!"
          : "Lesson added successfully!"
      );

      loadLessons();
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  const startEditingLesson = (lesson) => {
    setEditingLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonContent(lesson.content);
    setMessage("");
  };

  const cancelEditingLesson = () => {
    setEditingLessonId(null);
    setLessonTitle("");
    setLessonContent("");
    setMessage("");
  };

  const deleteLesson = async (lessonId) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/lessons/${lessonId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        setMessage("Unable to delete lesson");
        return;
      }

      if (selectedLesson && selectedLesson.id === lessonId) {
        setSelectedLesson(null);
      }

      setMessage("Lesson deleted successfully!");
      loadLessons();
    } catch (error) {
      setMessage("Unable to connect to server");
    }
  };

  if (!course) {
    return <p>{message || "Loading course..."}</p>;
  }

  return (
    <section className="course-details">
      <Link to="/">Back to courses</Link>

      <h2>{course.title}</h2>

      <p>{course.description}</p>

      <p>
        <strong>Instructor:</strong>{" "}
        {course.instructor ? course.instructor.name : "Unknown"}
      </p>

      <p>
        <strong>Price:</strong> ₹{course.price}
      </p>

      <p>
        <strong>Category:</strong> {course.category}
      </p>

      {enrolled ? (
        <div>
          <p>You are enrolled in this course.</p>

          <button onClick={unenroll}>
            Unenroll from this course
          </button>
        </div>
      ) : (
        <button onClick={enroll}>
          Enroll in this course
        </button>
      )}

      {message && <p className="message">{message}</p>}

      <hr />

      <h3>Lessons</h3>

      {canViewLessons ? (
        <>
          {lessons.length === 0 && (
            <p>No lessons have been added yet.</p>
          )}

          <div className="lesson-list">
            {lessons.map((lesson) => (
              <div className="lesson-item" key={lesson.id}>
                <h4>
                  {lesson.orderIndex}. {lesson.title}
                </h4>

                {isInstructor && (
                  <div className="lesson-actions">
                    <button onClick={() => startEditingLesson(lesson)}>
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteLesson(lesson.id)}
                    >
                      Delete
                    </button>
                  </div>
                )}

                <button onClick={() => setSelectedLesson(lesson)}>
                  Open lesson
                </button>
              </div>
            ))}
          </div>

          {selectedLesson && (
            <div className="lesson-content">
              <h3>{selectedLesson.title}</h3>

              <p>{selectedLesson.content}</p>

              <button onClick={() => setSelectedLesson(null)}>
                Close lesson
              </button>
            </div>
          )}
        </>
      ) : (
        <p>Enroll in this course to access lessons.</p>
      )}

      {isInstructor && (
        <div className="lesson-form">
          <h3>
            {editingLessonId ? "Edit Lesson" : "Add a Lesson"}
          </h3>

          <form onSubmit={saveLesson}>
            <input
              type="text"
              placeholder="Lesson title"
              value={lessonTitle}
              onChange={(event) => setLessonTitle(event.target.value)}
              required
            />

            <textarea
              placeholder="Lesson content"
              value={lessonContent}
              onChange={(event) =>
                setLessonContent(event.target.value)
              }
              required
            />

            <button type="submit">
              {editingLessonId ? "Update Lesson" : "Add Lesson"}
            </button>

            {editingLessonId && (
              <button type="button" onClick={cancelEditingLesson}>
                Cancel
              </button>
            )}
          </form>
        </div>
      )}
    </section>
  );
}

export default CourseDetails;