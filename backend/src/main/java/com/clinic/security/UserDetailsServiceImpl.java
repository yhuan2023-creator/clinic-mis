package com.clinic.security;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.modules.system.entity.Department;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.DepartmentMapper;
import com.clinic.modules.system.mapper.SysUserMapper;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    private final SysUserMapper userMapper;
    private final DepartmentMapper departmentMapper;

    public UserDetailsServiceImpl(SysUserMapper userMapper, DepartmentMapper departmentMapper) {
        this.userMapper = userMapper;
        this.departmentMapper = departmentMapper;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        SysUser user = userMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .last("LIMIT 1"));
        if (user == null) {
            throw new UsernameNotFoundException("用户名或密码错误");
        }
        if (user.getStatus() == null || user.getStatus() != 1) {
            throw new DisabledException("账号已停用");
        }
        List<String> permissionList = userMapper.selectPermissionCodes(user.getId());
        List<String> roleList = userMapper.selectRoleCodes(user.getId());
        List<String> scopes = userMapper.selectDataScopes(user.getId());
        String dataScope = scopes.contains("ALL") ? "ALL" : (scopes.contains("DEPT") ? "DEPT" : "SELF");
        String deptName = null;
        if (user.getDeptId() != null) {
            Department dept = departmentMapper.selectById(user.getDeptId());
            deptName = dept == null ? null : dept.getName();
        }
        return new LoginUser(user.getId(), user.getUsername(), user.getPassword(), user.getRealName(),
                user.getDeptId(), deptName, true, new HashSet<>(permissionList),
                new HashSet<>(roleList), dataScope);
    }
}
