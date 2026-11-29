package com.geover.parking.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.geover.parking.entity.ParkingFacility;
import com.geover.parking.repository.ParkingFacilityRepository;

@Service
public class FacilityImageService {
    private static final Set<String> ALLOWED_TYPES = Set.of(MediaType.IMAGE_JPEG_VALUE, MediaType.IMAGE_PNG_VALUE, "image/webp");
    private final ParkingFacilityRepository repository;
    private final Path uploadDirectory;
    private final String publicBaseUrl;

    public FacilityImageService(ParkingFacilityRepository repository, @Value("${app.upload-dir:uploads/facilities}") String uploadDir, @Value("${app.public-base-url:http://localhost:8083}") String publicBaseUrl) throws IOException {
        this.repository = repository;
        this.publicBaseUrl = publicBaseUrl.replaceAll("/$", "");
        this.uploadDirectory = Path.of(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadDirectory);
    }

    public ParkingFacility saveImage(Integer facilityId, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty() || !ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException("Please upload a JPG, PNG, or WebP image.");
        }
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("The image must be smaller than 5 MB.");
        }
        ParkingFacility facility = repository.findById(facilityId)
                .orElseThrow(() -> new IllegalArgumentException("Parking facility not found."));
        String extension = switch (file.getContentType()) {
            case MediaType.IMAGE_PNG_VALUE -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
        String filename = UUID.randomUUID() + extension;
        Files.copy(file.getInputStream(), uploadDirectory.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        facility.setImageUrl(publicBaseUrl + "/ParkingFacility/images/" + filename);
        return repository.save(facility);
    }

    public Resource load(String filename) throws IOException {
        Path file = uploadDirectory.resolve(filename).normalize();
        if (!file.getParent().equals(uploadDirectory) || !Files.exists(file)) {
            throw new IOException("Image not found");
        }
        return new UrlResource(file.toUri());
    }
}
