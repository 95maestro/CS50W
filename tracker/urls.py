from django.urls import path
from . import views
urlpatterns = [
    path("", views.index, name="index"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    path("api/applications", views.applications_api, name="applications_api"),
    path("api/application/<int:app_id>", views.update_application, name="update_application"),
]