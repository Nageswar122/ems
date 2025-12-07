import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { employeeService } from '../services/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, faTrash, faEye, faPlus, 
  faSearch, faFilter, faSort, faRefresh,
  faChevronLeft, faChevronRight,
  faAngleDoubleLeft, faAngleDoubleRight,
  faStepBackward, faStepForward
} from '@fortawesome/free-solid-svg-icons';
import { Modal, Button, Alert, Badge, Form } from 'react-bootstrap';
import EmployeeForm from './EmployeeForm';
import EmployeeDetail from './EmployeeDetail';

const EmployeeList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortField, setSortField] = useState('firstName');
  const [sortOrder, setSortOrder] = useState('asc');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Departments for filter
  const departments = [
    'IT', 'HR', 'Finance', 'Marketing', 'Sales', 
    'Operations', 'Engineering', 'Product', 'Customer Support'
  ];

  // Status options
  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
    { value: 'ON_LEAVE', label: 'On Leave' },
    { value: 'TERMINATED', label: 'Terminated' }
  ];

  // Items per page options
  const itemsPerPageOptions = [5, 10, 20, 50, 100];

  useEffect(() => {
    fetchEmployees();
    // Check if we're coming from add employee route
    if (location.pathname === '/employees/add') {
      setSelectedEmployee(null);
      setShowForm(true);
      navigate('/employees'); // Reset URL
    }
  }, [location.pathname, navigate]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await employeeService.getAllEmployees();
      setEmployees(data);
      setError(null);
      // Reset to first page when data changes
      setCurrentPage(1);
    } catch (err) {
      setError('Failed to fetch employees. Please try again.');
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
    let filtered = [...employees];

    // Apply search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(emp => 
        emp.firstName.toLowerCase().includes(term) ||
        emp.lastName.toLowerCase().includes(term) ||
        emp.email.toLowerCase().includes(term) ||
        emp.position.toLowerCase().includes(term)
      );
    }

    // Apply department filter
    if (filterDepartment) {
      filtered = filtered.filter(emp => emp.department === filterDepartment);
    }

    // Apply status filter
    if (filterStatus) {
      filtered = filtered.filter(emp => emp.employmentStatus === filterStatus);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle nested properties if needed
      if (sortField === 'name') {
        aValue = `${a.firstName} ${a.lastName}`;
        bValue = `${b.firstName} ${b.lastName}`;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [employees, searchTerm, filterDepartment, filterStatus, sortField, sortOrder]);

  // Pagination calculations
  const totalItems = filteredEmployees.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  
  // Get current page items
  const currentItems = filteredEmployees.slice(startIndex, endIndex);

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show pages around current page
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, currentPage + 2);
      
      // Adjust if at beginning
      if (currentPage <= 3) {
        endPage = maxVisiblePages;
      }
      
      // Adjust if at end
      if (currentPage >= totalPages - 2) {
        startPage = totalPages - maxVisiblePages + 1;
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }
      
      // Add ellipsis if needed
      if (startPage > 1) {
        pages.unshift('...');
        pages.unshift(1);
      }
      
      if (endPage < totalPages) {
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.deleteEmployee(id);
        setSuccess('Employee deleted successfully!');
        fetchEmployees();
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError('Failed to delete employee. Please try again.');
        console.error('Error deleting employee:', err);
      }
    }
  };

  const handleSearch = () => {
    // Search is handled in filteredEmployees memo
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleFilter = () => {
    // Filtering is handled in filteredEmployees memo
    setCurrentPage(1); // Reset to first page when filtering
  };

  const handleSort = (field) => {
    const order = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortOrder(order);
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    setSelectedEmployee(null);
    setSuccess('Employee saved successfully!');
    setTimeout(() => setSuccess(null), 3000);
    fetchEmployees();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      ACTIVE: { variant: 'success', label: 'Active' },
      INACTIVE: { variant: 'secondary', label: 'Inactive' },
      ON_LEAVE: { variant: 'warning', label: 'On Leave' },
      TERMINATED: { variant: 'danger', label: 'Terminated' }
    };
    
    const config = statusConfig[status] || { variant: 'secondary', label: status };
    return <Badge bg={config.variant}>{config.label}</Badge>;
  };

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      // Scroll to top of the list
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(parseInt(value));
    setCurrentPage(1); // Reset to first page
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterDepartment('');
    setFilterStatus('');
    setSortField('firstName');
    setSortOrder('asc');
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading employees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Employee Management</h1>
            <p className="text-gray-600">
              Showing {startIndex + 1}-{endIndex} of {totalItems} employees
            </p>
          </div>
          <Button
            className="btn-primary flex items-center space-x-2 mt-4 md:mt-0"
            onClick={() => {
              setSelectedEmployee(null);
              setShowForm(true);
            }}
          >
            <FontAwesomeIcon icon={faPlus} />
            <span>Add New Employee</span>
          </Button>
        </div>

        {/* Alerts */}
        {error && (
          <Alert variant="danger" onClose={() => setError(null)} dismissible className="mb-4">
            <Alert.Heading>Error!</Alert.Heading>
            <p>{error}</p>
          </Alert>
        )}
        
        {success && (
          <Alert variant="success" onClose={() => setSuccess(null)} dismissible className="mb-4">
            <Alert.Heading>Success!</Alert.Heading>
            <p>{success}</p>
          </Alert>
        )}

        {/* Filters and Search */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <label className="form-label">Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by name, email, or position..."
                  className="form-input pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <FontAwesomeIcon 
                  icon={faSearch} 
                  className="absolute left-3 top-3 text-gray-400"
                />
              </div>
            </div>

            {/* Department Filter */}
            <div>
              <label className="form-label">Department</label>
              <div className="relative">
                <select
                  className="form-input"
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <FontAwesomeIcon 
                  icon={faFilter} 
                  className="absolute right-3 top-3 text-gray-400"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <label className="form-label">Status</label>
              <div className="relative">
                <select
                  className="form-input"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Items per Page */}
            <div>
              <label className="form-label">Items per Page</label>
              <select
                className="form-input"
                value={itemsPerPage}
                onChange={(e) => handleItemsPerPageChange(e.target.value)}
              >
                {itemsPerPageOptions.map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <Button 
                variant="primary" 
                onClick={handleSearch}
                className="flex items-center space-x-2"
              >
                <FontAwesomeIcon icon={faSearch} className="mr-2" />
                Search
              </Button>
              <Button 
                variant="outline-secondary" 
                onClick={fetchEmployees}
                title="Refresh"
                className="flex items-center space-x-2"
              >
                <FontAwesomeIcon icon={faRefresh} />
                <span className="ml-2">Refresh</span>
              </Button>
              <Button 
                variant="outline-danger" 
                onClick={clearFilters}
                className="flex items-center space-x-2"
              >
                Clear Filters
              </Button>
            </div>

            {/* Pagination Info */}
            <div className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </div>
          </div>
        </div>

        {/* Employee Table */}
        <div className="card overflow-hidden mb-6">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">
                    <button 
                      className="flex items-center space-x-1 hover:text-primary-600"
                      onClick={() => handleSort('firstName')}
                    >
                      <span>Employee</span>
                      <FontAwesomeIcon 
                        icon={faSort} 
                        className={`text-xs ${sortField === 'firstName' ? 'text-primary-600' : 'text-gray-400'}`}
                      />
                    </button>
                  </th>
                  <th className="table-header">
                    <button 
                      className="flex items-center space-x-1 hover:text-primary-600"
                      onClick={() => handleSort('department')}
                    >
                      <span>Department</span>
                      <FontAwesomeIcon 
                        icon={faSort} 
                        className={`text-xs ${sortField === 'department' ? 'text-primary-600' : 'text-gray-400'}`}
                      />
                    </button>
                  </th>
                  <th className="table-header">
                    <button 
                      className="flex items-center space-x-1 hover:text-primary-600"
                      onClick={() => handleSort('position')}
                    >
                      <span>Position</span>
                      <FontAwesomeIcon 
                        icon={faSort} 
                        className={`text-xs ${sortField === 'position' ? 'text-primary-600' : 'text-gray-400'}`}
                      />
                    </button>
                  </th>
                  <th className="table-header">
                    <button 
                      className="flex items-center space-x-1 hover:text-primary-600"
                      onClick={() => handleSort('salary')}
                    >
                      <span>Salary</span>
                      <FontAwesomeIcon 
                        icon={faSort} 
                        className={`text-xs ${sortField === 'salary' ? 'text-primary-600' : 'text-gray-400'}`}
                      />
                    </button>
                  </th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentItems.map((employee) => (
                  <tr 
                    key={employee.id} 
                    className="hover:bg-gray-50 transition duration-200"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-primary-700 font-bold">
                            {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{employee.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge bg="info" className="badge-info">
                        {employee.department}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {employee.position}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="font-semibold">
                        ${employee.salary.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(employee.employmentStatus)}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setShowDetail(true);
                          }}
                          className="text-primary-600 hover:text-primary-900 p-2 rounded-lg hover:bg-primary-50 transition duration-200"
                          title="View Details"
                        >
                          <FontAwesomeIcon icon={faEye} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setShowForm(true);
                          }}
                          className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition duration-200"
                          title="Edit"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button
                          onClick={() => handleDelete(employee.id)}
                          className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition duration-200"
                          title="Delete"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {currentItems.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-300 text-6xl mb-4">👥</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No employees found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || filterDepartment || filterStatus
                  ? 'Try adjusting your search or filter criteria'
                  : 'Get started by adding your first employee'}
              </p>
              {!searchTerm && !filterDepartment && !filterStatus && (
                <Button
                  className="btn-primary"
                  onClick={() => {
                    setSelectedEmployee(null);
                    setShowForm(true);
                  }}
                >
                  <FontAwesomeIcon icon={faPlus} className="mr-2" />
                  Add First Employee
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalItems > 0 && (
          <div className="card">
            <div className="flex flex-col md:flex-row justify-between items-center p-4">
              {/* Items info */}
              <div className="mb-4 md:mb-0">
                <p className="text-sm text-gray-600">
                  Showing <span className="font-semibold">{startIndex + 1}</span> to{' '}
                  <span className="font-semibold">{endIndex}</span> of{' '}
                  <span className="font-semibold">{totalItems}</span> employees
                </p>
              </div>

              {/* Pagination */}
              <div className="flex items-center space-x-2">
                {/* First Page */}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                  className="flex items-center"
                >
                  <FontAwesomeIcon icon={faAngleDoubleLeft} />
                </Button>

                {/* Previous Page */}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                  <span className="ml-1">Previous</span>
                </Button>

                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-3 py-1 text-gray-500">
                        ...
                      </span>
                    ) : (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-1 rounded-md min-w-[40px] transition duration-200 ${
                          currentPage === page
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}
                </div>

                {/* Next Page */}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center"
                >
                  <span className="mr-1">Next</span>
                  <FontAwesomeIcon icon={faChevronRight} />
                </Button>

                {/* Last Page */}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                  className="flex items-center"
                >
                  <FontAwesomeIcon icon={faAngleDoubleRight} />
                </Button>
              </div>

              {/* Go to page */}
              <div className="mt-4 md:mt-0 flex items-center space-x-2">
                <span className="text-sm text-gray-600">Go to page:</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) => {
                    const page = parseInt(e.target.value);
                    if (page >= 1 && page <= totalPages) {
                      handlePageChange(page);
                    }
                  }}
                  className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                />
                <span className="text-sm text-gray-600">of {totalPages}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Employee Form Modal */}
      <Modal 
        show={showForm} 
        onHide={() => {
          setShowForm(false);
          setSelectedEmployee(null);
        }} 
        size="lg"
        centered
        backdrop="static"
      >
        <Modal.Header closeButton className="border-b border-gray-200">
          <Modal.Title className="text-xl font-bold text-gray-800">
            {selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <EmployeeForm
            employee={selectedEmployee}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setSelectedEmployee(null);
            }}
          />
        </Modal.Body>
      </Modal>

      {/* Employee Detail Modal */}
      <Modal 
        show={showDetail} 
        onHide={() => setShowDetail(false)} 
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-b border-gray-200">
          <Modal.Title className="text-xl font-bold text-gray-800">
            Employee Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          {selectedEmployee && <EmployeeDetail employee={selectedEmployee} />}
        </Modal.Body>
        <Modal.Footer className="border-t border-gray-200">
          <Button
            variant="secondary"
            onClick={() => setShowDetail(false)}
          >
            Close
          </Button>
          <Button
            className="btn-primary"
            onClick={() => {
              setShowDetail(false);
              setSelectedEmployee(selectedEmployee);
              setShowForm(true);
            }}
          >
            Edit Employee
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default EmployeeList;