import React, { useState, useEffect, useRef } from 'react';
import { employeeService } from '../services/api';
import { 
  Card, Row, Col, Button, Form, Table, 
  Alert, Dropdown, ProgressBar, Badge 
} from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChartBar, faFileExport, faFilter, 
  faCalendarAlt, faUsers, faMoneyBill, 
  faBuilding, faDownload, faPrint,
  faChartPie, faChartLine, faTable,
  faChevronDown, faRefresh, faSearch,
  faFilePdf, faFileExcel, faFileCsv
} from '@fortawesome/free-solid-svg-icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
         PieChart, Pie, Cell, LineChart, Line } from 'recharts';



const Reports = () => {
  const [employees, setEmployees] = useState([]);
  const [departmentStats, setDepartmentStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportType, setReportType] = useState('department');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [exportFormat, setExportFormat] = useState('pdf');
  const [chartData, setChartData] = useState([]);
  const [summaryStats, setSummaryStats] = useState({});
  
  // Report types
  const reportTypes = [
    { id: 'department', name: 'Department Analysis', icon: faBuilding },
    { id: 'salary', name: 'Salary Report', icon: faMoneyBill },
    { id: 'employee', name: 'Employee List', icon: faUsers },
    { id: 'hiring', name: 'Hiring Trends', icon: faChartLine },
    { id: 'performance', name: 'Performance', icon: faChartBar }
  ];

  // Departments for filter
  const departments = [
    'All Departments', 'IT', 'HR', 'Finance', 'Marketing', 
    'Sales', 'Operations', 'Engineering', 'Product', 'Customer Support'
  ];

  // Export formats
  const exportFormats = [
    { id: 'pdf', name: 'PDF', icon: faFilePdf, color: 'text-red-600' },
    { id: 'excel', name: 'Excel', icon: faFileExcel, color: 'text-green-600' },
    { id: 'csv', name: 'CSV', icon: faFileCsv, color: 'text-blue-600' }
  ];

  useEffect(() => {
    fetchReportData();
  }, []);

  useEffect(() => {
    prepareChartData();
  }, [employees, departmentStats, reportType]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [employeesData, statsData] = await Promise.all([
        employeeService.getAllEmployees(),
        employeeService.getDepartmentStats()
      ]);
      
      setEmployees(employeesData);
      setDepartmentStats(statsData);
      calculateSummaryStats(employeesData, statsData);
      setError(null);
    } catch (err) {
      setError('Failed to load report data. Please try again.');
      console.error('Error fetching report data:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummaryStats = (employeesData, statsData) => {
    if (!employeesData.length) return;

    const totalSalary = employeesData.reduce((sum, emp) => sum + emp.salary, 0);
    const avgSalary = totalSalary / employeesData.length;
    const activeEmployees = employeesData.filter(emp => emp.employmentStatus === 'ACTIVE').length;
    const onLeave = employeesData.filter(emp => emp.employmentStatus === 'ON_LEAVE').length;
    
    // Find highest paid employee
    const highestPaid = employeesData.reduce((max, emp) => 
      emp.salary > max.salary ? emp : max, employeesData[0]
    );

    // Find most populated department
    const mostPopulatedDept = Object.entries(statsData).reduce((max, [dept, count]) => 
      count > max.count ? { dept, count } : max, { dept: '', count: 0 }
    );

    setSummaryStats({
      totalEmployees: employeesData.length,
      activeEmployees,
      onLeave,
      avgSalary: avgSalary.toFixed(2),
      totalSalary: totalSalary.toFixed(2),
      highestPaid: {
        name: `${highestPaid.firstName} ${highestPaid.lastName}`,
        salary: highestPaid.salary,
        department: highestPaid.department
      },
      mostPopulatedDept
    });
  };

  const prepareChartData = () => {
    switch (reportType) {
      case 'department':
        prepareDepartmentChart();
        break;
      case 'salary':
        prepareSalaryChart();
        break;
      case 'hiring':
        prepareHiringTrendChart();
        break;
      default:
        setChartData([]);
    }
  };

  const prepareDepartmentChart = () => {
    const data = Object.entries(departmentStats).map(([name, count]) => ({
      name,
      employees: count,
      fill: getDepartmentColor(name)
    }));
    setChartData(data);
  };

  const prepareSalaryChart = () => {
    // Group by department and calculate average salary
    const salaryByDept = employees.reduce((acc, emp) => {
      if (!acc[emp.department]) {
        acc[emp.department] = { total: 0, count: 0 };
      }
      acc[emp.department].total += emp.salary;
      acc[emp.department].count++;
      return acc;
    }, {});

    const data = Object.entries(salaryByDept).map(([dept, data]) => ({
      department: dept,
      averageSalary: Math.round(data.total / data.count),
      fill: getDepartmentColor(dept)
    }));

    setChartData(data);
  };

  const prepareHiringTrendChart = () => {
    // Group hires by month
    const hiresByMonth = employees.reduce((acc, emp) => {
      if (!emp.hireDate) return acc;
      
      const date = new Date(emp.hireDate);
      const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!acc[monthYear]) {
        acc[monthYear] = 0;
      }
      acc[monthYear]++;
      return acc;
    }, {});

    const data = Object.entries(hiresByMonth)
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([month, hires]) => ({
        month: formatMonth(month),
        hires,
        date: month
      }));

    setChartData(data);
  };

  const getDepartmentColor = (department) => {
    const colors = {
      'IT': '#3b82f6',
      'HR': '#10b981',
      'Finance': '#8b5cf6',
      'Marketing': '#f59e0b',
      'Sales': '#ef4444',
      'Operations': '#6366f1',
      'Engineering': '#ec4899',
      'Product': '#14b8a6',
      'Customer Support': '#f97316',
      'Legal': '#84cc16'
    };
    return colors[department] || '#6b7280';
  };

  const formatMonth = (monthYear) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleExport = () => {
    // In a real application, this would call an API endpoint
    alert(`Exporting ${reportType} report as ${exportFormat.toUpperCase()}`);
    // Implementation for actual export would go here
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredEmployees = selectedDepartment === 'all' 
    ? employees 
    : employees.filter(emp => emp.department === selectedDepartment);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Reports & Analytics</h1>
            <p className="text-gray-600">
              Generate insights and analytics from your employee data
            </p>
          </div>
          <div className="flex space-x-3 mt-4 md:mt-0">
            <Button
              variant="outline-primary"
              onClick={handlePrint}
              className="flex items-center space-x-2"
            >
              <FontAwesomeIcon icon={faPrint} />
              <span>Print</span>
            </Button>
            <Dropdown>
              <Dropdown.Toggle variant="primary" className="btn-primary flex items-center space-x-2">
                <FontAwesomeIcon icon={faDownload} />
                <span>Export</span>
                <FontAwesomeIcon icon={faChevronDown} className="ml-2 text-xs" />
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {exportFormats.map(format => (
                  <Dropdown.Item 
                    key={format.id}
                    onClick={() => {
                      setExportFormat(format.id);
                      handleExport();
                    }}
                    className="flex items-center space-x-2"
                  >
                    <FontAwesomeIcon icon={format.icon} className={format.color} />
                    <span>Export as {format.name}</span>
                  </Dropdown.Item>
                ))}
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible className="mb-6">
            <Alert.Heading>Error!</Alert.Heading>
            <p>{error}</p>
          </Alert>
        )}
      </div>

      {/* Summary Stats Cards */}
      <Row className="mb-8">
        <Col lg={3} md={6} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-blue-50 to-blue-100">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Employees</p>
                  <h3 className="text-2xl font-bold text-gray-800">{summaryStats.totalEmployees || 0}</h3>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <FontAwesomeIcon icon={faUsers} className="text-blue-600 text-xl" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-green-600">
                  {summaryStats.activeEmployees || 0} active
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-green-50 to-green-100">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Avg. Salary</p>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {summaryStats.avgSalary ? formatCurrency(summaryStats.avgSalary) : '$0'}
                  </h3>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <FontAwesomeIcon icon={faMoneyBill} className="text-green-600 text-xl" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-gray-600">
                  Total: {summaryStats.totalSalary ? formatCurrency(summaryStats.totalSalary) : '$0'}
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-purple-50 to-purple-100">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Top Department</p>
                  <h3 className="text-xl font-bold text-gray-800">
                    {summaryStats.mostPopulatedDept?.dept || 'N/A'}
                  </h3>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <FontAwesomeIcon icon={faBuilding} className="text-purple-600 text-xl" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-gray-600">
                  {summaryStats.mostPopulatedDept?.count || 0} employees
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={3} md={6} className="mb-4">
          <Card className="card-hover border-0 bg-gradient-to-br from-yellow-50 to-yellow-100">
            <Card.Body>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Highest Paid</p>
                  <h3 className="text-xl font-bold text-gray-800">
                    {summaryStats.highestPaid?.salary ? formatCurrency(summaryStats.highestPaid.salary) : '$0'}
                  </h3>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <FontAwesomeIcon icon={faChartBar} className="text-yellow-600 text-xl" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-sm text-gray-600">
                  {summaryStats.highestPaid?.name || 'N/A'}
                </span>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Report Controls */}
      <Card className="mb-8">
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Report Type Selector */}
            <div>
              <label className="form-label">Report Type</label>
              <div className="space-y-2">
                {reportTypes.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setReportType(type.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition duration-200 ${
                      reportType === type.id 
                        ? 'bg-primary-100 border border-primary-300' 
                        : 'hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <FontAwesomeIcon 
                      icon={type.icon} 
                      className={`text-lg ${
                        reportType === type.id ? 'text-primary-600' : 'text-gray-500'
                      }`}
                    />
                    <span className={`font-medium ${
                      reportType === type.id ? 'text-primary-700' : 'text-gray-700'
                    }`}>
                      {type.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="md:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {/* Date Range */}
                <div>
                  <label className="form-label">Date Range</label>
                  <div className="space-y-2">
                    <input
                      type="date"
                      className="form-input"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    />
                    <input
                      type="date"
                      className="form-input"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Department Filter */}
                <div>
                  <label className="form-label">Department</label>
                  <select
                    className="form-input"
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                  >
                    {departments.map(dept => (
                      <option key={dept} value={dept === 'All Departments' ? 'all' : dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Export Format */}
                <div>
                  <label className="form-label">Export Format</label>
                  <div className="flex space-x-2">
                    {exportFormats.map(format => (
                      <button
                        key={format.id}
                        onClick={() => setExportFormat(format.id)}
                        className={`flex-1 flex flex-col items-center justify-center p-3 rounded-lg border transition duration-200 ${
                          exportFormat === format.id 
                            ? 'border-primary-500 bg-primary-50' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <FontAwesomeIcon icon={format.icon} className={`text-xl ${format.color}`} />
                        <span className="text-xs mt-1">{format.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  variant="primary"
                  onClick={handleExport}
                  className="flex items-center space-x-2"
                >
                  <FontAwesomeIcon icon={faFileExport} />
                  <span>Generate Report</span>
                </Button>
                <Button
                  variant="outline-secondary"
                  onClick={fetchReportData}
                  className="flex items-center space-x-2"
                >
                  <FontAwesomeIcon icon={faRefresh} />
                  <span>Refresh Data</span>
                </Button>
                <Button
                  variant="outline-primary"
                  onClick={() => {
                    setDateRange({ start: '', end: '' });
                    setSelectedDepartment('all');
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Charts and Visualizations */}
      {reportType === 'department' && (
        <Row className="mb-8">
          <Col lg={8} className="mb-4">
            <Card className="card-hover h-full">
              <Card.Body>
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Department Distribution</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="name" 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <Tooltip 
                        formatter={(value) => [`${value} employees`, 'Count']}
                        labelStyle={{ color: '#374151' }}
                        contentStyle={{ 
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem'
                        }}
                      />
                      <Legend />
                      <Bar 
                        dataKey="employees" 
                        name="Number of Employees"
                        radius={[4, 4, 0, 0]}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="card-hover h-full">
              <Card.Body>
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Department Breakdown</h3>
                <div className="space-y-4">
                  {chartData.map((dept, index) => (
                    <div key={dept.name} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: dept.fill }}
                          />
                          <span className="font-medium text-gray-700">{dept.name}</span>
                        </div>
                        <span className="text-gray-600">{dept.employees} employees</span>
                      </div>
                      <ProgressBar 
                        now={(dept.employees / employees.length) * 100} 
                        variant="info"
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {reportType === 'salary' && (
        <Row className="mb-8">
          <Col lg={12}>
            <Card className="card-hover">
              <Card.Body>
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Salary Analysis by Department</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="department" 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                      />
                      <Tooltip 
                        formatter={(value) => [`$${value.toLocaleString()}`, 'Average Salary']}
                        labelStyle={{ color: '#374151' }}
                      />
                      <Legend />
                      <Bar 
                        dataKey="averageSalary" 
                        name="Average Salary"
                        radius={[4, 4, 0, 0]}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {reportType === 'hiring' && (
        <Row className="mb-8">
          <Col lg={12}>
            <Card className="card-hover">
              <Card.Body>
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Hiring Trends</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="month" 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.5rem'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="hires" 
                        name="New Hires"
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={{ fill: '#3b82f6', r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Data Tables */}
      {(reportType === 'employee' || reportType === 'performance') && (
        <Card className="mb-8">
          <Card.Body>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                {reportType === 'employee' ? 'Employee List Report' : 'Performance Overview'}
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  Showing {filteredEmployees.length} employees
                </span>
                {selectedDepartment !== 'all' && (
                  <Badge bg="info" className="ml-2">
                    {selectedDepartment}
                  </Badge>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table hover className="min-w-full">
                <thead>
                  <tr>
                    <th className="table-header">Employee</th>
                    <th className="table-header">Department</th>
                    <th className="table-header">Position</th>
                    <th className="table-header">Salary</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Hire Date</th>
                    {reportType === 'performance' && (
                      <>
                        <th className="table-header">Tenure</th>
                        <th className="table-header">Performance</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-8 w-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                            <span className="text-primary-700 font-semibold text-sm">
                              {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {employee.firstName} {employee.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{employee.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge bg="info">{employee.department}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {employee.position}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">
                          {formatCurrency(employee.salary)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          bg={
                            employee.employmentStatus === 'ACTIVE' ? 'success' :
                            employee.employmentStatus === 'ON_LEAVE' ? 'warning' :
                            employee.employmentStatus === 'INACTIVE' ? 'secondary' : 'danger'
                          }
                        >
                          {employee.employmentStatus}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : 'N/A'}
                      </td>
                      {reportType === 'performance' && (
                        <>
                          <td className="px-6 py-4">
                            {employee.hireDate ? 
                              Math.floor((new Date() - new Date(employee.hireDate)) / (1000 * 60 * 60 * 24 * 365)) + ' yrs' : 
                              'N/A'
                            }
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <ProgressBar 
                                now={Math.random() * 100} 
                                className="flex-1 mr-2"
                                variant="success"
                              />
                              <span className="text-sm text-gray-600">
                                {Math.floor(Math.random() * 100)}%
                              </span>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-300 text-6xl mb-4">📊</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No data available</h3>
                <p className="text-gray-500">
                  {selectedDepartment !== 'all' 
                    ? `No employees found in ${selectedDepartment} department`
                    : 'No employee data available'
                  }
                </p>
              </div>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Additional Insights */}
      <Row>
        <Col lg={6} className="mb-4">
          <Card className="card-hover h-full">
            <Card.Body>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Insights</h3>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-blue-700">Salary Range</span>
                    <FontAwesomeIcon icon={faMoneyBill} className="text-blue-600" />
                  </div>
                  <p className="text-sm text-blue-600">
                    Min: {formatCurrency(Math.min(...employees.map(e => e.salary)))} | 
                    Max: {formatCurrency(Math.max(...employees.map(e => e.salary)))}
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-green-700">Status Distribution</span>
                    <FontAwesomeIcon icon={faUsers} className="text-green-600" />
                  </div>
                  <p className="text-sm text-green-600">
                    Active: {employees.filter(e => e.employmentStatus === 'ACTIVE').length} | 
                    On Leave: {employees.filter(e => e.employmentStatus === 'ON_LEAVE').length}
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-purple-700">Department Size</span>
                    <FontAwesomeIcon icon={faBuilding} className="text-purple-600" />
                  </div>
                  <p className="text-sm text-purple-600">
                    Largest: {summaryStats.mostPopulatedDept?.dept || 'N/A'} | 
                    Smallest: {Object.entries(departmentStats).sort(([,a], [,b]) => a - b)[0]?.[0] || 'N/A'}
                  </p>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-4">
          <Card className="card-hover h-full">
            <Card.Body>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Report Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setReportType('department')}
                  className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg text-center hover:from-blue-100 hover:to-blue-200 transition duration-200"
                >
                  <FontAwesomeIcon icon={faChartPie} className="text-blue-600 text-2xl mb-2" />
                  <p className="font-medium text-blue-700">Department Report</p>
                </button>
                <button
                  onClick={() => setReportType('salary')}
                  className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg text-center hover:from-green-100 hover:to-green-200 transition duration-200"
                >
                  <FontAwesomeIcon icon={faChartBar} className="text-green-600 text-2xl mb-2" />
                  <p className="font-medium text-green-700">Salary Report</p>
                </button>
                <button
                  onClick={() => setReportType('employee')}
                  className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg text-center hover:from-purple-100 hover:to-purple-200 transition duration-200"
                >
                  <FontAwesomeIcon icon={faTable} className="text-purple-600 text-2xl mb-2" />
                  <p className="font-medium text-purple-700">Employee List</p>
                </button>
                <button
                  onClick={handleExport}
                  className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg text-center hover:from-yellow-100 hover:to-yellow-200 transition duration-200"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-yellow-600 text-2xl mb-2" />
                  <p className="font-medium text-yellow-700">Export All</p>
                </button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Print-only styles and content */}
      <div className="hidden print:block">
        <h1 className="text-2xl font-bold mb-4">Employee Management System - Report</h1>
        <p className="text-gray-600 mb-6">Generated on: {new Date().toLocaleDateString()}</p>
        
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Summary Statistics</h2>
          <Table bordered className="w-full">
            <tbody>
              <tr>
                <td className="p-2 border">Total Employees</td>
                <td className="p-2 border">{summaryStats.totalEmployees}</td>
              </tr>
              <tr>
                <td className="p-2 border">Active Employees</td>
                <td className="p-2 border">{summaryStats.activeEmployees}</td>
              </tr>
              <tr>
                <td className="p-2 border">Average Salary</td>
                <td className="p-2 border">{formatCurrency(summaryStats.avgSalary)}</td>
              </tr>
              <tr>
                <td className="p-2 border">Total Salary</td>
                <td className="p-2 border">{formatCurrency(summaryStats.totalSalary)}</td>
              </tr>
            </tbody>
          </Table>
        </div>

        {filteredEmployees.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Employee Data</h2>
            <Table bordered className="w-full">
              <thead>
                <tr>
                  <th className="p-2 border">Name</th>
                  <th className="p-2 border">Department</th>
                  <th className="p-2 border">Position</th>
                  <th className="p-2 border">Salary</th>
                  <th className="p-2 border">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.slice(0, 20).map((employee) => (
                  <tr key={employee.id}>
                    <td className="p-2 border">{employee.firstName} {employee.lastName}</td>
                    <td className="p-2 border">{employee.department}</td>
                    <td className="p-2 border">{employee.position}</td>
                    <td className="p-2 border">{formatCurrency(employee.salary)}</td>
                    <td className="p-2 border">{employee.employmentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;