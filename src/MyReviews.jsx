import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadReviews = async () => {
    try {
      const response = await fetch(
        "http://localhost:8080/api/reviews/my",
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        setError("Unable to load your reviews.");
        return;
      }

      const data = await response.json();
      setReviews(data);
      setError("");
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const startEditing = (review) => {
    setEditingId(review.id);
    setRating(review.rating);
    setComment(review.comment || "");
    setMessage("");
    setError("");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setRating(5);
    setComment("");
    setMessage("");
    setError("");
  };

  const saveReview = async (event, id) => {
    event.preventDefault();

    if (rating < 1 || rating > 5) {
      setError("Rating must be between 1 and 5.");
      return;
    }

    if (!comment.trim()) {
      setError("Please enter a review comment.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/reviews/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rating: Number(rating),
            comment,
          }),
        }
      );

      if (!response.ok) {
        setError("Unable to update review.");
        return;
      }

      setMessage("Review updated successfully!");
      cancelEditing();
      loadReviews();
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const deleteReview = async (id) => {
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/reviews/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        setError("Unable to delete review.");
        return;
      }

      setMessage("Review deleted successfully!");
      loadReviews();
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  const renderStars = (value) => {
    return (
      <>
        {"★".repeat(value)}
        {"☆".repeat(5 - value)}
      </>
    );
  };

  return (
    <section className="my-reviews-section">
      <h2>My Reviews</h2>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {message && (
        <p className="success-message">{message}</p>
      )}

      {reviews.length === 0 ? (
        <p>You have not written any reviews yet.</p>
      ) : (
        <div className="reviews-list">
          {reviews.map((review) => (
            <div className="review-card" key={review.id}>
              <h3>{review.courseTitle}</h3>

              <p className="review-stars">
                {renderStars(review.rating)}
              </p>

              <p>{review.comment}</p>

              <div className="review-actions">
                <Link to={`/courses/${review.courseId}`}>
                  View Course
                </Link>

                <button
                  onClick={() => startEditing(review)}
                >
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteReview(review.id)}
                >
                  Delete
                </button>
              </div>

              {editingId === review.id && (
                <form
                  className="review-edit-form"
                  onSubmit={(event) => saveReview(event, review.id)}
                >
                  <select
                    value={rating}
                    onChange={(event) =>
                      setRating(Number(event.target.value))
                    }
                  >
                    <option value="1">1 - Poor</option>
                    <option value="2">2 - Fair</option>
                    <option value="3">3 - Good</option>
                    <option value="4">4 - Very Good</option>
                    <option value="5">5 - Excellent</option>
                  </select>

                  <textarea
                    placeholder="Update your review"
                    value={comment}
                    onChange={(event) =>
                      setComment(event.target.value)
                    }
                  ></textarea>

                  <button type="submit">
                    Save Changes
                  </button>

                  <button
                    type="button"
                    onClick={cancelEditing}
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyReviews;