package com.khalid.socialconnect2.repositories;

import com.khalid.socialconnect2.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByLogin(String login);
}
