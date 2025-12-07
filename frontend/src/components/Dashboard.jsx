import React, { useState, useEffect } from 'react';
import { employeeService } from '../services/api';
import { Card, Row, Col, ProgressBar } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUsers, faBuilding, faMoneyBill, 
  faCalendarCheck, faChartPie, faUserCheck,
  faArrowUp, faArrowDown, faExchangeAlt
} from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    departments: 0,
    avgSalary: 0,
    totalSalary: 0,
    onLeave: 0
  });
  
  const [departmentStats, setDepartmentStats] = useState({});
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [employees, deptStats] = await Promise.all([
        employeeService.getAllEmployees(),
        employeeService.getDepartmentStats()
      ]);

      // Calculate statistics
      const activeEmployees = employees.filter(e => e.employmentStatus === 'ACTIVE').length;
      const onLeaveEmployees = employees.filter(e => e.employmentStatus === 'ON_LEAVE').length;
      const totalSalary = employees.reduce((sum, emp) => sum + emp.salary, 0);
      const avgSalary = employees.length > 0 ? totalSalary / employees.length : 0;

      // Get recent employees (last 5)
      const sortedEmployees = [...employees]
        .sort((a, b) => new Date(b.hireDate) - new Date(a.hireDate))
        .slice(0, 5);

      setStats({
        totalEmployees: employees.length,
        activeEmployees,
        departments: Object.keys(deptStats).length,
        avgSalary: parseFloat(avgSalary.toFixed(2)),
        totalSalary: parseFloat(totalSalary.toFixed(2)),
        onLeave: onLeaveEmployees
      });

      setDepartmentStats(deptStats);
      setRecentEmployees(sortedEmployees);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: faUsers,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Active Employees',
      value: stats.activeEmployees,
      icon: faUserCheck,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
      change: '+8%',
      trend: 'up'
    },
    {
      title: 'Departments',
      value: stats.departments,
      icon: faBuilding,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      change: '+2',
      trend: 'up'
    },
    {
      title: 'Avg Salary',
      value: `$${stats.avgSalary.toLocaleString()}`,
      icon: faMoneyBill,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      change: '+5%',
      trend: 'up'
    }
  ];

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <FontAwesomeIcon icon={faArrowUp} className="text-green-500" />;
      case 'down': return <FontAwesomeIcon icon={faArrowDown} className="text-red-500" />;
      default: return <FontAwesomeIcon icon={faExchangeAlt} className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome to your Employee Management System dashboard</p>
      </div>

      {/* Stats Cards */}
      <Row className="mb-8">
        {statCards.map((stat, index) => (
          <Col key={index} lg={3} md={6} className="mb-4">
            <Card className="card-hover border-0">
              <Card.Body>
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                    <FontAwesomeIcon icon={stat.icon} className={`text-xl ${stat.textColor}`} />
                  </div>
                  <div className="flex items-center space-x-1">
                    {getTrendIcon(stat.trend)}
                    <span className={`text-sm font-medium ${
                      stat.trend === 'up' ? 'text-green-600' : 
                      stat.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                <p className="text-gray-600 text-sm">{stat.title}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts and Recent Employees */}
      <Row>
        {/* Department Distribution */}
        <Col lg={8} className="mb-4">
          <Card className="card-hover border-0 h-full">
            <Card.Body>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Department Distribution</h3>
                  <p className="text-gray-600 text-sm">Employee count by department</p>
                </div>
                <div className="p-2 bg-purple-50 rounded-lg">
                  <FontAwesomeIcon icon={faChartPie} className="text-purple-600" />
                </div>
              </div>
              
              <div className="space-y-4">
                {Object.entries(departmentStats).map(([dept, count]) => {
                  const percentage = (count / stats.totalEmployees) * 100;
                  return (
                    <div key={dept} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium text-gray-700">{dept}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-600">{count} employees</span>
                          <span className="text-sm font-medium text-gray-500">
                            ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                      <ProgressBar 
                        now={percentage} 
                        className="h-2"
                        variant="info"
                      />
                    </div>
                  );
                })}
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Employees */}
        <Col lg={4} className="mb-4">
          <Card className="card-hover border-0 h-full">
            <Card.Body>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Recent Hires</h3>
                  <p className="text-gray-600 text-sm">Latest employees joined</p>
                </div>
                <div className="p-2 bg-green-50 rounded-lg">
                  <FontAwesomeIcon icon={faCalendarCheck} className="text-green-600" />
                </div>
              </div>

              <div className="space-y-4">
                {recentEmployees.map((employee) => (
                  <div key={employee.id} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition duration-200">
                    <div className="h-10 w-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-700 font-semibold">
                        {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-800">
                        {employee.firstName} {employee.lastName}
                      </h4>
                      <p className="text-xs text-gray-500">{employee.department}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-700">
                        {new Date(employee.hireDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        employee.employmentStatus === 'ACTIVE' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {employee.employmentStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <Link 
                  to="/employees" 
                  className="block text-center text-primary-600 hover:text-primary-800 font-medium text-sm transition duration-300"
                >
                  View All Employees →
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Stats */}
      <Row className="mt-6">
        <Col md={4} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
            <Card.Body className="text-center">
              <FontAwesomeIcon icon={faMoneyBill} className="text-3xl text-blue-600 mb-3" />
              <h4 className="text-lg font-semibold text-gray-800 mb-1">
                ${stats.totalSalary.toLocaleString()}
              </h4>
              <p className="text-gray-600 text-sm">Total Monthly Salary</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-green-50 to-emerald-50">
            <Card.Body className="text-center">
              <FontAwesomeIcon icon={faUserCheck} className="text-3xl text-green-600 mb-3" />
              <h4 className="text-lg font-semibold text-gray-800 mb-1">
                {((stats.activeEmployees / stats.totalEmployees) * 100).toFixed(1)}%
              </h4>
              <p className="text-gray-600 text-sm">Active Workforce</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-yellow-50 to-amber-50">
            <Card.Body className="text-center">
              <FontAwesomeIcon icon={faCalendarCheck} className="text-3xl text-yellow-600 mb-3" />
              <h4 className="text-lg font-semibold text-gray-800 mb-1">
                {stats.onLeave}
              </h4>
              <p className="text-gray-600 text-sm">Employees On Leave</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;