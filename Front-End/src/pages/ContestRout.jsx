import React from 'react'
import { Outlet } from 'react-router-dom'
import { Container } from "react-bootstrap";
import QuestionComponent from './QuestionComponent';
function ContestRout() {
  return (
    <div>
      <Container className="mt-4">
        <Outlet /> 
      </Container>
    </div>
  )
}

export default ContestRout