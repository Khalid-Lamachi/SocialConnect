package com.khalid.socialconnect2.service.Impl;

import com.khalid.socialconnect2.entities.User;
import com.khalid.socialconnect2.repositories.UserRepository;
import com.khalid.socialconnect2.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.text.Normalizer;

@Service
@AllArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public User authenticate(String email, String password) {
        User user = userRepository.findByEmail(email);
        if (user == null || !passwordEncoder.matches(password, user.getPassword())) return null;
        return user;
    }

    @Override
    public User SignUp(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
           return null;
        }
        user.setLogin(generateLogin(user.getFirstname(), user.getLastname()));
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    private String generateLogin(String firstname, String lastname) {
        String base = normalize(firstname) + "." + normalize(lastname);
        String login = base;
        int i = 1;
        while (userRepository.existsByLogin(login)) {
            login = base + i++;
        }
        return login;
    }

    private String normalize(String s) {
        return Normalizer.normalize(s.trim().toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")        // supprime les accents
                .replaceAll("[^a-z0-9]", "");    // supprime espaces et caractères spéciaux
    }
}
