import { Navbar, Nav, Container } from "react-bootstrap";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

const AppNavbar = () => {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">CrackITUp-2.0</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/contest">Contest</Nav.Link>
            <Nav.Link as={Link} to="/leaderboard">Leaderboard</Nav.Link>
            <SignedIn>
              <Nav.Link as={Link} to="/adminpanel">Admin Panel</Nav.Link>
            </SignedIn>
          </Nav>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AppNavbar;
