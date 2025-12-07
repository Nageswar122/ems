import axios from 'axios';

const API_BASE_URL = 'http://localhost:9191/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    // You can add auth token here if needed
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error('API Error:', error.response.data);
      
      // Handle specific status codes
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to login
          console.error('Unauthorized access');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 500:
          console.error('Server error');
          break;
        default:
          console.error('Unexpected error');
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network error:', error.message);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// Employee API calls
export const employeeService = {
  // Get all employees
  getAllEmployees: async () => {
    try {
      const response = await api.get('/employees');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get employee by ID
  getEmployeeById: async (id) => {
    try {
      const response = await api.get(`/employees/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Create employee
  createEmployee: async (employeeData) => {
    try {
      const response = await api.post('/employees', employeeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Update employee
  updateEmployee: async (id, employeeData) => {
    try {
      const response = await api.put(`/employees/${id}`, employeeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Delete employee
  deleteEmployee: async (id) => {
    try {
      await api.delete(`/employees/${id}`);
    } catch (error) {
      throw error;
    }
  },
  
  // Search employees
  searchEmployees: async (keyword) => {
    try {
      const response = await api.get(`/employees/search?keyword=${keyword}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get employees by department
  getEmployeesByDepartment: async (department) => {
    try {
      const response = await api.get(`/employees/department/${department}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  
  // Get department statistics
  getDepartmentStats: async () => {
    try {
      const response = await api.get('/employees/stats/department');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get salary distribution report
  getSalaryDistribution: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      const distribution = {
        '< 50k': 0,
        '50k - 75k': 0,
        '75k - 100k': 0,
        '100k - 150k': 0,
        '> 150k': 0
      };

      employees.forEach(emp => {
        if (emp.salary < 50000) distribution['< 50k']++;
        else if (emp.salary < 75000) distribution['50k - 75k']++;
        else if (emp.salary < 100000) distribution['75k - 100k']++;
        else if (emp.salary < 150000) distribution['100k - 150k']++;
        else distribution['> 150k']++;
      });

      return distribution;
    } catch (error) {
      throw error;
    }
  },

  // Get hiring trends
  getHiringTrends: async (startDate, endDate) => {
    try {
      const employees = await employeeService.getAllEmployees();
      const filtered = startDate && endDate 
        ? employees.filter(emp => {
            const hireDate = new Date(emp.hireDate);
            return hireDate >= new Date(startDate) && hireDate <= new Date(endDate);
          })
        : employees;
      
      return filtered;
    } catch (error) {
      throw error;
    }
  },

  // Get employee turnover report
  getTurnoverReport: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      const currentYear = new Date().getFullYear();
      
      const report = {
        active: employees.filter(emp => emp.employmentStatus === 'ACTIVE').length,
        terminated: employees.filter(emp => emp.employmentStatus === 'TERMINATED').length,
        onLeave: employees.filter(emp => emp.employmentStatus === 'ON_LEAVE').length,
        hiredThisYear: employees.filter(emp => {
          const hireYear = new Date(emp.hireDate).getFullYear();
          return hireYear === currentYear;
        }).length
      };
      
      report.turnoverRate = report.terminated / (report.active + report.terminated) * 100;
      
      return report;
    } catch (error) {
      throw error;
    }
  },

  // Get employee age distribution
  getAgeDistribution: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      const distribution = {
        '20-29': 0,
        '30-39': 0,
        '40-49': 0,
        '50-59': 0,
        '60+': 0
      };

      employees.forEach(emp => {
        if (emp.dateOfBirth) {
          const birthDate = new Date(emp.dateOfBirth);
          const age = new Date().getFullYear() - birthDate.getFullYear();
          if (age >= 20 && age < 30) distribution['20-29']++;
          else if (age >= 30 && age < 40) distribution['30-39']++;
          else if (age >= 40 && age < 50) distribution['40-49']++;
          else if (age >= 50 && age < 60) distribution['50-59']++;
          else if (age >= 60) distribution['60+']++;
        }
      });

      return distribution;
    } catch (error) {
      throw error;
    }
  },

  // Get gender distribution (if gender field is added)
  getGenderDistribution: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      const distribution = {
        male: 0,
        female: 0,
        other: 0
      };

      // Assuming gender field exists - you need to add it to Employee entity
      employees.forEach(emp => {
        if (emp.gender) {
          distribution[emp.gender.toLowerCase()] = (distribution[emp.gender.toLowerCase()] || 0) + 1;
        }
      });

      return distribution;
    } catch (error) {
      throw error;
    }
  },

  // Get location distribution (if address field is properly structured)
  getLocationDistribution: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      const distribution = {};

      employees.forEach(emp => {
        if (emp.address) {
          // Simple extraction - in real app, you'd parse addresses better
          const cityMatch = emp.address.match(/([A-Za-z\s]+),?\s+[A-Z]{2}/);
          if (cityMatch) {
            const city = cityMatch[1].trim();
            distribution[city] = (distribution[city] || 0) + 1;
          }
        }
      });

      return distribution;
    } catch (error) {
      throw error;
    }
  }
};

// Department API calls (if you add department entity later)
export const departmentService = {
  getAllDepartments: async () => {
    try {
      // This endpoint would need to be created in backend
      const response = await api.get('/departments');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  createDepartment: async (departmentData) => {
    try {
      const response = await api.post('/departments', departmentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateDepartment: async (id, departmentData) => {
    try {
      const response = await api.put(`/departments/${id}`, departmentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  deleteDepartment: async (id) => {
    try {
      await api.delete(`/departments/${id}`);
    } catch (error) {
      throw error;
    }
  },

  getDepartmentEmployees: async (departmentId) => {
    try {
      const response = await api.get(`/departments/${departmentId}/employees`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// Dashboard API calls
export const dashboardService = {
  getDashboardStats: async () => {
    try {
      const [employees, stats] = await Promise.all([
        employeeService.getAllEmployees(),
        employeeService.getDepartmentStats()
      ]);
      return { employees, stats };
    } catch (error) {
      throw error;
    }
  },

  getQuickStats: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      
      const stats = {
        totalEmployees: employees.length,
        activeEmployees: employees.filter(emp => emp.employmentStatus === 'ACTIVE').length,
        newHiresThisMonth: employees.filter(emp => {
          const hireDate = new Date(emp.hireDate);
          const now = new Date();
          return hireDate.getMonth() === now.getMonth() && 
                 hireDate.getFullYear() === now.getFullYear();
        }).length,
        employeesOnLeave: employees.filter(emp => emp.employmentStatus === 'ON_LEAVE').length,
        avgSalary: employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length,
        departments: new Set(employees.map(emp => emp.department)).size
      };

      return stats;
    } catch (error) {
      throw error;
    }
  },

  getRecentActivities: async () => {
    try {
      const employees = await employeeService.getAllEmployees();
      
      // Sort by hire date to get recent hires
      const recentHires = [...employees]
        .sort((a, b) => new Date(b.hireDate) - new Date(a.hireDate))
        .slice(0, 5)
        .map(emp => ({
          type: 'hire',
          employee: `${emp.firstName} ${emp.lastName}`,
          date: emp.hireDate,
          department: emp.department
        }));

      // For updates, you'd need an audit log in backend
      const recentUpdates = []; // This would come from backend

      return {
        recentHires,
        recentUpdates
      };
    } catch (error) {
      throw error;
    }
  }
};

// Reports API calls
export const reportService = {
  // Generate comprehensive report
  generateComprehensiveReport: async (params = {}) => {
    try {
      const {
        startDate,
        endDate,
        department,
        employmentStatus
      } = params;

      let employees = await employeeService.getAllEmployees();

      // Apply filters
      if (startDate && endDate) {
        employees = employees.filter(emp => {
          const hireDate = new Date(emp.hireDate);
          return hireDate >= new Date(startDate) && hireDate <= new Date(endDate);
        });
      }

      if (department && department !== 'all') {
        employees = employees.filter(emp => emp.department === department);
      }

      if (employmentStatus && employmentStatus !== 'all') {
        employees = employees.filter(emp => emp.employmentStatus === employmentStatus);
      }

      // Calculate report data
      const departmentStats = {};
      const salaryStats = {
        min: Infinity,
        max: -Infinity,
        total: 0,
        avg: 0
      };

      employees.forEach(emp => {
        // Department stats
        if (!departmentStats[emp.department]) {
          departmentStats[emp.department] = {
            count: 0,
            totalSalary: 0,
            avgSalary: 0
          };
        }
        departmentStats[emp.department].count++;
        departmentStats[emp.department].totalSalary += emp.salary;

        // Salary stats
        salaryStats.min = Math.min(salaryStats.min, emp.salary);
        salaryStats.max = Math.max(salaryStats.max, emp.salary);
        salaryStats.total += emp.salary;
      });

      // Calculate averages
      Object.keys(departmentStats).forEach(dept => {
        departmentStats[dept].avgSalary = 
          departmentStats[dept].totalSalary / departmentStats[dept].count;
      });

      salaryStats.avg = employees.length > 0 ? salaryStats.total / employees.length : 0;

      return {
        summary: {
          totalEmployees: employees.length,
          dateRange: { startDate, endDate },
          filteredDepartment: department,
          filteredStatus: employmentStatus
        },
        departmentStats,
        salaryStats,
        employees: employees.slice(0, 100), // Limit to first 100 for performance
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      throw error;
    }
  },

  // Export report to various formats
  exportReport: async (format, data) => {
    try {
      let exportData;
      
      switch (format) {
        case 'csv':
          exportData = convertToCSV(data);
          break;
        case 'json':
          exportData = JSON.stringify(data, null, 2);
          break;
        case 'pdf':
          // For PDF, you'd typically send data to backend for PDF generation
          // or use a frontend library like jsPDF
          exportData = data;
          break;
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

      return exportData;
    } catch (error) {
      throw error;
    }
  }
};

// Utility function to convert data to CSV
const convertToCSV = (data) => {
  if (!data.employees || !Array.isArray(data.employees)) {
    return '';
  }

  const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Department', 'Position', 'Salary', 'Status', 'Hire Date'];
  
  const csvRows = [
    headers.join(','),
    ...data.employees.map(emp => [
      emp.id,
      `"${emp.firstName}"`,
      `"${emp.lastName}"`,
      `"${emp.email}"`,
      `"${emp.department}"`,
      `"${emp.position}"`,
      emp.salary,
      `"${emp.employmentStatus}"`,
      emp.hireDate
    ].join(','))
  ];

  return csvRows.join('\n');
};

// Utility function to download file
export const downloadFile = (content, fileName, contentType) => {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
};

// Utility function to format date for API
export const formatDateForAPI = (date) => {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

// Utility function to handle API errors
export const handleApiError = (error) => {
  if (error.response) {
    // The request was made and the server responded with a status code
    // that falls out of the range of 2xx
    return {
      message: error.response.data?.error || 'An error occurred',
      status: error.response.status,
      data: error.response.data
    };
  } else if (error.request) {
    // The request was made but no response was received
    return {
      message: 'No response from server. Please check your connection.',
      status: 0
    };
  } else {
    // Something happened in setting up the request that triggered an Error
    return {
      message: error.message || 'An unexpected error occurred',
      status: -1
    };
  }
};

export default api;