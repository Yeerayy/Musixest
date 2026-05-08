from django import forms

from .enum import Role


class CreateUserForm(forms.Form):
    email = forms.EmailField("email", required=True)
    first_name = forms.CharField("first_name", required=True)
    last_name = forms.CharField("last_name", required=True)
    password = forms.CharField("password", widget=forms.PasswordInput)
    role = forms.ChoiceField("role", choices=Role.ROLE_CHOICES, required=True)
