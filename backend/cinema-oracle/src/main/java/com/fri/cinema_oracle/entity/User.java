
package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class User {

    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String passwordHash;
    private LocalDate birthDate;

    public User() {
    }

    public User(Long userId, String firstName, String lastName, String email, String passwordHash, LocalDate birthDate) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.birthDate = birthDate;
    }
}