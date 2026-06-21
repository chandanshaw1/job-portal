package com.jobportal.backend.config;

import com.jobportal.backend.entity.Category;
import com.jobportal.backend.entity.User;
import com.jobportal.backend.repository.CategoryRepository;
import com.jobportal.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed default Admin user if none exists
        if (userRepository.count() == 0) {
            User admin = new User();
            admin.setName("System Administrator");
            admin.setEmail("admin@jobportal.com");
            admin.setPassword(passwordEncoder.encode("adminpassword"));
            admin.setPhone("+1-555-0199");
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
            System.out.println("Default Administrator user seeded: admin@jobportal.com / adminpassword");
        }

        // Seed categories if none exist
        if (categoryRepository.count() == 0) {
            List<String> categoryNames = Arrays.asList(
                    "Technology",
                    "Healthcare",
                    "Finance",
                    "Education",
                    "Marketing",
                    "Design & Creative",
                    "Sales & Business Development",
                    "Customer Support"
            );

            for (String name : categoryNames) {
                Category cat = new Category();
                cat.setCategoryName(name);
                categoryRepository.save(cat);
            }
            System.out.println("Default Job Categories seeded successfully!");
        }
    }
}
