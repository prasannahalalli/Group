package com.claimswift;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.claimswift")
public class ClaimSwiftApplication {

    public static void main(String[] args) {
        SpringApplication.run(ClaimSwiftApplication.class, args);
    }
}