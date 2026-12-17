package com.clinic.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.Set;

public class LoginUser implements UserDetails {

    private final Long id;
    private final String username;
    private final String password;
    private final String realName;
    private final Long deptId;
    private final String deptName;
    private final boolean enabled;
    private final Set<String> permissions;
    private final Set<String> roles;
    private final String dataScope;

    public LoginUser(Long id, String username, String password, String realName, Long deptId,
                     String deptName, boolean enabled, Set<String> permissions, Set<String> roles,
                     String dataScope) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.realName = realName;
        this.deptId = deptId;
        this.deptName = deptName;
        this.enabled = enabled;
        this.permissions = permissions;
        this.roles = roles;
        this.dataScope = dataScope;
    }

    public Long getId() {
        return id;
    }

    public String getRealName() {
        return realName;
    }

    public Long getDeptId() {
        return deptId;
    }

    public String getDeptName() {
        return deptName;
    }

    public Set<String> getPermissions() {
        return permissions;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public String getDataScope() {
        return dataScope;
    }

    public boolean hasRole(String role) {
        return roles.contains(role);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return permissions.stream().map(SimpleGrantedAuthority::new).toList();
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
