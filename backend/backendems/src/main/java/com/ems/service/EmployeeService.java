package com.ems.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ems.entity.Employee;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;

@Service
public class EmployeeService {

	@Autowired
	private EmployeeRepository employeeRepository;

	public List<Employee> getAllEmployees() {
		return employeeRepository.findAll();
	}

	public Employee getEmployeeById(Long id) {
		return employeeRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
	}

	public Employee createEmployee(Employee employee) {
		if (employeeRepository.existsByEmail(employee.getEmail())) {
			throw new IllegalArgumentException("Email already exists");
		}
		return employeeRepository.save(employee);
	}

	public Employee updateEmployee(Long id, Employee employeeDetails) {
		Employee employee = getEmployeeById(id);

		employee.setFirstName(employeeDetails.getFirstName());
		employee.setLastName(employeeDetails.getLastName());
		employee.setEmail(employeeDetails.getEmail());
		employee.setPhoneNumber(employeeDetails.getPhoneNumber());
		employee.setDepartment(employeeDetails.getDepartment());
		employee.setPosition(employeeDetails.getPosition());
		employee.setSalary(employeeDetails.getSalary());
		employee.setDateOfBirth(employeeDetails.getDateOfBirth());
		employee.setHireDate(employeeDetails.getHireDate());
		employee.setAddress(employeeDetails.getAddress());
		employee.setEmploymentStatus(employeeDetails.getEmploymentStatus());

		return employeeRepository.save(employee);
	}

	public void deleteEmployee(Long id) {
		Employee employee = getEmployeeById(id);
		employeeRepository.delete(employee);
	}

	public List<Employee> searchEmployees(String keyword) {
		return employeeRepository.findByLastNameContainingIgnoreCase(keyword);
	}

	public List<Employee> getEmployeesByDepartment(String department) {
		return employeeRepository.findByDepartment(department);
	}

	public Map<String, Long> getDepartmentStatistics() {
		List<Object[]> results = employeeRepository.countEmployeesByDepartment();
		return results.stream().collect(Collectors.toMap(obj -> (String) obj[0], obj -> (Long) obj[1]));
	}
}