import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { Container, Form, Button, Alert } from "react-bootstrap";
import axios from "axios";

function PanelAdmin() {
    const { user } = useUser();
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const [question, setQuestion] = useState({
      title: "",
      description: "",
      difficulty: "easy",
      expectedOutput: "",
    });
    const [message, setMessage] = useState({ type: "", text: "" });
  
    // ✅ Check if the user is an admin
    useEffect(() => {
      if (user) {
        axios
          .get("https://crackitup-2-0.onrender.com/adminApi/checkAdmin", { params: { email: user.primaryEmailAddress.emailAddress } })
          .then((res) => {
            if (res.data.isAdmin) {
              setIsAdmin(true);
            }
          })
          .catch((error) => {
            console.error("Error checking admin status:", error);
          })
          .finally(() => setLoading(false));
      }
    }, [user]);
  
    // ✅ Handle Form Submission
    const handleSubmit = async (e) => {
      e.preventDefault();
      setMessage({ type: "", text: "" });
  
      try {
        const response = await axios.post("https://crackitup-2-0.onrender.com/adminApi/add", {
          email: user.primaryEmailAddress.emailAddress,
          title: question.title,
          description: question.description,
          difficulty: question.difficulty.toLowerCase(),
          expectedOutput: question.expectedOutput,
        });
  
        setMessage({ type: "success", text: response.data.message });
        setQuestion({ title: "", description: "", difficulty: "easy", expectedOutput: "" }); // Reset form
      } catch (error) {
        setMessage({ type: "danger", text: error.response?.data.message || "Something went wrong!" });
      }
    };
  
    if (loading) {
      return <Container className="mt-5 text-center"><h3>Loading...</h3></Container>;
    }
  
    if (!isAdmin) {
      return <Container className="mt-5 text-center"><Alert variant="danger">Only admins can access this page.</Alert></Container>;
    }
  
    return (
      <Container>
        <h2 className="text-center my-4">Admin Panel - Add Question</h2>
  
        {message.text && <Alert variant={message.type}>{message.text}</Alert>}
  
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter question title"
              value={question.title}
              onChange={(e) => setQuestion({ ...question, title: e.target.value })}
              required
            />
          </Form.Group>
  
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              placeholder="Enter question description"
              value={question.description}
              onChange={(e) => setQuestion({ ...question, description: e.target.value })}
              required
            />
          </Form.Group>
  
          <Form.Group className="mb-3">
            <Form.Label>Difficulty</Form.Label>
            <Form.Select
              value={question.difficulty}
              onChange={(e) => setQuestion({ ...question, difficulty: e.target.value })}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Form.Select>
          </Form.Group>
  
          <Form.Group className="mb-3">
            <Form.Label>Expected Output</Form.Label>
            <Form.Control
            as="textarea"  // ✅ Use 'as' instead of 'type'
                rows={5}       // ✅ Allow multiline input
           placeholder="Enter expected output"
            value={question.expectedOutput}
            onChange={(e) => setQuestion({ ...question, expectedOutput: e.target.value })}
           required
            />
          </Form.Group>
  
          <Button type="submit" variant="primary">Add Question</Button>
        </Form>
      </Container>
    );
}

export default PanelAdmin
