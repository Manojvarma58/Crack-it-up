import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import { SignedIn, useUser } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import axios from "axios";
import RoutLayout from "./pages/RoutLayout";
import Home from "./pages/Home";
import Contest from "./pages/Contest";
import Leaderboard from "./pages/Leaderboard";
import PanelAdmin from "./pages/PanelAdmin";
import VerifyRoll from "./pages/VerifyRoll";
import Signing from "./pages/Signing";
import ContestQuestions from "./pages/ContestQuestions";
import QuestionComponent from "./pages/QuestionComponent";
import ContestRout from "./pages/ContestRout";

// ✅ Admin Route Wrapper
const AdminRoute = ({ children }) => {
  const { user } = useUser();
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) return;
      try {
        const email = user.primaryEmailAddress?.emailAddress;
        const { data } = await axios.get("https://crackitup-2-0.onrender.com/adminApi/checkAdmin", { params: { email } });
        setIsAdmin(data.isAdmin);
      } catch (error) {
        console.error("Error checking admin status:", error);
        setIsAdmin(false);
      }
    };

    checkAdmin();
  }, [user]);

  if (isAdmin === null) return <p>Loading...</p>;
  return isAdmin ? children : <Navigate to="/" />;
};

// ✅ Define Routes with Layout
const router = createBrowserRouter([
  {
    path: "/",
    element: <RoutLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/signin", element: <Signing /> },
      { path: "/verify-roll", element: <SignedIn><VerifyRoll /></SignedIn> },
      { path: "/contest", element: <SignedIn><Contest /></SignedIn> },
      { path: "/leaderboard", element: <SignedIn><Leaderboard /></SignedIn> },
      {
        path: "/adminpanel",
        element: (
          <SignedIn>
            <PanelAdmin/>
          </SignedIn>
        ),
      },
    ],
  },
  {
    path: "questionsrout", 
    element: <SignedIn><ContestRout/></SignedIn>, 
    children: [
      { path: "", element: <SignedIn><ContestQuestions/></SignedIn> },
      { path: "question/:id", element: <SignedIn><QuestionComponent /></SignedIn> }
    ],
  }
  
]);

const App = () => <RouterProvider router={router} />;

export default App;
