import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080";

export default function ReviewSection({ courseId, user }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/reviews/course/${courseId}`,
        {
          withCredentials: true,
        }
      );

      setReviews(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [courseId]);

  const submitReview = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await axios.post(
        `${API_URL}/api/reviews/course/${courseId}`,
        {
          rating,
          comment,
        },
        {
          withCredentials: true,
        }
      );

      setComment("");
      setRating(5);
      setMessage("Review submitted successfully");
      loadReviews();
    } catch (error) {
      setMessage(
        error.response?.data || "Could not submit review"
      );
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await axios.delete(
        `${API_URL}/api/reviews/${reviewId}`,
        {
          withCredentials: true,
        }
      );

      loadReviews();
    } catch (error) {
      console.error(error);
    }
  };

  const myReview = user
    ? reviews.find(
        (review) =>
          review.student?.email === user.email
      )
    : null;

  const averageRating =
    reviews.length === 0
      ? 0
      : (
          reviews.reduce(
            (total, review) => total + review.rating,
            0
          ) / reviews.length
        ).toFixed(1);

  return (
    <div className="review-section">
      <h3>Reviews</h3>

      <p>
        Average rating: <strong>{averageRating}</strong> / 5
        {" "}
        ({reviews.length} review{reviews.length === 1 ? "" : "s"})
      </p>

      {user && !myReview && (
        <form onSubmit={submitReview}>
          <h4>Leave a review</h4>

          <div>
            <label>Rating</label>
            <select
              value={rating}
              onChange={(event) =>
                setRating(Number(event.target.value))
              }
            >
              <option value="1">1 - Poor</option>
              <option value="2">2 - Fair</option>
              <option value="3">3 - Good</option>
              <option value="4">4 - Very good</option>
              <option value="5">5 - Excellent</option>
            </select>
          </div>

          <div>
            <label>Comment</label>
            <textarea
              value={comment}
              onChange={(event) =>
                setComment(event.target.value)
              }
              placeholder="Write your review"
              rows={3}
            />
          </div>

          <button type="submit">
            Submit Review
          </button>
        </form>
      )}

      {message && <p>{message}</p>}

      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <div>
          {reviews.map((review) => (
            <div key={review.id} className="review-card">
              <p>
                <strong>
                  {review.student?.name || "Student"}
                </strong>
              </p>

              <p>
                Rating: {review.rating} / 5
              </p>

              <p>{review.comment}</p>

              {(user?.email === review.student?.email ||
                user?.role === "ADMIN" ||
                user?.role === "ROLE_ADMIN") && (
                <button
                  onClick={() =>
                    deleteReview(review.id)
                  }
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}