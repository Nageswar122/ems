import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faChartBar, faHome, faUserPlus } from '@fortawesome/free-solid-svg-icons';
import EmployeeList from './components/EmployeeList';
import Dashboard from './components/Dashboard';
import './App.css';
import Reports from './components/Reports';
function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar bg="white" expand="lg" className="shadow-sm border-b border-gray-200">
          <Container fluid className="px-6">
            <Navbar.Brand as={Link} to="/" className="flex items-center space-x-2">
              <div className="p-2 bg-primary-100 rounded-lg">
                <FontAwesomeIcon icon={faUsers} className="text-primary-600 text-xl" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Employee Management</h1>
                <p className="text-xs text-gray-500">System v1.0</p>
              </div>
            </Navbar.Brand>
            
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="ms-auto me-4">
                <Nav.Link as={Link} to="/" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition duration-300">
                  <FontAwesomeIcon icon={faHome} className="text-gray-600" />
                  <span className="font-medium">Dashboard</span>
                </Nav.Link>
                <Nav.Link as={Link} to="/employees" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition duration-300">
                  <FontAwesomeIcon icon={faUsers} className="text-gray-600" />
                  <span className="font-medium">Employees</span>
                </Nav.Link>
                <Nav.Link as={Link} to="/reports" className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition duration-300">
                  <FontAwesomeIcon icon={faChartBar} className="text-gray-600" />
                  <span className="font-medium">Reports</span>
                </Nav.Link>
              </Nav>
              
              <Button as={Link} to="/employees/add" className="btn-primary flex items-center space-x-2">
                <FontAwesomeIcon icon={faUserPlus} />
                <span>Add Employee</span>
              </Button>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <div className="py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employees" element={<EmployeeList />} />
            <Route path="/employees/add" element={<EmployeeList />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </div>
        
        <footer className="bg-white border-t border-gray-200 py-6 mt-12">
          <Container fluid className="px-6">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="mb-4 md:mb-0">
                <p className="text-gray-600 text-sm">
                  © {new Date().getFullYear()} Employee Management System. All rights reserved.
                </p>
              </div>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-500 hover:text-primary-600 text-sm transition duration-300">Privacy Policy</a>
                <a href="#" className="text-gray-500 hover:text-primary-600 text-sm transition duration-300">Terms of Service</a>
                <a href="#" className="text-gray-500 hover:text-primary-600 text-sm transition duration-300">Contact</a>
              </div>
            </div>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

export default App;