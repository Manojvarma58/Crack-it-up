import { useEffect, useState, useRef } from "react";
import { Container, Card, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";

const ContestQuestions = () => {
  const [rollNo, setRollNo] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [solvedQuestions, setSolvedQuestions] = useState([]);
  const [timeLeft, setTimeLeft] = useState(900);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const { user } = useUser();
  const isSubmitting = useRef(false);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handleBackNavigation);

    const handleTabSwitch = () => {
      if (document.hidden) {
        handleSubmit();
      }
    };
    document.addEventListener("visibilitychange", handleTabSwitch);

    return () => {
      window.removeEventListener("popstate", handleBackNavigation);
      document.removeEventListener("visibilitychange", handleTabSwitch);
    };
  }, []);

  const handleBackNavigation = (event) => {
    window.history.pushState(null, "", window.location.href);
    alert("You cannot go back during the contest.");
  };

  useEffect(() => {
    const fetchContestData = async () => {
      try {
        const email = user.primaryEmailAddress?.emailAddress;
        if (!email) {
          alert("Session expired. Please log in again.");
          navigate("/");
          return;
        }

        const [contestantRes, questionRes] = await Promise.all([
          axios.get("https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail", { params: { email } }),
          axios.get("https://crackitup-2-0.onrender.com/adminApi/questions")
        ]);

        if (contestantRes.data.exists) {
          const contestantRollNo = contestantRes.data.payload.rollNo;
          setRollNo(contestantRollNo);

          const contestantData = await axios.get(`https://crackitup-2-0.onrender.com/contestantApi/getContestant/${contestantRollNo}`);
          const storedTime = localStorage.getItem(`contest-timer-${contestantRollNo}`);
          
          setTimeLeft(storedTime ? Math.max(parseInt(storedTime), 0) : contestantData.data.remainingTime || 900);
          setSolvedQuestions(contestantData.data.solutions.map((sol) => sol.questionId._id));
        } else {
          alert("Contestant not found. Register first.");
          navigate("/register");
          return;
        }

        setQuestions(questionRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContestData();
  }, [navigate, user]);

  useEffect(() => {
    if (timeLeft <= 0 || !rollNo) return;

    const timer = setInterval(async () => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }

        const updatedTime = prev - 1;
        localStorage.setItem(`contest-timer-${rollNo}`, updatedTime);
        updateTotalTimeInBackend(updatedTime);
        return updatedTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, rollNo]);

  const updateTotalTimeInBackend = async (updatedTime) => {
    try {
      await axios.put("https://crackitup-2-0.onrender.com/contestantApi/updateTotalTime", {
        rollNo,
        totalTime: 900 - updatedTime,
      });
    } catch (error) {
      console.error("Error updating total time:", error);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting.current) return;
    isSubmitting.current = true;

    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      const { data } = await axios.get("https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail", { params: { email } });
      if (!data.exists) {
        alert("Error: Contestant not found.");
        return;
      }

      const contestantRollNo = data.payload.rollNo;
      const storedTime = localStorage.getItem(`contest-timer-${contestantRollNo}`);
      const finalTimeLeft = storedTime ? Math.max(parseInt(storedTime), 0) : timeLeft;
      const totalTimeSpent = 900 - finalTimeLeft;

      await axios.put("https://crackitup-2-0.onrender.com/contestantApi/submitContest", {
        rollNo: contestantRollNo,
        totalTime: totalTimeSpent,
      });

      const res = await axios.get(`https://crackitup-2-0.onrender.com/contestantApi/checkContestant/${contestantRollNo}`);
      const points = res.data.payload.points;
      const totalTime = res.data.payload.totalTime;

      await axios.post("https://crackitup-2-0.onrender.com/leaderboardApi/addContestant", {
        email,
        rollNo: contestantRollNo,
        points,
        totalTime,
      });

      alert("Contest submitted!");
      localStorage.removeItem(`contest-timer-${contestantRollNo}`);
      navigate("/leaderboard");
    } catch (error) {
      console.error("Error submitting contest:", error);
    }
  };

  return (
    <Container>
      <h2 className="text-center my-4">Contest Questions</h2>
      <Alert variant="info" className="text-center">
        <strong>Roll Number: {rollNo || "Loading..."}</strong>
      </Alert>
      <Alert variant="danger" className="text-center">
        ⏳ Time Left: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
      </Alert>

      {loading ? (
        <div className="text-center mt-5">
          <Spinner animation="border" />
          <p>Loading Questions...</p>
        </div>
      ) : (
        questions.map((q) => (
          <Card key={q._id} className="mb-3 p-3 shadow-sm">
            <h5>{q.title} <span className="text-muted">({q.difficulty})</span></h5>
            <Button
              variant={solvedQuestions.includes(q._id) ? "secondary" : "success"}
              disabled={solvedQuestions.includes(q._id)}
              onClick={() => navigate(`/questionsrout/question/${q._id}`)}
            >
              {solvedQuestions.includes(q._id) ? "Solved" : "Solve"}
            </Button>
          </Card>
        ))
      )}

      <Button variant="danger" className="d-flex mt-3 mx-auto" onClick={handleSubmit}>
        Submit Contest
      </Button>
    </Container>
  );
};

export default ContestQuestions;
