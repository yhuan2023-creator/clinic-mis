package com.clinic.crypto;

public final class MaskUtil {

    private MaskUtil() {
    }

    public static String name(String name) {
        if (name == null || name.isEmpty()) {
            return "";
        }
        if (name.length() == 1) {
            return "*";
        }
        return name.charAt(0) + "*".repeat(Math.min(2, name.length() - 1));
    }

    public static String idCard(String value) {
        return keepEnds(value, 6, 4);
    }

    public static String phone(String value) {
        return keepEnds(value, 3, 4);
    }

    public static String generic(String value) {
        return keepEnds(value, 4, 4);
    }

    private static String keepEnds(String value, int head, int tail) {
        if (value == null || value.isEmpty()) {
            return "";
        }
        if (value.length() <= head + tail) {
            return "*".repeat(value.length());
        }
        return value.substring(0, head) + "****" + value.substring(value.length() - tail);
    }
}
