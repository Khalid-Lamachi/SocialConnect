package com.khalid.socialconnect2.service.Impl;

import com.khalid.socialconnect2.entities.User;
import com.khalid.socialconnect2.repositories.UserRepository;
import com.khalid.socialconnect2.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;

    @Override
    public User authenticate(String email, String password) {
        User user = userRepository.findByEmail(email);
        if (user == null || !user.getPassword().equals(password)) return null;
        return user;
    }
}
