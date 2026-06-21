package com.jobportal.backend.dto;

public class EmployerDto {
    private Long id;
    private Long userId;
    private String name;
    private String phone;
    private String companyName;
    private String companyEmail;
    private String companyDescription;
    private String website;
    private boolean approved;

    public EmployerDto() {
    }

    public EmployerDto(Long id, Long userId, String name, String phone, String companyName, String companyEmail, String companyDescription, String website, boolean approved) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.phone = phone;
        this.companyName = companyName;
        this.companyEmail = companyEmail;
        this.companyDescription = companyDescription;
        this.website = website;
        this.approved = approved;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getCompanyEmail() {
        return companyEmail;
    }

    public void setCompanyEmail(String companyEmail) {
        this.companyEmail = companyEmail;
    }

    public String getCompanyDescription() {
        return companyDescription;
    }

    public void setCompanyDescription(String companyDescription) {
        this.companyDescription = companyDescription;
    }

    public String getWebsite() {
        return website;
    }

    public void setWebsite(String website) {
        this.website = website;
    }

    public boolean isApproved() {
        return approved;
    }

    public void setApproved(boolean approved) {
        this.approved = approved;
    }
}
