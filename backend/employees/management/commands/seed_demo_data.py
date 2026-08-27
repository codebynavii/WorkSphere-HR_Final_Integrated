import random
from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from announcements.models import Announcement
from attendance.models import Attendance
from departments.models import Department, Designation
from employees.models import Employee
from leaves.models import LeaveRequest, LeaveType

DEPARTMENTS = [
    ('Human Resources', 'Handles hiring, onboarding, and employee relations.'),
    ('Finance', 'Manages budgets, payroll, and financial reporting.'),
    ('Information Technology', 'Maintains systems, infrastructure, and software.'),
    ('Marketing', 'Handles branding, campaigns, and outreach.'),
    ('Sales', 'Manages client relationships and revenue growth.'),
    ('Operations', 'Oversees day-to-day organizational operations.'),
    ('Administration', 'Provides general administrative support.'),
    ('Customer Support', 'Assists customers and resolves issues.'),
]

DESIGNATIONS = [
    ('HR Manager', 'Leads the HR department.'),
    ('Senior Manager', 'Senior leadership role across departments.'),
    ('Team Lead', 'Leads a small team of employees.'),
    ('Software Developer', 'Builds and maintains software systems.'),
    ('Accountant', 'Handles financial records and reporting.'),
    ('Marketing Executive', 'Executes marketing campaigns.'),
    ('Sales Executive', 'Drives sales and client relationships.'),
    ('Operations Supervisor', 'Supervises daily operations.'),
    ('Customer Support Executive', 'Handles customer queries and support.'),
    ('Administrative Assistant', 'Supports administrative tasks.'),
]

LEAVE_TYPES = [
    ('Casual Leave', 'Short-notice personal leave.', 12),
    ('Sick Leave', 'Leave for illness or medical needs.', 10),
    ('Annual Leave', 'Planned annual vacation leave.', 15),
    ('Emergency Leave', 'Leave for urgent unforeseen situations.', 5),
    ('Other', 'Any other type of leave.', 5),
]

ANNOUNCEMENTS = [
    ('Welcome to WorkSphere HR', 'We are excited to launch our new HR management platform for the entire organization.', 'GENERAL', 'NORMAL'),
    ('Public Holiday Notice', 'The office will remain closed on account of the upcoming public holiday.', 'HOLIDAY', 'IMPORTANT'),
    ('All-Hands Meeting', 'A company-wide meeting is scheduled this Friday at 4 PM in the main conference hall.', 'MEETING', 'IMPORTANT'),
    ('Updated Leave Policy', 'Please review the updated leave policy document shared by HR.', 'POLICY', 'NORMAL'),
    ('System Maintenance', 'WorkSphere HR will undergo scheduled maintenance this weekend. Some downtime is expected.', 'GENERAL', 'URGENT'),
]

EMPLOYEE_FIRST_NAMES = [
    'Aarav', 'Vivaan', 'Ishaan', 'Diya', 'Ananya', 'Priya', 'Rohan', 'Kabir',
    'Meera', 'Sanya', 'Arjun', 'Neha', 'Karan', 'Riya', 'Aditya', 'Pooja',
]
EMPLOYEE_LAST_NAMES = [
    'Sharma', 'Verma', 'Iyer', 'Nair', 'Reddy', 'Gupta', 'Menon', 'Rao',
    'Kapoor', 'Malhotra', 'Chatterjee', 'Bose', 'Pillai', 'Joshi', 'Bhatia', 'Desai',
]


