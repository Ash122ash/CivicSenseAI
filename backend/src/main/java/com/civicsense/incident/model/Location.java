package com.civicsense.incident.model;

import jakarta.persistence.Embeddable;

@Embeddable
public class Location {

    private Double latitude;
    private Double longitude;
    private String address;
    private String landmark;
    private String wardCode;

    public Location() {}

    public Location(Double latitude, Double longitude, String address, String landmark, String wardCode) {
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.landmark = landmark;
        this.wardCode = wardCode;
    }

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
}
