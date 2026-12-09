package com.civicsense.incident.dto;

import com.civicsense.incident.model.IncidentCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class IncidentRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Category is required")
    private IncidentCategory category;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private String address;
    private String landmark;
    private String wardCode;
    private String imageUrl;
    private String reporterEmail;
    private Double deviceLatitude;
    private Double deviceLongitude;
    private Boolean isDifferentLocation;

    public IncidentRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public IncidentCategory getCategory() { return category; }
    public void setCategory(IncidentCategory category) { this.category = category; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getLandmark() { return landmark; }
    public void setLandmark(String landmark) { this.landmark = landmark; }

    public String getWardCode() { return wardCode; }
    public void setWardCode(String wardCode) { this.wardCode = wardCode; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getReporterEmail() { return reporterEmail; }
    public void setReporterEmail(String reporterEmail) { this.reporterEmail = reporterEmail; }

    public Double getDeviceLatitude() { return deviceLatitude; }
    public void setDeviceLatitude(Double deviceLatitude) { this.deviceLatitude = deviceLatitude; }

    public Double getDeviceLongitude() { return deviceLongitude; }
    public void setDeviceLongitude(Double deviceLongitude) { this.deviceLongitude = deviceLongitude; }

    public Boolean getIsDifferentLocation() { return isDifferentLocation; }
    public void setIsDifferentLocation(Boolean isDifferentLocation) { this.isDifferentLocation = isDifferentLocation; }
}
