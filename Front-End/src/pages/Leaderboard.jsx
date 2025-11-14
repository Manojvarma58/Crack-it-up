import { useEffect, useState } from "react";
import { Table, Container, Spinner, Alert } from "react-bootstrap";
import axios from "axios";

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await axios.get("https://crackitup-2-0.onrender.com/leaderboardApi/sortedLeaderboard");
        setLeaderboard(data.leaderboard); // ✅ Updated to use sortedLeaderboard
      } catch (err) {
        setError("Failed to fetch leaderboard");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  return (
    <Container>
      <h2 className="text-center my-4">🏆 Leaderboard</h2>

      {loading ? (
        <div className="text-center">
          <Spinner animation="border" />
        </div>
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Email</th>
              <th>Roll No</th>
              <th>Points</th>
              <th>Total Time (s)</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, index) => (
              <tr key={entry.rollNo}>
                <td>{index + 1}</td>
                <td>{entry.email}</td>
                <td>{entry.rollNo}</td>
                <td>{entry.points}</td>
                <td>{entry.totalTime}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default Leaderboard;
