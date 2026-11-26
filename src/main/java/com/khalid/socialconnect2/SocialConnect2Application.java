package com.khalid.socialconnect2;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class SocialConnect2Application {

    public static void main(String[] args) {
        SpringApplication.run(SocialConnect2Application.class, args);
    }

    @Bean
    CommandLineRunner  commandLineRunner() {
        return args -> {};
    }

}
