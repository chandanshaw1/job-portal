package com.jobportal.backend.controller;

import com.jobportal.backend.dto.EmployerDto;
import com.jobportal.backend.dto.UserDto;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private Long getUserIdFromAuth(Authentication auth) {
        if (auth == null) {
            throw new org.springframework.security.authentication.BadCredentialsException("Unauthorized access");
        }
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + auth.getName()));
        return user.getId();
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getProfile(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(userService.getUserProfile(userId));
    }

    @PutMapping("/profile/seeker")
    @PreAuthorize("hasRole('JOB_SEEKER')")
    public ResponseEntity<UserDto> updateSeekerProfile(@RequestBody UserDto userDto, Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(userService.updateSeekerProfile(userId, userDto));
    }

    @GetMapping("/profile/employer")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<EmployerDto> getEmployerProfile(Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(userService.getEmployerProfile(userId));
    }

    @PutMapping("/profile/employer")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<EmployerDto> updateEmployerProfile(@RequestBody EmployerDto employerDto, Authentication authentication) {
        Long userId = getUserIdFromAuth(authentication);
        return ResponseEntity.ok(userService.updateEmployerProfile(userId, employerDto));
    }

    @PostMapping("/upload-resume")
    @PreAuthorize("hasRole('JOB_SEEKER')")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file, Authentication authentication) {
        if (file.isEmpty()) {
            return new ResponseEntity<>("Please select a file to upload", HttpStatus.BAD_REQUEST);
        }

        try {
            // Ensure directory exists
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate a unique file name
            String originalFileName = file.getOriginalFilename();
            String extension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                extension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }
            String fileName = UUID.randomUUID().toString() + extension;

            // Save file
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            // Construct relative public URL
            String fileUrl = "/uploads/resumes/" + fileName;

            Map<String, String> response = new HashMap<>();
            response.put("resumeUrl", fileUrl);
            response.put("fileName", originalFileName);

            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return new ResponseEntity<>("Failed to store file: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
