package com.nutrismart.controller;
import com.nutrismart.dto.ApiResponse;
import com.nutrismart.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequestMapping("/api/auth") @RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String,Object>>> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Registration successful!", authService.register(req.getName(), req.getEmail(), req.getPassword(), req.getPhone())));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String,Object>>> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Login successful!", authService.login(req.getEmail(), req.getPassword())));
    }

    @Data static class RegisterRequest {
        @NotBlank(message="Name is required") private String name;
        @NotBlank @Email(message="Invalid email") private String email;
        @NotBlank @Size(min=6, message="Password must be at least 6 characters") private String password;
        private String phone;
    }

    @Data static class LoginRequest {
        @NotBlank @Email private String email;
        @NotBlank private String password;
    }
}
