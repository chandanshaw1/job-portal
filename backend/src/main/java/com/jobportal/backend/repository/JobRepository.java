package com.jobportal.backend.repository;

import com.jobportal.backend.entity.Employer;
import com.jobportal.backend.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByEmployer(Employer employer);
    List<Job> findByEmployerId(Long employerId);

    @Query("SELECT j FROM Job j WHERE " +
           "(:title IS NULL OR LOWER(j.title) LIKE :title OR LOWER(j.description) LIKE :title) AND " +
           "(:location IS NULL OR LOWER(j.location) LIKE :location) AND " +
           "(:categoryId IS NULL OR j.category.id = :categoryId) AND " +
           "(:experience IS NULL OR LOWER(j.experience) LIKE :experience) AND " +
           "(:approvedOnly = false OR j.employer.approved = true)")
    List<Job> searchJobs(@Param("title") String title,
                         @Param("location") String location,
                         @Param("categoryId") Long categoryId,
                         @Param("experience") String experience,
                         @Param("approvedOnly") boolean approvedOnly);
}
