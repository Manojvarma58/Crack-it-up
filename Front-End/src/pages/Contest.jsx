import { useEffect, useState } from "react";
import { Container, Button, Alert, Spinner } from "react-bootstrap";
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Contest = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [contestStatus, setContestStatus] = useState({ start: false, end: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rollNo, setRollNo] = useState("");

  useEffect(() => {
    if (!user) return;

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) {
      setError("Email not found. Please log in again.");
      return;
    }

    const fetchContestStatus = async () => {
      try {
        const { data } = await axios.get("https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail", {
          params: { email },
        });

        if (data.exists) {
          setContestStatus({ start: data.payload.start, end: data.payload.end });
          setRollNo(data.payload.rollNo);
        } else {
          setTimeout(() => navigate("/verify-roll"), 500);
        }
      } catch (error) {
        console.error("Error fetching contest status:", error);
        setError("Failed to fetch contest status. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchContestStatus();
  }, [user, navigate]);

  const handleStartContest = async () => {
    try {
      console.log("Starting contest...");
      localStorage.clear()
      const res = await axios.put("https://crackitup-2-0.onrender.com/contestantApi/startContest", { rollNo });

      if (res.status === 200) {
        setContestStatus({ start: true, end: false });
        navigate("/questionsrout");
      }
    } catch (error) {
      console.error("Error starting contest:", error);
      setError("Failed to start the contest. Please try again.");
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
        <p>Loading contest status...</p>
      </Container>
    );
  }

  if (contestStatus.start && contestStatus.end) {
    return (
      <Container className="text-center mt-5">
        <Alert variant="success">
          <h4>You have completed the contest! 🎉</h4>
          <p>Check the leaderboard to see your rank.</p>
          <Button variant="primary" onClick={() => navigate("/leaderboard")}>
            Go to Leaderboard
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="text-center mt-5">
      {error && <Alert variant="danger">{error}</Alert>}
      {!contestStatus.start && (
        <Button variant="primary" onClick={handleStartContest}>
          Start Contest
        </Button>
      )}
      {contestStatus.start && !contestStatus.end && (
        <Alert variant="info">
          <h5>Contest Started! Proceed to questions.</h5>
          <Button variant="success" onClick={() => navigate("/questionsrout")}>
            Go to Questions
          </Button>
        </Alert>
      )}
    </Container>
  );
};

export default Contest;
