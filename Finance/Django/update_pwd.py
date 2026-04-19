import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()
from api.models import User
u = User.objects.filter(email='admin@gestion.app').first()
if u:
    u.set_password('admin1')
    u.save()
    print("Django admin password updated.")
else:
    print("Django admin not found.")
