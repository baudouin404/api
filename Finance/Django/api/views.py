from decimal import Decimal

from django.db.models import Count, Sum
from django.db.models.functions import Coalesce
from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Asset, BankCard, Transaction, Wallet
from .serializers import (
    AssetSerializer,
    BankCardSerializer,
    LoginSerializer,
    TransactionSerializer,
    UserSerializer,
    WalletSerializer,
)
from .models import User
from rest_framework.permissions import BasePermission

class IsAdminUserPermission(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.type_utilisateur == User.TYPE_ADMIN)



class PingView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({'ok': True, 'backend': 'django', 'version': '1', 'domain': 'finance'})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = LoginSerializer(data=request.data, context={'request': request})
        ser.is_valid(raise_exception=True)
        payload = ser.save()
        return Response(payload)


class FinanceSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        wallets = Wallet.objects.filter(user=user)
        tx_count = Transaction.objects.filter(wallet__user=user).count()
        assets_agg = Asset.objects.filter(user=user).aggregate(
            total=Coalesce(Sum('valeur'), Decimal('0')),
            n=Count('id'),
        )

        data = {
            'user': UserSerializer(user).data,
            'domain': 'finance',
            'finance': {
                'wallets_count': wallets.count(),
                'transactions_count': tx_count,
                'bank_cards_count': BankCard.objects.filter(user=user).count(),
                'assets_count': assets_agg['n'],
                'assets_total_value': float(assets_agg['total'] or 0),
            },
        }
        return Response(data)


class AdminFinanceSummaryView(APIView):
    permission_classes = [IsAdminUserPermission]

    def get(self, request):
        user = request.user
        users_count = User.objects.count()
        tx_count = Transaction.objects.count()
        assets_agg = Asset.objects.aggregate(
            total=Coalesce(Sum('valeur'), Decimal('0')),
            n=Count('id'),
        )

        data = {
            'user': UserSerializer(user).data,
            'domain': 'finance',
            'admin': True,
            'finance': {
                'users_count': users_count,
                'wallets_count': Wallet.objects.count(),
                'transactions_count': tx_count,
                'bank_cards_count': BankCard.objects.count(),
                'assets_count': assets_agg['n'],
                'assets_total_value': float(assets_agg['total'] or 0),
            },
        }
        return Response(data)


class AdminUserViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminUserPermission]
    serializer_class = UserSerializer
    queryset = User.objects.all()


class WalletViewSet(viewsets.ModelViewSet):
    serializer_class = WalletSerializer

    def get_queryset(self):
        return Wallet.objects.filter(user=self.request.user)


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer

    def get_queryset(self):
        return Transaction.objects.filter(wallet__user=self.request.user)


class BankCardViewSet(viewsets.ModelViewSet):
    serializer_class = BankCardSerializer
    http_method_names = ['get', 'post', 'head', 'options', 'delete']

    def get_queryset(self):
        return BankCard.objects.filter(user=self.request.user)


class AssetViewSet(viewsets.ModelViewSet):
    serializer_class = AssetSerializer

    def get_queryset(self):
        return Asset.objects.filter(user=self.request.user)
