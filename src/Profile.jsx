import { useEffect, useState } from "react";

function Profile({ user, setUser }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:8080/api/users/profile",
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          setError("Unable to load profile.");
          setLoading(false);
          return;
        }

        const data = await response.json();
        setName(data.name);
        setLoading(false);
      } catch (error) {
        setError("Unable to connect to the server.");
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => {
        setMessage("");
        setError("");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [message, error]);

  const updateProfile = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (password && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/users/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            name,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          typeof data === "string"
            ? data
            : "Unable to update profile."
        );
        return;
      }

      setUser(data);
      localStorage.setItem("learnovaUser", JSON.stringify(data));

      setPassword("");
      setMessage("Profile updated successfully!");
    } catch (error) {
      setError("Unable to connect to the server.");
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  return (
    <section className="auth-section">
      <h2>My Profile</h2>

      <form onSubmit={updateProfile}>
        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <input
          type="email"
          value={user.email}
          disabled
        />

        <input
          type="password"
          placeholder="New password (optional)"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <button type="submit">Update Profile</button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {message && <p className="success-message">{message}</p>}
    </section>
  );
}

export default Profile;