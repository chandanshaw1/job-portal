package com.jobportal.backend.service;

import com.jobportal.backend.dto.AuthRequest;
import com.jobportal.backend.dto.AuthResponse;
import com.jobportal.backend.dto.RegisterRequest;
import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.EmployerRepository;
import com.jobportal.backend.repository.UserRepository;
import com.jobportal.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployerRepository employerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already taken!");
        }

        User.Role roleEnum;
        try {
            roleEnum = User.Role.valueOf(request.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid role! Role must be JOB_SEEKER or EMPLOYER");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone());
        user.setRole(roleEnum);

        User savedUser = userRepository.save(user);

        // If registering as Employer, build Employer entity
        if (roleEnum == User.Role.EMPLOYER) {
            Employer employer = new Employer();
            employer.setCompanyName(request.getCompanyName() != null ? request.getCompanyName() : request.getName() + " Inc");
            employer.setCompanyEmail(request.getCompanyEmail() != null ? request.getCompanyEmail() : request.getEmail());
            employer.setCompanyDescription(request.getCompanyDescription());
            employer.setWebsite(request.getWebsite());
            employer.setApproved(false); // Admin must approve employer
            employer.setUser(savedUser);
            employerRepository.save(employer);
        }

        return savedUser;
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name(), user.getId());

        Boolean approved = null;
        if (user.getRole() == User.Role.EMPLOYER) {
            Employer employer = employerRepository.findByUserId(user.getId()).orElse(null);
            if (employer != null) {
                approved = employer.isApproved();
            }
        }

        return new AuthResponse(
                token,
                user.getEmail(),
                user.getRole().name(),
                user.getId(),
                user.getName(),
                approved
        );
    }
}
