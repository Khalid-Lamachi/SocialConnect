package com.khalid.socialconnect2.service;

import com.khalid.socialconnect2.entities.User;

public interface UserService {
    User authenticate(String email, String password);
    User SignUp(User user);
}
