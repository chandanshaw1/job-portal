package com.jobportal.backend.dto;

public class ApplyRequest {
    private Long jobId;
    private String resumeUrl;

    public ApplyRequest() {
    }

    public ApplyRequest(Long jobId, String resumeUrl) {
        this.jobId = jobId;
        this.resumeUrl = resumeUrl;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public String getResumeUrl() {
        return resumeUrl;
    }

    public void setResumeUrl(String resumeUrl) {
        this.resumeUrl = resumeUrl;
    }
}
