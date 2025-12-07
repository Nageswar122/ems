import React, { useState, useEffect } from 'react';
import { employeeService } from '../services/api';
import { Alert, Button, Form } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faTimes, faUser } from '@fortawesome/free-solid-svg-icons';

const EmployeeForm = ({ employee, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    department: '',
    position: '',
    salary: '',
    dateOfBirth: '',
    hireDate: '',
    address: '',
    employmentStatus: 'ACTIVE',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormData({
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        email: employee.email || '',
        phoneNumber: employee.phoneNumber || '',
        department: employee.department || '',
        position: employee.position || '',
        salary: employee.salary || '',
        dateOfBirth: employee.dateOfBirth || '',
        hireDate: employee.hireDate || '',
        address: employee.address || '',
        employmentStatus: employee.employmentStatus || 'ACTIVE',
      });
    }
  }, [employee]);

  const departments = [
    'IT', 'HR', 'Finance', 'Marketing', 'Sales', 
    'Operations', 'Engineering', 'Product', 'Customer Support', 'Legal'
  ];

  const employmentStatuses = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' },
    { value: 'ON_LEAVE', label: 'On Leave' },
    { value: 'TERMINATED', label: 'Terminated' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    else if (formData.firstName.length < 2) newErrors.firstName = 'First name must be at least 2 characters';
    else if (formData.firstName.length > 50) newErrors.firstName = 'First name must be less than 50 characters';
    
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    else if (formData.lastName.length < 2) newErrors.lastName = 'Last name must be at least 2 characters';
    else if (formData.lastName.length > 50) newErrors.lastName = 'Last name must be less than 50 characters';
    
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phoneNumber)) newErrors.phoneNumber = 'Phone number must be 10 digits';
    
    if (!formData.department) newErrors.department = 'Department is required';
    
    if (!formData.position.trim()) newErrors.position = 'Position is required';
    else if (formData.position.length > 100) newErrors.position = 'Position must be less than 100 characters';
    
    if (!formData.salary) newErrors.salary = 'Salary is required';
    else if (isNaN(formData.salary) || parseFloat(formData.salary) <= 0) newErrors.salary = 'Salary must be a positive number';
    
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    else if (new Date(formData.dateOfBirth) > new Date()) newErrors.dateOfBirth = 'Date of birth cannot be in the future';
    
    if (!formData.hireDate) newErrors.hireDate = 'Hire date is required';
    else if (new Date(formData.hireDate) > new Date()) newErrors.hireDate = 'Hire date cannot be in the future';
    else if (formData.dateOfBirth && new Date(formData.hireDate) < new Date(formData.dateOfBirth)) {
      newErrors.hireDate = 'Hire date cannot be before date of birth';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const employeeData = {
        ...formData,
        salary: parseFloat(formData.salary)
      };

      if (employee) {
        await employeeService.updateEmployee(employee.id, employeeData);
      } else {
        await employeeService.createEmployee(employeeData);
      }
      onSubmit();
    } catch (err) {
      if (err.response?.data) {
        // Handle validation errors from backend
        const backendErrors = err.response.data;
        setErrors(prev => ({ ...prev, ...backendErrors }));
        
        // Show general error if no specific field errors
        if (!backendErrors.firstName && !backendErrors.email && !backendErrors.phoneNumber) {
          setErrors(prev => ({ 
            ...prev, 
            general: err.response.data.error || 'An error occurred. Please try again.' 
          }));
        }
      } else {
        setErrors({ general: 'An error occurred. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate max date for date inputs (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="p-6">
      <div className="flex items-center mb-6">
        <div className="p-3 bg-primary-100 rounded-lg mr-3">
          <FontAwesomeIcon icon={faUser} className="text-primary-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {employee ? 'Edit Employee Information' : 'Add New Employee'}
          </h2>
          <p className="text-gray-600 text-sm">
            {employee ? 'Update employee details below' : 'Fill in the employee details below'}
          </p>
        </div>
      </div>

      {errors.general && (
        <Alert variant="danger" className="mb-6">
          {errors.general}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* First Name */}
          <Form.Group>
            <Form.Label className="form-label">First Name *</Form.Label>
            <Form.Control
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`form-input ${errors.firstName ? 'border-red-500' : ''}`}
              placeholder="Enter first name"
              disabled={isSubmitting}
            />
            {errors.firstName && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.firstName}</Form.Text>
            )}
          </Form.Group>

          {/* Last Name */}
          <Form.Group>
            <Form.Label className="form-label">Last Name *</Form.Label>
            <Form.Control
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className={`form-input ${errors.lastName ? 'border-red-500' : ''}`}
              placeholder="Enter last name"
              disabled={isSubmitting}
            />
            {errors.lastName && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.lastName}</Form.Text>
            )}
          </Form.Group>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email */}
          <Form.Group>
            <Form.Label className="form-label">Email *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`form-input ${errors.email ? 'border-red-500' : ''}`}
              placeholder="Enter email address"
              disabled={isSubmitting || employee}
            />
            {errors.email && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.email}</Form.Text>
            )}
          </Form.Group>

          {/* Phone Number */}
          <Form.Group>
            <Form.Label className="form-label">Phone Number *</Form.Label>
            <Form.Control
              type="text"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className={`form-input ${errors.phoneNumber ? 'border-red-500' : ''}`}
              placeholder="Enter 10-digit phone number"
              disabled={isSubmitting}
            />
            {errors.phoneNumber && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.phoneNumber}</Form.Text>
            )}
          </Form.Group>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Department */}
          <Form.Group>
            <Form.Label className="form-label">Department *</Form.Label>
            <Form.Select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={`form-input ${errors.department ? 'border-red-500' : ''}`}
              disabled={isSubmitting}
            >
              <option value="">Select Department</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </Form.Select>
            {errors.department && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.department}</Form.Text>
            )}
          </Form.Group>

          {/* Position */}
          <Form.Group>
            <Form.Label className="form-label">Position *</Form.Label>
            <Form.Control
              type="text"
              name="position"
              value={formData.position}
              onChange={handleChange}
              className={`form-input ${errors.position ? 'border-red-500' : ''}`}
              placeholder="Enter position/title"
              disabled={isSubmitting}
            />
            {errors.position && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.position}</Form.Text>
            )}
          </Form.Group>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Salary */}
          <Form.Group>
            <Form.Label className="form-label">Salary *</Form.Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500">$</span>
              </div>
              <Form.Control
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                className={`form-input pl-10 ${errors.salary ? 'border-red-500' : ''}`}
                placeholder="0.00"
                min="0"
                step="0.01"
                disabled={isSubmitting}
              />
            </div>
            {errors.salary && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.salary}</Form.Text>
            )}
          </Form.Group>

          {/* Employment Status */}
          <Form.Group>
            <Form.Label className="form-label">Employment Status</Form.Label>
            <Form.Select
              name="employmentStatus"
              value={formData.employmentStatus}
              onChange={handleChange}
              className="form-input"
              disabled={isSubmitting}
            >
              {employmentStatuses.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Date of Birth */}
          <Form.Group>
            <Form.Label className="form-label">Date of Birth *</Form.Label>
            <Form.Control
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
              className={`form-input ${errors.dateOfBirth ? 'border-red-500' : ''}`}
              max={today}
              disabled={isSubmitting}
            />
            {errors.dateOfBirth && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.dateOfBirth}</Form.Text>
            )}
          </Form.Group>

          {/* Hire Date */}
          <Form.Group>
            <Form.Label className="form-label">Hire Date *</Form.Label>
            <Form.Control
              type="date"
              name="hireDate"
              value={formData.hireDate}
              onChange={handleChange}
              className={`form-input ${errors.hireDate ? 'border-red-500' : ''}`}
              max={today}
              disabled={isSubmitting}
            />
            {errors.hireDate && (
              <Form.Text className="text-red-500 text-sm mt-1">{errors.hireDate}</Form.Text>
            )}
          </Form.Group>
        </div>

        {/* Address */}
        <Form.Group>
          <Form.Label className="form-label">Address</Form.Label>
          <Form.Control
            as="textarea"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="form-input"
            rows={3}
            placeholder="Enter full address"
            disabled={isSubmitting}
          />
        </Form.Group>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex items-center space-x-2"
          >
            <FontAwesomeIcon icon={faTimes} />
            <span>Cancel</span>
          </Button>
          <Button
            type="submit"
            className="btn-primary flex items-center space-x-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSave} />
                <span>{employee ? 'Update Employee' : 'Save Employee'}</span>
              </>
            )}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default EmployeeForm;