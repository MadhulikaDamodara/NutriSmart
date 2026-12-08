package com.nutrismart;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
@SpringBootApplication
@EnableAsync
public class NutriSmartApplication {
    public static void main(String[] args) {
        SpringApplication.run(NutriSmartApplication.class, args);
        System.out.println("🥗 NutriSmart Backend is running on http://localhost:8080");
    }
}
