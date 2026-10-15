
package com.fri.cinema_oracle.entity;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Customer {

    private Long customerId;
    private String firstName;
    private String lastName;
    private String email;
    private String passwordHash;

    public Customer() {
    }

    public Customer(Long customerId, String firstName, String lastName, String email, String passwordHash) {
        this.customerId = customerId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.passwordHash = passwordHash;
    }
}