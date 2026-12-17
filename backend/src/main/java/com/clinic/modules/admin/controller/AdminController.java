package com.clinic.modules.admin.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.AuditLog;
import com.clinic.modules.admin.dto.AdminDtos;
import com.clinic.modules.admin.service.AdminService;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.LabItemCatalog;
import com.clinic.modules.system.entity.SysConfig;
import com.clinic.modules.system.entity.SysRole;
import com.clinic.modules.system.entity.SysUser;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<PageResult<java.util.Map<String, Object>>> users(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(adminService.users(page, size, keyword));
    }

    @GetMapping("/roles")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<List<SysRole>> roles() {
        return ApiResponse.ok(adminService.roles());
    }

    @PostMapping("/users")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<SysUser> createUser(@Valid @RequestBody AdminDtos.UserReq req) {
        return ApiResponse.ok(adminService.createUser(req));
    }

    @PutMapping("/users/{id}")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<SysUser> updateUser(@PathVariable Long id,
                                           @Valid @RequestBody AdminDtos.UserUpdateReq req) {
        return ApiResponse.ok(adminService.updateUser(id, req));
    }

    @PostMapping("/users/{id}/reset-password")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<Void> resetPassword(@PathVariable Long id,
                                           @Valid @RequestBody AdminDtos.PasswordReq req) {
        adminService.resetPassword(id, req.password());
        return ApiResponse.ok(null);
    }

    @PostMapping("/users/{id}/toggle")
    @PreAuthorize("hasAuthority('admin:user')")
    public ApiResponse<SysUser> toggleUser(@PathVariable Long id) {
        return ApiResponse.ok(adminService.toggleUser(id));
    }

    @GetMapping("/drugs")
    @PreAuthorize("hasAuthority('admin:drug')")
    public ApiResponse<PageResult<Drug>> drugs(@RequestParam(defaultValue = "1") int page,
                                               @RequestParam(defaultValue = "20") int size,
                                               @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(adminService.drugs(page, size, keyword));
    }

    @PostMapping("/drugs")
    @PreAuthorize("hasAuthority('admin:drug')")
    public ApiResponse<Drug> createDrug(@Valid @RequestBody AdminDtos.DrugReq req) {
        return ApiResponse.ok(adminService.saveDrug(null, req));
    }

    @PutMapping("/drugs/{id}")
    @PreAuthorize("hasAuthority('admin:drug')")
    public ApiResponse<Drug> updateDrug(@PathVariable Long id, @Valid @RequestBody AdminDtos.DrugReq req) {
        return ApiResponse.ok(adminService.saveDrug(id, req));
    }

    @GetMapping("/lab-items")
    @PreAuthorize("hasAuthority('admin:labitem')")
    public ApiResponse<PageResult<LabItemCatalog>> labItems(@RequestParam(defaultValue = "1") int page,
                                                            @RequestParam(defaultValue = "20") int size,
                                                            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(adminService.labItems(page, size, keyword));
    }

    @PostMapping("/lab-items")
    @PreAuthorize("hasAuthority('admin:labitem')")
    public ApiResponse<LabItemCatalog> createLabItem(@Valid @RequestBody AdminDtos.LabItemReq req) {
        return ApiResponse.ok(adminService.saveLabItem(null, req));
    }

    @PutMapping("/lab-items/{id}")
    @PreAuthorize("hasAuthority('admin:labitem')")
    public ApiResponse<LabItemCatalog> updateLabItem(@PathVariable Long id,
                                                     @Valid @RequestBody AdminDtos.LabItemReq req) {
        return ApiResponse.ok(adminService.saveLabItem(id, req));
    }

    @GetMapping("/configs")
    @PreAuthorize("hasAuthority('admin:config')")
    public ApiResponse<List<SysConfig>> configs() {
        return ApiResponse.ok(adminService.configs());
    }

    @PutMapping("/configs/{key}")
    @PreAuthorize("hasAuthority('admin:config')")
    public ApiResponse<SysConfig> updateConfig(@PathVariable String key,
                                               @Valid @RequestBody AdminDtos.ConfigReq req) {
        return ApiResponse.ok(adminService.updateConfig(key, req));
    }

    @GetMapping("/audit")
    @PreAuthorize("hasAuthority('admin:audit')")
    public ApiResponse<PageResult<AuditLog>> audit(@RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "20") int size,
                                                   @RequestParam(required = false) String action,
                                                   @RequestParam(required = false) String username) {
        return ApiResponse.ok(adminService.auditLogs(page, size, action, username));
    }
}
