import uuid

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email obligatoire')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('type_utilisateur', User.TYPE_ADMIN)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    TYPE_STANDARD = 'standard'
    TYPE_COACH = 'coach'
    TYPE_ADMIN = 'admin'
    TYPE_CHOICES = [
        (TYPE_STANDARD, 'standard'),
        (TYPE_COACH, 'coach'),
        (TYPE_ADMIN, 'admin'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nom = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    type_utilisateur = models.CharField(max_length=20, choices=TYPE_CHOICES, default=TYPE_STANDARD)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nom']

    objects = UserManager()

    def __str__(self):
        return self.email


class Wallet(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='wallets')
    nom = models.CharField(max_length=255)
    devise = models.CharField(max_length=16)


class Transaction(models.Model):
    TYPE_DEPENSE = 'dépense'
    TYPE_REVENU = 'revenu'
    TYPE_TRANSFERT = 'transfert'
    TYPE_CHOICES = [
        (TYPE_DEPENSE, 'dépense'),
        (TYPE_REVENU, 'revenu'),
        (TYPE_TRANSFERT, 'transfert'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(Wallet, on_delete=models.CASCADE, related_name='transactions')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    categorie = models.CharField(max_length=255)
    montant = models.DecimalField(max_digits=14, decimal_places=2)
    date = models.DateField()
    commentaire = models.TextField(blank=True)


class BankCard(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bank_cards')
    numero_masque = models.CharField(max_length=32)
    expiration = models.DateField()
    banque = models.CharField(max_length=255)


class Asset(models.Model):
    TYPE_CRYPTO = 'crypto'
    TYPE_BOURSE = 'bourse'
    TYPE_IMMO = 'immobilier'
    TYPE_CHOICES = [
        (TYPE_CRYPTO, 'crypto'),
        (TYPE_BOURSE, 'bourse'),
        (TYPE_IMMO, 'immobilier'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='assets')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    symbole = models.CharField(max_length=32)
    quantite = models.DecimalField(max_digits=20, decimal_places=8)
    valeur = models.DecimalField(max_digits=20, decimal_places=2)


class HealthData(models.Model):
    TYPE_TENSION = 'tension'
    TYPE_POIDS = 'poids'
    TYPE_GLYCEMIE = 'glycémie'
    TYPE_FC = 'fréquence_cardiaque'
    TYPE_CHOICES = [
        (TYPE_TENSION, 'tension'),
        (TYPE_POIDS, 'poids'),
        (TYPE_GLYCEMIE, 'glycémie'),
        (TYPE_FC, 'fréquence_cardiaque'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='health_data')
    type = models.CharField(max_length=40, choices=TYPE_CHOICES)
    valeur = models.DecimalField(max_digits=12, decimal_places=2)
    unite = models.CharField(max_length=32)
    date = models.DateField()


class Activity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    type = models.CharField(max_length=120)
    duree = models.PositiveIntegerField(help_text='Durée en minutes')
    calories = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField()


class Medication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='medications')
    nom = models.CharField(max_length=255)
    dosage = models.CharField(max_length=120)
    frequence = models.CharField(max_length=255)
    date_debut = models.DateField()
    date_fin = models.DateField(null=True, blank=True)
