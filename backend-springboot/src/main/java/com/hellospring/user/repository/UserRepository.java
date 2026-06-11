package com.hellospring.user.repository;

import com.hellospring.user.entity.User;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByIdAndIsActiveTrue(UUID id);

    Optional<User> findByEmailAndIsActiveTrue(String email);

    boolean existsByEmailAndIsActiveTrue(String email);
}
