import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEnvelope, faPhone, faMapMarkerAlt, 
  faBriefcase, faMoneyBill, faCalendarAlt,
  faIdBadge, faBuilding, faVenusMars, 
  faUserTie, faCalendarDay
} from '@fortawesome/free-solid-svg-icons';
import { Badge } from 'react-bootstrap';

const EmployeeDetail = ({ employee }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const calculateTenure = (hireDate) => {
    if (!hireDate) return 'N/A';
    const today = new Date();
    const hire = new Date(hireDate);
    const years = today.getFullYear() - hire.getFullYear();
    const months = today.getMonth() - hire.getMonth();
    
    if (months < 0) {
      return `${years - 1} years, ${12 + months} months`;
    }
    return `${years} years, ${months} months`;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      ACTIVE: { variant: 'success', label: 'Active' },
      INACTIVE: { variant: 'secondary', label: 'Inactive' },
      ON_LEAVE: { variant: 'warning', label: 'On Leave' },
      TERMINATED: { variant: 'danger', label: 'Terminated' }
    };
    
    const config = statusConfig[status] || { variant: 'secondary', label: status };
    return <Badge bg={config.variant} className="px-3 py-1.5 text-sm">{config.label}</Badge>;
  };

  const detailItems = [
    {
      icon: faIdBadge,
      label: 'Employee ID',
      value: employee.id,
      color: 'text-blue-500'
    },
    {
      icon: faEnvelope,
      label: 'Email',
      value: employee.email,
      color: 'text-purple-500'
    },
    {
      icon: faPhone,
      label: 'Phone',
      value: employee.phoneNumber,
      color: 'text-green-500'
    },
    {
      icon: faCalendarAlt,
      label: 'Date of Birth',
      value: `${formatDate(employee.dateOfBirth)} (Age: ${calculateAge(employee.dateOfBirth)})`,
      color: 'text-yellow-500'
    },
    {
      icon: faBuilding,
      label: 'Department',
      value: employee.department,
      color: 'text-indigo-500'
    },
    {
      icon: faBriefcase,
      label: 'Position',
      value: employee.position,
      color: 'text-pink-500'
    },
    {
      icon: faMoneyBill,
      label: 'Salary',
      value: `$${employee.salary?.toLocaleString()}`,
      color: 'text-green-600'
    },
    {
      icon: faCalendarDay,
      label: 'Hire Date',
      value: `${formatDate(employee.hireDate)} (Tenure: ${calculateTenure(employee.hireDate)})`,
      color: 'text-orange-500'
    }
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start space-x-6 mb-8">
        <div className="h-24 w-24 bg-gradient-to-br from-primary-100 to-primary-300 rounded-2xl flex items-center justify-center shadow-lg">
          <span className="text-primary-700 text-3xl font-bold">
            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-gray-800">
              {employee.firstName} {employee.lastName}
            </h2>
            {getStatusBadge(employee.employmentStatus)}
          </div>
          <p className="text-gray-600 mb-4">{employee.position} • {employee.department}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <FontAwesomeIcon icon={faUserTie} className="text-xs" />
              <span>Employee #{employee.id}</span>
            </div>
            <div className="flex items-center space-x-1">
              <FontAwesomeIcon icon={faCalendarDay} className="text-xs" />
              <span>Joined {formatDate(employee.hireDate)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {detailItems.map((item, index) => (
          <div key={index} className="card-hover p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className={`p-2 rounded-lg ${item.color.replace('text', 'bg')} bg-opacity-10`}>
                <FontAwesomeIcon icon={item.icon} className={`text-lg ${item.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{item.label}</p>
                <p className="text-base font-semibold text-gray-800">{item.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Address Section */}
      {employee.address && (
        <div className="card mb-6">
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <FontAwesomeIcon icon={faMapMarkerAlt} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Address</h3>
              <p className="text-gray-700 whitespace-pre-line">{employee.address}</p>
            </div>
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="border-t border-gray-200 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <p className="font-medium text-gray-700">Created Date</p>
            <p>{formatDate(employee.createdAt)}</p>
          </div>
          <div>
            <p className="font-medium text-gray-700">Last Updated</p>
            <p>{formatDate(employee.updatedAt)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;