from django.shortcuts import render
from rest_framework import viewsets
from .models import Student,Course,Enrollment
from .serializers import (StudentSerializers,CourseSerializers,EnrollmentSerializers)
# Create your views here.
class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all().order_by('id')
    serializer_class = StudentSerializers
class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all().order_by('id')
    serializer_class = CourseSerializers
class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.all().order_by('id')
    serializer_class = EnrollmentSerializers
