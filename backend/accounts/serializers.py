from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import User


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    employee_id = serializers.SerializerMethodField()
    profile_photo = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'role', 'full_name', 'employee_id', 'profile_photo', 'is_active', 'date_joined']

    def get_full_name(self, obj):
        employee = getattr(obj, 'employee_profile', None)
        if employee:
            return f'{employee.first_name} {employee.last_name}'.strip()
        return obj.email

    def get_employee_id(self, obj):
        employee = getattr(obj, 'employee_profile', None)
        return employee.employee_id if employee else None

    def get_profile_photo(self, obj):
        employee = getattr(obj, 'employee_profile', None)
        if employee and employee.profile_photo:
            request = self.context.get('request')
            url = employee.profile_photo.url
            return request.build_absolute_uri(url) if request else url
        return None


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(min_length=8, write_only=True)


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(min_length=8, write_only=True)


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['role'] = user.role
        token['email'] = user.email
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user, context=self.context).data
        return data
