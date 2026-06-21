package com.jobportal.backend.service;

import com.jobportal.backend.dto.JobDto;
import com.jobportal.backend.entity.Category;
import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.CategoryRepository;
import com.jobportal.backend.repository.EmployerRepository;
import com.jobportal.backend.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private EmployerRepository employerRepository;

    public List<JobDto> getAllJobs() {
        return jobRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public JobDto getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        return mapToDto(job);
    }

    public List<JobDto> getJobsByEmployerId(Long employerId) {
        return jobRepository.findByEmployerId(employerId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<JobDto> getJobsByUserId(Long userId) {
        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found for user: " + userId));
        return getJobsByEmployerId(employer.getId());
    }

    public JobDto createJob(JobDto jobDto, Long userId) {
        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found. Please complete company profile."));
        
        if (!employer.isApproved()) {
            throw new AccessDeniedException("Your employer account is pending approval by the Administrator. You cannot post jobs yet.");
        }

        Category category = categoryRepository.findById(jobDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + jobDto.getCategoryId()));

        Job job = new Job();
        job.setTitle(jobDto.getTitle());
        job.setDescription(jobDto.getDescription());
        job.setSalary(jobDto.getSalary());
        job.setLocation(jobDto.getLocation());
        job.setExperience(jobDto.getExperience());
        job.setCategory(category);
        job.setEmployer(employer);
        job.setCreatedDate(LocalDateTime.now());

        Job savedJob = jobRepository.save(job);
        return mapToDto(savedJob);
    }

    public JobDto updateJob(Long id, JobDto jobDto, Long userId) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));

        // Check ownership
        if (!job.getEmployer().getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to update this job listing.");
        }

        Category category = categoryRepository.findById(jobDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + jobDto.getCategoryId()));

        job.setTitle(jobDto.getTitle());
        job.setDescription(jobDto.getDescription());
        job.setSalary(jobDto.getSalary());
        job.setLocation(jobDto.getLocation());
        job.setExperience(jobDto.getExperience());
        job.setCategory(category);

        Job updatedJob = jobRepository.save(job);
        return mapToDto(updatedJob);
    }

    public void deleteJob(Long id, Long userId) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));

        // Check ownership (unless ADMIN)
        if (!job.getEmployer().getUser().getId().equals(userId)) {
            // We can check if authenticated user role is ADMIN.
            // But let's verify ownership first. Admins will handle deletion via different flow or we can pass role down.
            throw new AccessDeniedException("You do not have permission to delete this job listing.");
        }

        jobRepository.delete(job);
    }

    public void adminDeleteJob(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found with id: " + id));
        jobRepository.delete(job);
    }

    public List<JobDto> searchJobs(String title, String location, Long categoryId, String experience) {
        String searchTitle = title != null && !title.trim().isEmpty() ? "%" + title.toLowerCase() + "%" : null;
        String searchLocation = location != null && !location.trim().isEmpty() ? "%" + location.toLowerCase() + "%" : null;
        String searchExperience = experience != null && !experience.trim().isEmpty() ? "%" + experience.toLowerCase() + "%" : null;

        // By default, only show jobs from approved employers
        List<Job> jobs = jobRepository.searchJobs(searchTitle, searchLocation, categoryId, searchExperience, true);
        return jobs.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private JobDto mapToDto(Job job) {
        JobDto dto = new JobDto();
        dto.setId(job.getId());
        dto.setTitle(job.getTitle());
        dto.setDescription(job.getDescription());
        dto.setSalary(job.getSalary());
        dto.setLocation(job.getLocation());
        dto.setExperience(job.getExperience());
        dto.setCategoryId(job.getCategory().getId());
        dto.setCategoryName(job.getCategory().getCategoryName());
        dto.setEmployerId(job.getEmployer().getId());
        dto.setCompanyName(job.getEmployer().getCompanyName());
        dto.setCompanyDescription(job.getEmployer().getCompanyDescription());
        dto.setWebsite(job.getEmployer().getWebsite());
        dto.setCreatedDate(job.getCreatedDate());
        return dto;
    }
}
