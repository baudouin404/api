from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register('wallets', views.WalletViewSet, basename='wallet')
router.register('transactions', views.TransactionViewSet, basename='transaction')
router.register('bank-cards', views.BankCardViewSet, basename='bankcard')
router.register('assets', views.AssetViewSet, basename='asset')
router.register('admin/users', views.AdminUserViewSet, basename='admin-user')

urlpatterns = [
    path('ping', views.PingView.as_view()),
    path('auth/login', views.LoginView.as_view()),
    path('dashboard/finance-summary', views.FinanceSummaryView.as_view()),
    path('admin/dashboard/summary', views.AdminFinanceSummaryView.as_view()),
    path('', include(router.urls)),
]
