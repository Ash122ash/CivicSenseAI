package com.civicsense.media.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private final Path uploadDir = Paths.get("./uploads").toAbsolutePath().normalize();
    private final Path annotatedDir = uploadDir.resolve("annotated");
    private static final long MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB
    private static final int MAX_DIMENSION = 1280;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    public MediaController() {
        try {
            Files.createDirectories(uploadDir);
            Files.createDirectories(annotatedDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize upload folder", e);
        }
    }

    private boolean hasValidMagicSignature(byte[] bytes) {
        if (bytes.length < 12) return false;
        boolean isJpeg = (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
        boolean isPng = (bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G';
        boolean isGif = bytes[0] == 'G' && bytes[1] == 'I' && bytes[2] == 'F';
        boolean isWebp = bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
        return isJpeg || isPng || isGif || isWebp;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No image file provided"));
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(Map.of("error", "File exceeds maximum size limit of 15 MB"));
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Invalid file format. Only JPEG, PNG, WEBP, and GIF images are supported."
            ));
        }

        try {
            byte[] bytes = file.getBytes();
            if (!hasValidMagicSignature(bytes)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "File signature mismatch. Content does not match a valid JPEG, PNG, WEBP, or GIF image."
                ));
            }

            String originalFilename = file.getOriginalFilename();
            String extension = ".jpg";
            if (originalFilename != null && originalFilename.contains(".")) {
                extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
            }

            // Clamp large JPEG/PNG images to max 1280px to keep inference fast & memory bounded
            String uniqueFilename = "cs-defect-" + UUID.randomUUID() + extension;
            Path targetLocation = uploadDir.resolve(uniqueFilename);

            BufferedImage decoded = ImageIO.read(new ByteArrayInputStream(bytes));
            if (decoded != null && Math.max(decoded.getWidth(), decoded.getHeight()) > MAX_DIMENSION
                    && !".webp".equals(extension) && !".gif".equals(extension)) {
                double scale = (double) MAX_DIMENSION / Math.max(decoded.getWidth(), decoded.getHeight());
                int nw = Math.max(1, (int) Math.round(decoded.getWidth() * scale));
                int nh = Math.max(1, (int) Math.round(decoded.getHeight() * scale));
                BufferedImage rgb = new BufferedImage(nw, nh, BufferedImage.TYPE_INT_RGB);
                Graphics2D g = rgb.createGraphics();
                g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
                g.drawImage(decoded, 0, 0, nw, nh, null);
                g.dispose();

                uniqueFilename = "cs-defect-" + UUID.randomUUID() + ".jpg";
                targetLocation = uploadDir.resolve(uniqueFilename);
                ImageIO.write(rgb, "jpg", targetLocation.toFile());
            } else {
                Files.write(targetLocation, bytes);
            }

            String fileUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path("/uploads/")
                    .path(uniqueFilename)
                    .toUriString();

            Map<String, Object> response = new HashMap<>();
            response.put("url", fileUrl);
            response.put("relativePath", "/uploads/" + uniqueFilename);
            response.put("filename", uniqueFilename);
            response.put("size", Files.size(targetLocation));
            response.put("contentType", contentType);

            return ResponseEntity.ok(response);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to store image file: " + e.getMessage()));
        }
    }
}
