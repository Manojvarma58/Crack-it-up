import { useEffect, useState } from "react";
import { Container, Form, Button, Alert, Row, Col } from "react-bootstrap";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";

const QuestionComponent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [rollNo, setRollNo] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [saved, setSaved] = useState(false);
  const { user } = useUser();
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const questionRes = await axios.get(
          `https://crackitup-2-0.onrender.com/adminApi/questions/${id}`
        );
        setQuestion(questionRes.data);

        const email = user.primaryEmailAddress?.emailAddress;
        const contestantRes = await axios.get(
          "https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail",
          { params: { email } }
        );

        if (contestantRes.data.exists) {
          const rollNumber = contestantRes.data.payload.rollNo;
          setRollNo(rollNumber);

          const contestantData = await axios.get(
            `https://crackitup-2-0.onrender.com/contestantApi/getContestant/${rollNumber}`
          );

          const storedTime = localStorage.getItem(`contest-timer-${rollNumber}`);
          setTimeLeft(storedTime ? parseInt(storedTime) : contestantData.data.remainingTime || 900);
        } else {
          alert("Contestant not found. Register first.");
          navigate("/signin");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, [id, navigate, user]);

  useEffect(() => {
    if (!timeLeft || !rollNo) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        localStorage.setItem(`contest-timer-${rollNo}`, prev - 1);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, rollNo]);

  useEffect(() => {
    const handleNavigation = (event) => {
      const allowedPaths = [`/contestRout`, `/contestRout/question/${id}`];
      if (!allowedPaths.some((path) => location.pathname.startsWith(path))) {
        event.preventDefault();
        alert("You are leaving the contest. Submitting...");
        handleSubmit();
      }
    };

    window.addEventListener("popstate", handleNavigation);
    return () => {
      window.removeEventListener("popstate", handleNavigation);
    };
  }, [navigate, location.pathname]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        alert("You left the contest tab. Submitting contest...");
        handleSubmit();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const handleSaveAnswer = async () => {
    try {
      await axios.post("https://crackitup-2-0.onrender.com/contestantApi/saveAnswer", {
        rollNo,
        questionId: id,
        answer,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      navigate("/questionsrout");
    } catch (error) {
      console.error("Error saving answer:", error);
    }
  };

  const handleSubmit = async () => {
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) {
        alert("Session expired. Please log in again.");
        navigate("/");
        return;
      }

      const { data } = await axios.get(
        "https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail",
        { params: { email } }
      );

      if (!data.exists) {
        alert("Error: Contestant not found.");
        navigate("/signin");
        return;
      }

      const rollNo = data.payload.rollNo;
      const storedTime = localStorage.getItem(`contest-timer-${rollNo}`);
      const finalTimeLeft = storedTime ? parseInt(storedTime) : timeLeft;
      const totalTimeSpent = 900 - finalTimeLeft;

      await axios.put("https://crackitup-2-0.onrender.com/contestantApi/submitContest", {
        rollNo,
        totalTime: totalTimeSpent,
      });

      const res = await axios.get(
        `https://crackitup-2-0.onrender.com/contestantApi/checkContestant/${rollNo}`
      );

      const points = res.data.payload.points;
      const totalTime = res.data.payload.totalTime;


      await axios.post("https://crackitup-2-0.onrender.com/leaderboardApi/addContestant", {
        email,
        rollNo,
        points,
        totalTime,
      });

      alert("Contest submitted!");
      localStorage.removeItem(`contest-timer-${rollNo}`);
      navigate("/leaderboard");
    } catch (error) {
      console.error("Error submitting contest:", error.response?.data || error);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <Container>
      {question ? (
        <>
          <Row className="align-items-center mb-3">
            <Col>
              <h3>{question.title}</h3>
            </Col>
            <Col className="text-end">
              <Alert variant="danger" className="d-inline-block p-2">
                ⏳ {formatTime(timeLeft)}
              </Alert>
            </Col>
          </Row>

          <div className="question-box p-3 border rounded bg-light">
            <h5>Description:</h5>
            <pre className="bg-dark text-light p-3 rounded">{question.description}</pre>
          </div>

          {saved && <Alert variant="success">✅ Answer Saved!</Alert>}

          <Form className="mt-3">
            <Form.Group>
              <Form.Label>
                <b>Your Answer:</b>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="border border-primary"
                placeholder="Write your solution here..."
              />
            </Form.Group>

            <Button className="mt-3 btn-success" onClick={handleSaveAnswer}>
              💾 Save Answer
            </Button>
          </Form>
        </>
      ) : (
        <Alert variant="danger">❌ Question not found!</Alert>
      )}
    </Container>
  );
};

export default QuestionComponent;
