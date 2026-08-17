import json
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from django.http import JsonResponse, HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse
from django.views.decorators.csrf import csrf_exempt
from .models import User, Application
def index(request):
    if not request.user.is_authenticated:
        return HttpResponseRedirect(reverse("login"))
    return render(request, "tracker/index.html")
@csrf_exempt
@login_required
def applications_api(request):
    if request.method == "GET":
        apps = Application.objects.filter(user=request.user).order_by('-last_updated')
        return JsonResponse([app.serialize() for app in apps], safe=False)
    elif request.method == "POST":
        data = json.loads(request.body)
        company = data.get("company")
        position = data.get("position")  
        if not company or not position:
            return JsonResponse({"error": "Company and Position are required."}, status=400)
        new_app = Application(
            user=request.user,
            company=company,
            position=position,
            url=data.get("url", ""),
            notes=data.get("notes", "")
        )
        new_app.save()
        return JsonResponse(new_app.serialize(), status=201)
@csrf_exempt
@login_required
def update_application(request, app_id):
    try:
        app = Application.objects.get(pk=app_id, user=request.user)
    except Application.DoesNotExist:
        return JsonResponse({"error": "Application not found"}, status=404)
    if request.method == "PUT":
        data = json.loads(request.body)
        if "status" in data:
            app.status = data["status"]
        if "company" in data:
            app.company = data["company"]
        if "position" in data:
            app.position = data["position"]
        if "url" in data:
            app.url = data["url"]
        if "notes" in data:
            app.notes = data["notes"]
        app.save()
        return JsonResponse(app.serialize(), status=200)
    elif request.method == "DELETE":
        app.delete()
        return JsonResponse({"message": "Application deleted"}, status=204)
def login_view(request):
    if request.method == "POST":
        username = request.POST["username"]
        pass_word = request.POST["password"]
        user = authenticate(request, username=username, password=pass_word)
        if user is not None:
            login(request, user)
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "tracker/login.html", {"message": "Invalid credentials."})
    return render(request, "tracker/login.html")
def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))
def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]
        pass_word = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if pass_word != confirmation:
            return render(request, "tracker/register.html", {"message": "Passwords must match."})
        try:
            user = User.objects.create_user(username, email, pass_word)
            user.save()
        except IntegrityError:
            return render(request, "tracker/register.html", {"message": "Username already taken."})
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    return render(request, "tracker/register.html")