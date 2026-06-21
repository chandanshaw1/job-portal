package com.jobportal.backend.dto;

public class DashboardStatsDto {
    private long totalSeekers;
    private long totalEmployers;
    private long totalJobs;
    private long totalApplications;
    private long pendingEmployersCount;

    public DashboardStatsDto() {
    }

    public DashboardStatsDto(long totalSeekers, long totalEmployers, long totalJobs, long totalApplications, long pendingEmployersCount) {
        this.totalSeekers = totalSeekers;
        this.totalEmployers = totalEmployers;
        this.totalJobs = totalJobs;
        this.totalApplications = totalApplications;
        this.pendingEmployersCount = pendingEmployersCount;
    }

    public long getTotalSeekers() {
        return totalSeekers;
    }

    public void setTotalSeekers(long totalSeekers) {
        this.totalSeekers = totalSeekers;
    }

    public long getTotalEmployers() {
        return totalEmployers;
    }

    public void setTotalEmployers(long totalEmployers) {
        this.totalEmployers = totalEmployers;
    }

    public long getTotalJobs() {
        return totalJobs;
    }

    public void setTotalJobs(long totalJobs) {
        this.totalJobs = totalJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getPendingEmployersCount() {
        return pendingEmployersCount;
    }

    public void setPendingEmployersCount(long pendingEmployersCount) {
        this.pendingEmployersCount = pendingEmployersCount;
    }
}
