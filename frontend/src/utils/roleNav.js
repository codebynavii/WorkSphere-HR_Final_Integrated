export const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/admin/employees', label: 'Employees', icon: 'bi-people-fill' },
    { to: '/admin/departments', label: 'Departments', icon: 'bi-diagram-3-fill' },
    { to: '/admin/designations', label: 'Designations', icon: 'bi-briefcase-fill' },
    { to: '/admin/attendance', label: 'Attendance', icon: 'bi-calendar-check-fill' },
    { to: '/admin/leaves', label: 'Leave Management', icon: 'bi-airplane-fill' },
    { to: '/admin/announcements', label: 'Announcements', icon: 'bi-megaphone-fill' },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: 'bi-bar-chart-fill' },
    { to: '/admin/notifications', label: 'Notifications', icon: 'bi-bell-fill' },
    { to: '/admin/settings', label: 'Settings', icon: 'bi-gear-fill' },
    { to: '/admin/profile', label: 'Profile', icon: 'bi-person-circle' },
  ],
  MANAGER: [
    { to: '/manager/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/manager/team', label: 'My Team', icon: 'bi-people-fill' },
    { to: '/manager/attendance', label: 'Team Attendance', icon: 'bi-calendar-check-fill' },
    { to: '/manager/leaves', label: 'Leave Requests', icon: 'bi-airplane-fill' },
    { to: '/manager/announcements', label: 'Announcements', icon: 'bi-megaphone-fill' },
    { to: '/manager/reports', label: 'Reports', icon: 'bi-bar-chart-fill' },
    { to: '/manager/profile', label: 'Profile', icon: 'bi-person-circle' },
  ],
  EMPLOYEE: [
    { to: '/employee/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/employee/profile', label: 'My Profile', icon: 'bi-person-circle' },
    { to: '/employee/attendance', label: 'My Attendance', icon: 'bi-calendar-check-fill' },
    { to: '/employee/leaves/apply', label: 'Apply Leave', icon: 'bi-send-plus-fill' },
    { to: '/employee/leaves', label: 'My Leaves', icon: 'bi-airplane-fill' },
    { to: '/employee/announcements', label: 'Announcements', icon: 'bi-megaphone-fill' },
    { to: '/employee/notifications', label: 'Notifications', icon: 'bi-bell-fill' },
  ],
};

export const HOME_BY_ROLE = {
  ADMIN: '/admin/dashboard',
  MANAGER: '/manager/dashboard',
  EMPLOYEE: '/employee/dashboard',
};
