import { useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Container, Form, Button, Alert, Spinner } from "react-bootstrap";

const VerifyRoll = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [rollNo, setRollNo] = useState("");
  const [branch, setBranch] = useState("");
  const [section, setSection] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const email = user?.primaryEmailAddress?.emailAddress;

    if (!email) {
      setError("Email is required for registration.");
      setLoading(false);
      return;
    }

    try {
      // Post the new contestant details
      const response = await axios.post("https://crackitup-2-0.onrender.com/contestantApi/register", {
        email,
        rollNo,
        branch,
        section,
      });

      console.log("Contestant Registered:", response.data);
      alert("Registration successful! Redirecting to contest.");
      navigate("/contest");
    } catch (error) {
      console.error("Error registering contestant:", error);
      setError("Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-5">
      <h2>Enter Your Details</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Roll Number</Form.Label>
          <Form.Control
            type="text"
            required
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Branch</Form.Label>
          <Form.Control
            type="text"
            required
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Section</Form.Label>
          <Form.Control
            type="text"
            required
            value={section}
            onChange={(e) => setSection(e.target.value)}
          />
        </Form.Group>
        <Button type="submit" disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : "Submit"}
        </Button>
      </Form>
    </Container>
  );
};

export default VerifyRoll;
