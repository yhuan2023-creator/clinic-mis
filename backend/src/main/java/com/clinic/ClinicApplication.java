package com.clinic;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@MapperScan({
        "com.clinic.modules.patient.mapper",
        "com.clinic.modules.registration.mapper",
        "com.clinic.modules.doctor.mapper",
        "com.clinic.modules.pharmacy.mapper",
        "com.clinic.modules.triage.mapper",
        "com.clinic.modules.settlement.mapper",
        "com.clinic.modules.system.mapper",
        "com.clinic.modules.appointment.mapper"
})
public class ClinicApplication {

    public static void main(String[] args) {
        SpringApplication.run(ClinicApplication.class, args);
    }
}
