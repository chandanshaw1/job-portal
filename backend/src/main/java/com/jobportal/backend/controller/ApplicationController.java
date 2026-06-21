package com.jobportal.backend.controller;

import com.jobportal.backend.dto.ApplicationDto;
import com.jobportal.backend.dto.ApplyRequest;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.ApplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @Autowired
    private UserRepository userRepository;

    private Long getUserIdFromAuth(Authentication auth) {
        if (auth == null) {
            throw new org.springframework.security.authentication.BadCredentialsException("Unauthorized access");
        }
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + auth.getName()));
        return user.getId();
    }

    @PostMapping("/apply")
    @PreAuthorize("hasRole('JOB_SEEKER')")
    public ResponseEntity<ApplicationDto> applyJob(@RequestBody ApplyRequest applyRequest, Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return new ResponseEntity<>(
                applicationService.applyJob(applyRequest.getJobId(), userId, applyRequest.getResumeUrl()),
                HttpStatus.CREATED
        );
    }

    // Getting applications of logged in user (Seeker)
    @GetMapping("/user")
    @PreAuthorize("hasRole('JOB_SEEKER')")
    public ResponseEntity<List<ApplicationDto>> getMyApplications(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(applicationService.getApplicationsByUserId(userId));
    }

    // Getting applications by userId path parameter (as specified in prompt)
    @GetMapping("/user/{id}")
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'ADMIN')")
    public ResponseEntity<List<ApplicationDto>> getApplicationsByUserId(@PathVariable Long id) {
        return ResponseEntity.ok(applicationService.getApplicationsByUserId(id));
    }

    // Getting applications for logged in employer's jobs
    @GetMapping("/employer")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<List<ApplicationDto>> getEmployerApplications(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(applicationService.getApplicationsForEmployer(userId));
    }

    // Updating status by employer
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<ApplicationDto> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(applicationService.updateApplicationStatus(id, status, userId));
    }
}