class Command(BaseCommand):
    help = 'Seed WorkSphere HR with demo/development data (departments, designations, users, employees, attendance, leaves, announcements).'

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write('Seeding WorkSphere HR demo data...')

        departments = self._seed_departments()
        designations = self._seed_designations()
        leave_types = self._seed_leave_types()

        admin_employee = self._seed_admin(departments, designations)
        manager_employee = self._seed_manager(departments, designations)
        employee_records = self._seed_employees(departments, designations, manager_employee)

        all_employees = [admin_employee, manager_employee] + employee_records
        self._seed_attendance(all_employees)
        self._seed_leave_requests(employee_records, leave_types)
        self._seed_announcements(admin_employee)

        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully.'))
        self.stdout.write('')
        self.stdout.write('Demo credentials (development only):')
        self.stdout.write('  Admin:    admin@worksphere.com    / Admin@123')
        self.stdout.write('  Manager:  manager@worksphere.com  / Manager@123')
        self.stdout.write('  Employee: employee@worksphere.com / Employee@123')

    def _seed_departments(self):
        departments = {}
        for name, description in DEPARTMENTS:
            dept, _ = Department.objects.get_or_create(name=name, defaults={'description': description})
            departments[name] = dept
        return departments

    def _seed_designations(self):
        designations = {}
        for name, description in DESIGNATIONS:
            desig, _ = Designation.objects.get_or_create(name=name, defaults={'description': description})
            designations[name] = desig
        return designations

    def _seed_leave_types(self):
        leave_types = {}
        for name, description, days in LEAVE_TYPES:
            lt, _ = LeaveType.objects.get_or_create(name=name, defaults={'description': description, 'default_days': days})
            leave_types[name] = lt
        return leave_types

    def _get_or_create_user(self, email, password, role):
        user = User.objects.filter(email=email).first()
        if user:
            return user
        is_admin_account = role == User.Role.ADMIN
        return User.objects.create_user(
            email=email, password=password, role=role,
            is_staff=is_admin_account, is_superuser=is_admin_account,
        )

    def _seed_admin(self, departments, designations):
        user = self._get_or_create_user('admin@worksphere.com', 'Admin@123', User.Role.ADMIN)
        employee, _ = Employee.objects.get_or_create(
            user=user,
            defaults=dict(
                employee_id='WS-ADM-001', first_name='Alex', last_name='Morgan', email=user.email,
                phone='+1-555-0100', gender=Employee.Gender.OTHER, date_of_birth=date(1985, 4, 12),
                joining_date=date(2020, 1, 15), department=departments['Human Resources'],
                designation=designations['HR Manager'], employment_type=Employee.EmploymentType.FULL_TIME,
                address='100 Corporate Plaza', city='Metropolis', status=Employee.Status.ACTIVE,
            ),
        )
        return employee

    def _seed_manager(self, departments, designations):
        user = self._get_or_create_user('manager@worksphere.com', 'Manager@123', User.Role.MANAGER)
        employee, _ = Employee.objects.get_or_create(
            user=user,
            defaults=dict(
                employee_id='WS-MGR-001', first_name='Jordan', last_name='Blake', email=user.email,
                phone='+1-555-0101', gender=Employee.Gender.OTHER, date_of_birth=date(1988, 7, 22),
                joining_date=date(2021, 3, 1), department=departments['Information Technology'],
                designation=designations['Senior Manager'], employment_type=Employee.EmploymentType.FULL_TIME,
                address='200 Business Ave', city='Metropolis', status=Employee.Status.ACTIVE,
            ),
        )
        return employee

    def _seed_employees(self, departments, designations, manager_employee):
        dept_list = list(departments.values())
        desig_list = [d for name, d in designations.items() if name != 'HR Manager']
        employment_types = [c[0] for c in Employee.EmploymentType.choices]

        primary_user = self._get_or_create_user('employee@worksphere.com', 'Employee@123', User.Role.EMPLOYEE)
        primary_employee, _ = Employee.objects.get_or_create(
            user=primary_user,
            defaults=dict(
                employee_id='WS-EMP-001', first_name='Taylor', last_name='Reed', email=primary_user.email,
                phone='+1-555-0102', gender=Employee.Gender.OTHER, date_of_birth=date(1995, 11, 5),
                joining_date=date(2022, 6, 10), department=departments['Information Technology'],
                designation=designations['Software Developer'], employment_type=Employee.EmploymentType.FULL_TIME,
                manager=manager_employee, address='300 Residential St', city='Metropolis',
                status=Employee.Status.ACTIVE,
            ),
        )

        employees = [primary_employee]
        random.seed(42)

        for i in range(2, 16):
            first = random.choice(EMPLOYEE_FIRST_NAMES)
            last = random.choice(EMPLOYEE_LAST_NAMES)
            emp_id = f'WS-EMP-{i:03d}'
            email = f'{first.lower()}.{last.lower()}{i}@worksphere.com'

            if Employee.objects.filter(employee_id=emp_id).exists():
                employees.append(Employee.objects.get(employee_id=emp_id))
                continue

            dept = random.choice(dept_list)
            desig = random.choice(desig_list)
            manager = manager_employee if random.random() < 0.5 else None

            user = User.objects.create_user(email=email, password=f'{emp_id}@Welcome1', role=User.Role.EMPLOYEE)
            employee = Employee.objects.create(
                user=user, employee_id=emp_id, first_name=first, last_name=last, email=email,
                phone=f'+1-555-01{i:02d}', gender=random.choice([Employee.Gender.MALE, Employee.Gender.FEMALE]),
                date_of_birth=date(random.randint(1985, 2000), random.randint(1, 12), random.randint(1, 28)),
                joining_date=date(random.randint(2020, 2025), random.randint(1, 12), random.randint(1, 28)),
                department=dept, designation=desig,
                employment_type=random.choice(employment_types), manager=manager,
                address=f'{i} Sample Street', city='Metropolis',
                status=Employee.Status.ACTIVE if random.random() > 0.1 else Employee.Status.INACTIVE,
            )
            employees.append(employee)

        return employees

    def _seed_attendance(self, employees):
        today = timezone.localdate()
        statuses_pool = (
            [Attendance.Status.PRESENT] * 7 + [Attendance.Status.HALF_DAY] * 2 + [Attendance.Status.ABSENT] * 1
        )

        for employee in employees:
            if employee.status != Employee.Status.ACTIVE:
                continue
            for days_ago in range(0, 14):
                day = today - timedelta(days=days_ago)
                if day.weekday() >= 5:
                    continue
                if Attendance.objects.filter(employee=employee, date=day).exists():
                    continue

                chosen_status = random.choice(statuses_pool)
                check_in = check_out = None
                working_hours = Decimal('0.00')

                if chosen_status in (Attendance.Status.PRESENT, Attendance.Status.HALF_DAY):
                    check_in = timezone.make_aware(timezone.datetime.combine(day, timezone.datetime.min.time()) + timedelta(hours=9, minutes=random.randint(0, 20)))
                    hours = 8 if chosen_status == Attendance.Status.PRESENT else 4
                    check_out = check_in + timedelta(hours=hours, minutes=random.randint(0, 30))
                    working_hours = Decimal(hours)

                Attendance.objects.create(
                    employee=employee, date=day, check_in=check_in, check_out=check_out,
                    working_hours=working_hours, status=chosen_status,
                )

    def _seed_leave_requests(self, employees, leave_types):
        leave_type_list = list(leave_types.values())
        today = timezone.localdate()
        statuses = [LeaveRequest.Status.PENDING, LeaveRequest.Status.APPROVED, LeaveRequest.Status.REJECTED]

        for i, employee in enumerate(employees[:8]):
            if employee.status != Employee.Status.ACTIVE:
                continue
            start = today + timedelta(days=(i * 3) + 2)
            end = start + timedelta(days=random.randint(0, 2))
            leave_status = statuses[i % len(statuses)]

            leave, created = LeaveRequest.objects.get_or_create(
                employee=employee, start_date=start, end_date=end,
                defaults=dict(
                    leave_type=random.choice(leave_type_list),
                    reason='Personal reasons.',
                    status=leave_status,
                ),
            )
            if created and leave_status != LeaveRequest.Status.PENDING and employee.manager and employee.manager.user:
                leave.approved_by = employee.manager.user
                leave.approved_at = timezone.now()
                leave.save(update_fields=['approved_by', 'approved_at'])

    def _seed_announcements(self, admin_employee):
        for title, description, category, priority in ANNOUNCEMENTS:
            Announcement.objects.get_or_create(
                title=title,
                defaults=dict(description=description, category=category, priority=priority, created_by=admin_employee.user),
            )
