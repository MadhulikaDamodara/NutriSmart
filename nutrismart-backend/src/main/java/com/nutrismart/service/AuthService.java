package com.nutrismart.service;
import com.nutrismart.entity.User;
import com.nutrismart.exception.ResourceAlreadyExistsException;
import com.nutrismart.repository.UserProfileRepository;
import com.nutrismart.repository.UserRepository;
import com.nutrismart.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service @RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public Map<String,Object> register(String name, String email, String password, String phone) {
        if (userRepository.existsByEmail(email)) throw new ResourceAlreadyExistsException("Email already registered.");
        User user = User.builder().name(name).email(email).password(passwordEncoder.encode(password)).phone(phone).build();
        user = userRepository.save(user);
        String token = jwtUtil.generateToken(userDetailsService.loadUserByUsername(email));
        Map<String,Object> res = new HashMap<>();
        res.put("token",token); res.put("tokenType","Bearer");
        res.put("userId",user.getId()); res.put("name",user.getName());
        res.put("email",user.getEmail()); res.put("hasProfile",false);
        return res;
    }

    public Map<String,Object> login(String email, String password) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
        User user = userRepository.findByEmail(email).orElseThrow();
        String token = jwtUtil.generateToken(userDetailsService.loadUserByUsername(email));
        boolean hasProfile = userProfileRepository.findByUserId(user.getId()).isPresent();
        Map<String,Object> res = new HashMap<>();
        res.put("token",token); res.put("tokenType","Bearer");
        res.put("userId",user.getId()); res.put("name",user.getName());
        res.put("email",user.getEmail()); res.put("hasProfile",hasProfile);
        return res;
    }
}
