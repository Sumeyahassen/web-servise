# Bus Ticket Booking API

REST API for booking intercity bus tickets in Ethiopia.
Built with Django, Django REST Framework, PostgreSQL, Chapa payments.

## Features
- Phone-number registration and JWT login
- Trip search by origin, destination, date
- Seat selection with temporary hold
- Chapa payment (test mode) and webhook verification
- Ticket generation

## Setup
1. Clone the repository
2. Create and activate a virtual environment
3. pip install -r requirements.txt
4. Copy .env.example to .env and fill in values
5. python manage.py migrate
6. python manage.py createsuperuser
7. python manage.py runserver

## API Documentation
Swagger UI: http://localhost:8000/api/docs/

## Running Tests
python manage.py test

## Project Structure
(short explanation of the apps)

## Author
Sumeya Hassen ,Rehmet Muhammed,Tigist Aschalew,Yeabsira Birhanu,Belaynesh