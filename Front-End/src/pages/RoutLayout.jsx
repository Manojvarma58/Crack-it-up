import React from "react";
import { Outlet } from "react-router-dom";
import { Container } from "react-bootstrap";
import AppNavbar from "../components/Navbar"; // ✅ Import Navbar

const RoutLayout = () => {
  return (
    <>
      <AppNavbar /> {/* ✅ Navbar available for all pages */}
      <Container className="mt-4">
        <Outlet /> {/* ✅ Renders child routes */}
      </Container>
    </>
  );
};

export default RoutLayout;
