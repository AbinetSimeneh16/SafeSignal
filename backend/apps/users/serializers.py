from django.contrib.auth import password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import Consent, Preference, User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    email = serializers.EmailField(required=False, allow_blank=True, allow_null=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password", "preferred_language"]
        read_only_fields = ["id"]

    def validate_email(self, value):
        if not value:
            return None
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        candidate = User(username=attrs.get("username"), email=attrs.get("email"))
        try:
            password_validation.validate_password(attrs["password"], user=candidate)
        except DjangoValidationError as error:
            # Django's validator raises its own error type; turn it into a normal 400 response.
            raise serializers.ValidationError({"password": list(error.messages)})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        Preference.objects.create(user=user)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "preferred_language", "created_at"]
        read_only_fields = ["id", "username", "created_at"]


class PreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Preference
        fields = ["quick_exit", "share_incidents_by_default", "blur_sensitive", "auto_delete_days", "updated_at"]
        read_only_fields = ["updated_at"]

    def validate_auto_delete_days(self, value):
        if value not in (0, 7, 30, 90):
            raise serializers.ValidationError("Choose 0, 7, 30 or 90.")
        return value


class ConsentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Consent
        fields = ["id", "consent_type", "is_granted", "policy_version", "created_at"]
        read_only_fields = ["id", "created_at"]
