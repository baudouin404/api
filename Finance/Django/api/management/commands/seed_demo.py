from datetime import date
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from api.models import (
    Asset,
    BankCard,
    Transaction,
    User,
    Wallet,
)


class Command(BaseCommand):
    help = 'Crée le compte démo et des données exemple finance.'

    def handle(self, *args, **options):
        email = 'demo@gestion.app'
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'nom': 'Utilisateur démo',
                'type_utilisateur': User.TYPE_STANDARD,
            },
        )
        user.set_password('demo12345')
        user.nom = 'Utilisateur démo'
        user.type_utilisateur = User.TYPE_STANDARD
        user.save()

        if not Wallet.objects.filter(user=user).exists():
            w = Wallet.objects.create(user=user, nom='Principal', devise='EUR')
            today = timezone.now().date()
            Transaction.objects.create(
                wallet=w,
                type=Transaction.TYPE_REVENU,
                categorie='Salaire',
                montant=Decimal('2400.00'),
                date=today.replace(day=1),
                commentaire='Mensuel',
            )
            Transaction.objects.create(
                wallet=w,
                type=Transaction.TYPE_DEPENSE,
                categorie='Alimentation',
                montant=Decimal('320.50'),
                date=today - timedelta(days=2),
                commentaire='Courses',
            )

        if not BankCard.objects.filter(user=user).exists():
            BankCard.objects.create(
                user=user,
                numero_masque='XXXX-XXXX-XXXX-4242',
                expiration=date.today().replace(year=date.today().year + 2),
                banque='Crédit Exemple',
            )

        if not Asset.objects.filter(user=user).exists():
            Asset.objects.create(
                user=user,
                type=Asset.TYPE_CRYPTO,
                symbole='BTC',
                quantite=Decimal('0.015'),
                valeur=Decimal('1200.00'),
            )

        action = 'Créé' if created else 'Mis à jour'
        self.stdout.write(self.style.SUCCESS(f'{action}: {email} / demo12345'))
