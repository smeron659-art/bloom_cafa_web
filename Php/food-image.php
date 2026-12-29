<?php

function saveFoodImage(?array $file): ?string
{
    if ($file === null || ($file["error"] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    if (($file["error"] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException("The image upload failed. Please try again.");
    }

    if (($file["size"] ?? 0) > 5 * 1024 * 1024) {
        throw new RuntimeException("Food images must be 5 MB or smaller.");
    }

    $imageInfo = getimagesize($file["tmp_name"] ?? "");
    $allowedTypes = [
        IMAGETYPE_JPEG => "jpg",
        IMAGETYPE_PNG => "png",
        IMAGETYPE_GIF => "gif",
        IMAGETYPE_WEBP => "webp"
    ];

    if ($imageInfo === false || !isset($allowedTypes[$imageInfo[2]])) {
        throw new RuntimeException("Upload a JPEG, PNG, GIF, or WebP image.");
    }

    $uploadDirectory = __DIR__ . DIRECTORY_SEPARATOR . "uploads"
        . DIRECTORY_SEPARATOR . "foods";
    if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true)) {
        throw new RuntimeException("The food image folder could not be created.");
    }

    $fileName = bin2hex(random_bytes(16)) . "." . $allowedTypes[$imageInfo[2]];
    $destination = $uploadDirectory . DIRECTORY_SEPARATOR . $fileName;
    if (!move_uploaded_file($file["tmp_name"], $destination)) {
        throw new RuntimeException("The food image could not be saved.");
    }

    return "uploads/foods/" . $fileName;
}
