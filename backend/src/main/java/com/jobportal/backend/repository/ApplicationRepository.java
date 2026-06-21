package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Application;
import com.jobportal.backend.entity.Job;
import com.jobportal.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByUser(User user);
    List<Application> findByUserId(Long userId);
    List<Application> findByJob(Job job);
    List<Application> findByJobId(Long jobId);
    List<Application> findByJobEmployerId(Long employerId);
    boolean existsByUserIdAndJobId(Long userId, Long jobId);
}
