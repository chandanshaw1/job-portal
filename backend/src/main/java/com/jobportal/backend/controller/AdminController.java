package com.jobportal.backend.controller;

import com.jobportal.backend.dto.DashboardStatsDto;
import com.jobportal.backend.dto.EmployerDto;
import com.jobportal.backend.dto.UserDto;
import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.EmployerRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployerRepository employerRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobService jobService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        long totalSeekers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.JOB_SEEKER)
                .count();

        long totalEmployers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.EMPLOYER)
                .count();

        long totalJobs = jobRepository.count();
        long totalApplications = applicationRepository.count();
        long pendingEmployersCount = employerRepository.findByApproved(false).size();

        return ResponseEntity.ok(new DashboardStatsDto(
                totalSeekers,
                totalEmployers,
                totalJobs,
                totalApplications,
                pendingEmployersCount
        ));
    }

    @GetMapping("/employers/pending")
    public ResponseEntity<List<EmployerDto>> getPendingEmployers() {
        List<EmployerDto> pending = employerRepository.findByApproved(false).stream()
                .map(e -> new EmployerDto(
                        e.getId(),
                        e.getUser().getId(),
                        e.getUser().getName(),
                        e.getUser().getPhone(),
                        e.getCompanyName(),
                        e.getCompanyEmail(),
                        e.getCompanyDescription(),
                        e.getWebsite(),
                        e.isApproved()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(pending);
    }

    @PutMapping("/employers/{id}/approve")
    public ResponseEntity<?> approveEmployer(@PathVariable Long id) {
        Employer employer = employerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employer not found with id: " + id));
        employer.setApproved(true);
        employerRepository.save(employer);
        return ResponseEntity.ok().body("{\"message\":\"Employer approved successfully\"}");
    }

    @PutMapping("/employers/{id}/reject")
    public ResponseEntity<?> rejectEmployer(@PathVariable Long id) {
        Employer employer = employerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employer not found with id: " + id));
        
        // Deleting employer profile and linked user account
        User user = employer.getUser();
        employerRepository.delete(employer);
        userRepository.delete(user);
        return ResponseEntity.ok().body("{\"message\":\"Employer rejected and account removed\"}");
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .map(u -> new UserDto(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getRole().name()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        // If user is employer, delete employer record first
        if (user.getRole() == User.Role.EMPLOYER) {
            employerRepository.findByUserId(id).ifPresent(e -> employerRepository.delete(e));
        }

        userRepository.delete(user);
        return ResponseEntity.ok().body("{\"message\":\"User deleted successfully\"}");
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        jobService.adminDeleteJob(id);
        return ResponseEntity.ok().body("{\"message\":\"Job listing deleted successfully by admin\"}");
    }
}
