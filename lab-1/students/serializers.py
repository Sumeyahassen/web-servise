from rest_framework import serializers
from .models import Student,Course,Enrollment

class StudentSerializers(serializers.ModelSerializer):
    class Meta :
        model = Student
        fields = "__all__"
class CourseSerializers(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = "__all__"
class EnrollmentSerializers(serializers.ModelSerializer):
    class Meta :
        model = Enrollment
        fields = "__all__"