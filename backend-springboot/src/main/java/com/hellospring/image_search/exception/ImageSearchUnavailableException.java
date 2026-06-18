package com.hellospring.image_search.exception;

public class ImageSearchUnavailableException extends RuntimeException {

    public ImageSearchUnavailableException(String message) {
        super(message);
    }

    public ImageSearchUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
