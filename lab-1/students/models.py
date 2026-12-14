from django.db import models

# Create your models here.
class Student(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    department = models.CharField(max_length=100)
    year = models.IntegerField()
    def __str__(self):
        return self.name
class Course(models.Model):
    course_code = models.CharField(max_length=20 ,unique=True)
    course_name = models.CharField(max_length=100)
    credit_hours = models.IntegerField()
    description = models.TextField(blank=True)
    def __str__(self) :
        return f"{self.course_code} - {self.course_name}"
class Enrollment(models.Model):
    student = models.ForeignKey(Student,on_delete=models.CASCADE)
    course = models.ForeignKey(Course,on_delete=models.CASCADE)
    semester = models.CharField(max_length=100)
    class Meta :
        # A student cannot enroll in the same course twice in one semester
        unique_together = ("student","course","semester")
    def __str__(self) :
        return f"{self.student} -> {self.course} ({self.semester})"

    