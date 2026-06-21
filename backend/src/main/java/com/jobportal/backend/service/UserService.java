package com.jobportal.backend.service;

import com.jobportal.backend.dto.EmployerDto;
import com.jobportal.backend.dto.UserDto;
import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.exception.ResourceNotFoundException;
import com.jobportal.backend.repository.EmployerRepository;
import com.jobportal.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployerRepository employerRepository;

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public UserDto getUserProfile(Long userId) {
        User user = getById(userId);
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole().name());
        return dto;
    }

    @Transactional
    public UserDto updateSeekerProfile(Long userId, UserDto dto) {
        User user = getById(userId);
        user.setName(dto.getName());
        user.setPhone(dto.getPhone());
        User updated = userRepository.save(user);

        UserDto response = new UserDto();
        response.setId(updated.getId());
        response.setName(updated.getName());
        response.setEmail(updated.getEmail());
        response.setPhone(updated.getPhone());
        response.setRole(updated.getRole().name());
        return response;
    }

    public EmployerDto getEmployerProfile(Long userId) {
        User user = getById(userId);
        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found for user: " + userId));

        EmployerDto dto = new EmployerDto();
        dto.setId(employer.getId());
        dto.setUserId(user.getId());
        dto.setName(user.getName());
        dto.setPhone(user.getPhone());
        dto.setCompanyName(employer.getCompanyName());
        dto.setCompanyEmail(employer.getCompanyEmail());
        dto.setCompanyDescription(employer.getCompanyDescription());
        dto.setWebsite(employer.getWebsite());
        dto.setApproved(employer.isApproved());
        return dto;
    }

    @Transactional
    public EmployerDto updateEmployerProfile(Long userId, EmployerDto dto) {
        User user = getById(userId);
        user.setName(dto.getName());
        user.setPhone(dto.getPhone());
        userRepository.save(user);

        Employer employer = employerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employer profile not found for user: " + userId));

        employer.setCompanyName(dto.getCompanyName());
        employer.setCompanyEmail(dto.getCompanyEmail());
        employer.setCompanyDescription(dto.getCompanyDescription());
        employer.setWebsite(dto.getWebsite());
        Employer updatedEmp = employerRepository.save(employer);

        EmployerDto response = new EmployerDto();
        response.setId(updatedEmp.getId());
        response.setUserId(user.getId());
        response.setName(user.getName());
        response.setPhone(user.getPhone());
        response.setCompanyName(updatedEmp.getCompanyName());
        response.setCompanyEmail(updatedEmp.getCompanyEmail());
        response.setCompanyDescription(updatedEmp.getCompanyDescription());
        response.setWebsite(updatedEmp.getWebsite());
        response.setApproved(updatedEmp.isApproved());
        return response;
    }
}
