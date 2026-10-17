
package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class User {

    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String passwordHash;

    public User() {
    }

    public User(Long userId, String firstName, String lastName, String email, String passwordHash) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.passwordHash = passwordHash;
    }
}