package com.civicsense.incident.model;

import jakarta.persistence.Embeddable;

@Embeddable
public class Location {

    private Double latitude;
    private Double longitude;
    private String address;
    private String landmark;
    private String wardCode;
    private Double deviceLatitude;
    private Double deviceLongitude;
    private Boolean isDifferentLocation = false;

    public Location() {}

    public Location(Double latitude, Double longitude, String address, String landmark, String wardCode) {
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.landmark = landmark;
        this.wardCode = wardCode;
        this.deviceLatitude = latitude;
        this.deviceLongitude = longitude;
        this.isDifferentLocation = false;
    }

    public Location(Double latitude, Double longitude, String address, String landmark, String wardCode,
                    Double deviceLatitude, Double deviceLongitude, Boolean isDifferentLocation) {
        this.latitude = latitude;
        this.longitude = longitude;
        this.address = address;
        this.landmark = landmark;
        this.wardCode = wardCode;
        this.deviceLatitude = deviceLatitude != null ? deviceLatitude : latitude;
        this.deviceLongitude = deviceLongitude != null ? deviceLongitude : longitude;
        this.isDifferentLocation = isDifferentLocation != null ? isDifferentLocation : false;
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

    public Double getDeviceLatitude() { return deviceLatitude; }
    public void setDeviceLatitude(Double deviceLatitude) { this.deviceLatitude = deviceLatitude; }

    public Double getDeviceLongitude() { return deviceLongitude; }
    public void setDeviceLongitude(Double deviceLongitude) { this.deviceLongitude = deviceLongitude; }

    public Boolean getIsDifferentLocation() { return isDifferentLocation; }
    public void setIsDifferentLocation(Boolean isDifferentLocation) { this.isDifferentLocation = isDifferentLocation; }
}
