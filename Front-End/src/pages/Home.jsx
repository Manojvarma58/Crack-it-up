import { Button, Card, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { useEffect } from "react";
import axios from "axios";
import Signing from "./Signing";


const Home = () => {
  const navigate = useNavigate();
  const { user, isSignedIn } = useUser();

  useEffect(() => {
    if (!user) return;

    const checkUserRole = async () => {
        try {
            const email = user?.primaryEmailAddress?.emailAddress;
            if (!email) return;

            // 1️⃣ Check if user is an Admin
            const adminRes = await axios.get("https://crackitup-2-0.onrender.com/adminApi/checkAdmin", {
                params: { email },
            });

            if (adminRes.data.isAdmin) {
                navigate("/adminPanel");
                return;
            }

            // 2️⃣ Check if user is a Contestant
            const contestantRes = await axios.get("https://crackitup-2-0.onrender.com/contestantApi/checkContestantByEmail", {
                params: { email },
            });

            if (contestantRes.data.exists) {
                navigate("/contest");
                return;
            } else {
                navigate("/verify-roll");
            }
        } catch (error) {
            console.error("Error checking user role:", error);
            navigate("/verify-roll");
        }
    };
        checkUserRole();
    }, [user]);


  return (
    <Container className="text-center mt-5">
      {isSignedIn ? (
        <Card className="p-5 shadow-lg">
          <h1>Welcome to CrackITUp-2.0 Contest</h1>
          <p>Solve coding challenges and compete with others.</p>
          <Button onClick={() => navigate("/contest")} variant="primary">
            Start Contest
          </Button>
        </Card>
      ) : (
        <Signing />
      )}
    </Container>
  );
};

export default Home;
