from django.contrib import admin

from .models import Activity, Asset, BankCard, HealthData, Medication, Transaction, User, Wallet


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    ordering = ('email',)
    list_display = ('email', 'nom', 'type_utilisateur', 'is_staff', 'created_at')
    search_fields = ('email', 'nom')
    readonly_fields = ('created_at', 'last_login')


admin.site.register(Wallet)
admin.site.register(Transaction)
admin.site.register(BankCard)
admin.site.register(Asset)
admin.site.register(HealthData)
admin.site.register(Activity)
admin.site.register(Medication)
