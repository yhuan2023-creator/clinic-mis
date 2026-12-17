package com.clinic.modules.insurance;

public class InsuranceException extends RuntimeException {

    public enum Kind { TIMEOUT, NETWORK, BUSINESS }

    private final Kind kind;
    private final String code;

    public InsuranceException(Kind kind, String code, String message) {
        super(message);
        this.kind = kind;
        this.code = code;
    }

    public Kind getKind() {
        return kind;
    }

    public String getCode() {
        return code;
    }
}
