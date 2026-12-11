package com.sms.controller;

import com.sms.dto.AdminResponse;
import com.sms.dto.ApiMessage;
import com.sms.dto.ChangePasswordRequest;
import com.sms.dto.LoginRequest;
import com.sms.entity.ActivityType;
import com.sms.entity.AdminUser;
import com.sms.exception.BadRequestException;
import com.sms.exception.InvalidCredentialsException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.AdminUserRepository;
import com.sms.service.ActivityService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final ActivityService activityService;

    public AuthController(AuthenticationManager authenticationManager,
                          SecurityContextRepository securityContextRepository,
                          AdminUserRepository adminUserRepository,
                          PasswordEncoder passwordEncoder,
                          ActivityService activityService) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.activityService = activityService;
    }

    @PostMapping("/login")
    public AdminResponse login(@Valid @RequestBody LoginRequest request,
                               HttpServletRequest httpRequest,
                               HttpServletResponse httpResponse) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username().trim(), request.password()));
        } catch (AuthenticationException ex) {
            throw new InvalidCredentialsException("Invalid username or password.");
        }

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);

        AdminUser user = requireUser(authentication.getName());
        return AdminResponse.from(user);
    }

    @GetMapping("/me")
    public AdminResponse me(Authentication authentication) {
        return AdminResponse.from(requireUser(authentication.getName()));
    }

    @PutMapping("/password")
    public ApiMessage changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        AdminUser user = requireUser(authentication.getName());

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BadRequestException("New password must be different from the current password.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        adminUserRepository.save(user);
        activityService.log(ActivityType.ACCOUNT_UPDATED, "Administrator password was changed");
        return new ApiMessage("Password updated successfully.");
    }

    private AdminUser requireUser(String username) {
        return adminUserRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("Administrator account not found."));
    }
}
