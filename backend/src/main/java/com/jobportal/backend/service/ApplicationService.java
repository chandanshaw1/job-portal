package com.jobportal.backend.service;

import com.jobportal.backend.dto.ApplicationDto;
import com.jobportal.backend.entity.Application;
import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.ApplicationRepository;
import com.jobportal.backend.repository.EmployerRepository;
import com.jobportal.backend.repository.JobRepository;
import com.jobportal.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployerRepository employerRepository;

    public ApplicationDto applyJob(Long jobId, Long userId, String resumeUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (user.getRole() != User.Role.JOB_SEEKER) {
            throw new IllegalArgumentException("Only users registered as Job Seekers can apply for jobs.");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + jobId));

        if (applicationRepository.existsByUserIdAndJobId(userId, jobId)) {
            throw new IllegalArgumentException("You have already applied for this job!");
        }

        Application application = new Application();
        application.setUser(user);
        application.setJob(job);
        application.setResumeUrl(resumeUrl);
        application.setStatus(Application.Status.PENDING);
        application.setAppliedDate(LocalDateTime.now());

        Application savedApp = applicationRepository.save(application);
        return mapToDto(savedApp);
    }

    public List<ApplicationDto> getApplicationsByUserId(Long userId) {
        return applicationRepository.findByUserId(userId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ApplicationDto> getApplicationsForEmployer(Long userId) {
        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found for user: " + userId));

        return applicationRepository.findByJobEmployerId(employer.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ApplicationDto updateApplicationStatus(Long applicationId, String statusStr, Long userId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with id: " + applicationId));

        // Check that the employer updating the application owns the job posting
        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found for user: " + userId));

        if (!application.getJob().getEmployer().getId().equals(employer.getId())) {
            throw new AccessDeniedException("You do not have permission to update applications for this job.");
        }

        Application.Status status;
        try {
            status = Application.Status.valueOf(statusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid application status. Allowed values: PENDING, ACCEPTED, REJECTED");
        }

        application.setStatus(status);
        Application updatedApp = applicationRepository.save(application);
        return mapToDto(updatedApp);
    }

    private ApplicationDto mapToDto(Application app) {
        ApplicationDto dto = new ApplicationDto();
        dto.setId(app.getId());
        dto.setUserId(app.getUser().getId());
        dto.setUserName(app.getUser().getName());
        dto.setUserEmail(app.getUser().getEmail());
        dto.setUserPhone(app.getUser().getPhone());
        dto.setJobId(app.getJob().getId());
        dto.setJobTitle(app.getJob().getTitle());
        dto.setCompanyName(app.getJob().getEmployer().getCompanyName());
        dto.setLocation(app.getJob().getLocation());
        dto.setResumeUrl(app.getResumeUrl());
        dto.setStatus(app.getStatus().name());
        dto.setAppliedDate(app.getAppliedDate());
        return dto;
    }
}
