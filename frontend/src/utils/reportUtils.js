// Utility functions for reports and data processing

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

export const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return 0;
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export const calculateTenure = (hireDate) => {
  if (!hireDate) return '0 years';
  const today = new Date();
  const hire = new Date(hireDate);
  const years = today.getFullYear() - hire.getFullYear();
  const months = today.getMonth() - hire.getMonth();
  
  if (months < 0) {
    return `${years - 1} years, ${12 + months} months`;
  }
  return `${years} years, ${months} months`;
};

export const groupByDepartment = (employees) => {
  return employees.reduce((acc, employee) => {
    const dept = employee.department || 'Unknown';
    if (!acc[dept]) {
      acc[dept] = [];
    }
    acc[dept].push(employee);
    return acc;
  }, {});
};

export const calculateDepartmentStats = (employees) => {
  const grouped = groupByDepartment(employees);
  const stats = {};
  
  Object.entries(grouped).forEach(([dept, deptEmployees]) => {
    const totalSalary = deptEmployees.reduce((sum, emp) => sum + emp.salary, 0);
    const avgSalary = totalSalary / deptEmployees.length;
    const activeCount = deptEmployees.filter(emp => emp.employmentStatus === 'ACTIVE').length;
    
    stats[dept] = {
      count: deptEmployees.length,
      avgSalary,
      totalSalary,
      activeCount,
      activePercentage: (activeCount / deptEmployees.length) * 100
    };
  });
  
  return stats;
};

export const prepareChartData = (employees, chartType) => {
  switch (chartType) {
    case 'department':
      return prepareDepartmentChartData(employees);
    case 'salary':
      return prepareSalaryChartData(employees);
    case 'hiring':
      return prepareHiringTrendData(employees);
    case 'age':
      return prepareAgeDistributionData(employees);
    default:
      return [];
  }
};

const prepareDepartmentChartData = (employees) => {
  const grouped = groupByDepartment(employees);
  return Object.entries(grouped).map(([dept, deptEmployees]) => ({
    name: dept,
    employees: deptEmployees.length,
    fill: getDepartmentColor(dept)
  }));
};

const prepareSalaryChartData = (employees) => {
  const grouped = groupByDepartment(employees);
  return Object.entries(grouped).map(([dept, deptEmployees]) => {
    const totalSalary = deptEmployees.reduce((sum, emp) => sum + emp.salary, 0);
    const avgSalary = totalSalary / deptEmployees.length;
    return {
      department: dept,
      averageSalary: Math.round(avgSalary),
      fill: getDepartmentColor(dept)
    };
  });
};

const prepareHiringTrendData = (employees) => {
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

  return Object.entries(hiresByMonth)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([month, hires]) => ({
      month: formatMonth(month),
      hires,
      date: month
    }));
};

const prepareAgeDistributionData = (employees) => {
  const ageGroups = {
    '20-29': 0,
    '30-39': 0,
    '40-49': 0,
    '50-59': 0,
    '60+': 0
  };

  employees.forEach(emp => {
    const age = calculateAge(emp.dateOfBirth);
    if (age >= 20 && age < 30) ageGroups['20-29']++;
    else if (age >= 30 && age < 40) ageGroups['30-39']++;
    else if (age >= 40 && age < 50) ageGroups['40-49']++;
    else if (age >= 50 && age < 60) ageGroups['50-59']++;
    else if (age >= 60) ageGroups['60+']++;
  });

  return Object.entries(ageGroups).map(([range, count]) => ({
    range,
    count,
    fill: getAgeGroupColor(range)
  }));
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
    'Legal': '#84cc16',
    'Unknown': '#6b7280'
  };
  return colors[department] || '#6b7280';
};

const getAgeGroupColor = (range) => {
  const colors = {
    '20-29': '#3b82f6',
    '30-39': '#10b981',
    '40-49': '#8b5cf6',
    '50-59': '#f59e0b',
    '60+': '#ef4444'
  };
  return colors[range] || '#6b7280';
};

const formatMonth = (monthYear) => {
  const [year, month] = monthYear.split('-');
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const generateReportSummary = (employees) => {
  if (!employees.length) return {};
  
  const totalSalary = employees.reduce((sum, emp) => sum + emp.salary, 0);
  const avgSalary = totalSalary / employees.length;
  const activeEmployees = employees.filter(emp => emp.employmentStatus === 'ACTIVE').length;
  const onLeave = employees.filter(emp => emp.employmentStatus === 'ON_LEAVE').length;
  
  const highestPaid = employees.reduce((max, emp) => 
    emp.salary > max.salary ? emp : max, employees[0]
  );

  const departmentStats = calculateDepartmentStats(employees);
  const mostPopulatedDept = Object.entries(departmentStats).reduce((max, [dept, stats]) => 
    stats.count > max.count ? { dept, count: stats.count } : max, 
    { dept: '', count: 0 }
  );

  return {
    totalEmployees: employees.length,
    activeEmployees,
    onLeave,
    inactiveEmployees: employees.length - activeEmployees - onLeave,
    avgSalary: parseFloat(avgSalary.toFixed(2)),
    totalSalary: parseFloat(totalSalary.toFixed(2)),
    highestPaid: {
      name: `${highestPaid.firstName} ${highestPaid.lastName}`,
      salary: highestPaid.salary,
      department: highestPaid.department,
      position: highestPaid.position
    },
    mostPopulatedDept,
    departmentStats
  };
};

export const exportToCSV = (data, filename = 'report.csv') => {
  const headers = Object.keys(data[0] || {});
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToJSON = (data, filename = 'report.json') => {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};