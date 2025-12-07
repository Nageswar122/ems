package com.ems.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.ems.entity.Employee;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

	List<Employee> findByDepartment(String department);

	List<Employee> findByEmploymentStatus(String employmentStatus);

	List<Employee> findByLastNameContainingIgnoreCase(String lastName);

	List<Employee> findByEmailContainingIgnoreCase(String email);

	@Query("SELECT e.department, COUNT(e) FROM Employee e GROUP BY e.department")
	List<Object[]> countEmployeesByDepartment();

	boolean existsByEmail(String email);
}