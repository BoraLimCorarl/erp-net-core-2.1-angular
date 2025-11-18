import { NgModule } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { AuditLogsComponent } from './audit-logs/audit-logs.component';
import { HostDashboardComponent } from './dashboard/host-dashboard.component';
import { DemoUiComponentsComponent } from './demo-ui-components/demo-ui-components.component';
import { EditionsComponent } from './editions/editions.component';
import { InstallComponent } from './install/install.component';
import { LanguageTextsComponent } from './languages/language-texts.component';
import { LanguagesComponent } from './languages/languages.component';
import { MaintenanceComponent } from './maintenance/maintenance.component';
import { OrganizationUnitsComponent } from './organization-units/organization-units.component';
import { RolesComponent } from './roles/roles.component';
import { HostSettingsComponent } from './settings/host-settings.component';
import { TenantSettingsComponent } from './settings/tenant-settings.component';
import { InvoiceComponent } from './subscription-management/invoice/invoice.component';
import { SubscriptionManagementComponent } from './subscription-management/subscription-management.component';
import { TenantsComponent } from './tenants/tenants.component';
import { UiCustomizationComponent } from './ui-customization/ui-customization.component';
import { UsersComponent } from './users/users.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemTypesComponent } from '@app/admin/item-types/item-types.component';
import { AccountTypesComponent } from '@app/admin/account-types/account-types.component';
import { CurrenciesComponent } from '@app/admin/currencies/currencies.component';
import { FormatSettingsComponent } from '@app/admin/format-settings/format-settings.component';
import { PaymentMethodBaseComponent } from '@app/admin/payment-method-base/payment-method-base.component';
import { CalculationScheduleComponent } from './calculation-schedules/calculation-schedule.component';
import { BatchnoFormulaComponent } from './batchno-formula/batchno-formula.component';
import { AccessTokenComponent } from './access-token/access-token.component';
import { TenantTabComponent } from './tenants/tenant-tab/tenant-tab.component';
import { ApiClientComponent } from './api-clients/api-client.component';
import { PackageFeatureTabComponent } from './package/package-feature-tab/package-feature-tab.component';
import { PromotionCampaignTabComponent } from './package-promotion/promotion-campaign-tab/promotion-campaign-tab.component';
import { TestTimeComponent } from './test-time/test-time.component';
import { ReferralComponent } from './referrals/referral.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                    { path: 'users', component: UsersComponent, data: { permission: 'Pages.Administration.Users' } },
                    { path: 'roles', component: RolesComponent, data: { permission: 'Pages.Administration.Roles' } },
                    { path: 'auditLogs', component: AuditLogsComponent, data: { permission: 'Pages.Administration.AuditLogs' } },
                    { path: 'maintenance', component: MaintenanceComponent, data: { permission: 'Pages.Administration.Host.Maintenance' } },
                    { path: 'hostSettings', component: HostSettingsComponent, data: { permission: 'Pages.Administration.Host.Settings' } },
                    { path: 'editions', component: EditionsComponent, data: { permission: 'Pages.Editions' } },
                    { path: 'languages', component: LanguagesComponent, data: { permission: 'Pages.Administration.Languages' } },
                    { path: 'languages/:name/texts', component: LanguageTextsComponent, data: { permission: 'Pages.Administration.Languages.ChangeTexts' } },                   
                    { path: 'tenants', component: TenantTabComponent, data: {permission:'Pages.Tenants'}},                 
                    { path: 'organization-units', component: OrganizationUnitsComponent, data: { permission: 'Pages.Administration.OrganizationUnits' } },
                    { path: 'subscription-management', component: SubscriptionManagementComponent, data: { permission: 'Pages.Administration.Tenant.SubscriptionManagement' } },
                    { path: 'invoice/:paymentId', component: InvoiceComponent, data: { permission: 'Pages.Administration.Tenant.SubscriptionManagement' } },
                    { path: 'tenantSettings', component: TenantSettingsComponent, data: { permission: 'Pages.Administration.Tenant.Settings' } },
                    { path: 'hostDashboard', component: HostDashboardComponent, data: { permission: 'Pages.Administration.Host.Dashboard' } },
                    { path: 'demo-ui-components', component: DemoUiComponentsComponent, data: { permission: 'Pages.DemoUiComponents' } },
                    { path: 'install', component: InstallComponent },
                    { path: 'ui-customization', component: UiCustomizationComponent },
                    { path: 'authrization', component: AccessTokenComponent, data: { permission: 'Pages.Authrization' } },
                    { path: 'client', component: ApiClientComponent, data: { permission: 'Pages.Administration.Developer.ApiClients'} },
                    { path: 'test-time', component: TestTimeComponent }, 
                    {
                        path: 'account-types', component: AccountTypesComponent,
                        data: {
                            permission: PermissionName.host.client.accountType.get
                        }
                    },
                    {
                        path: 'currencies', component: CurrenciesComponent,
                        data: {
                            permission: PermissionName.host.client.currency.get
                        }
                    },
                    {
                        path: 'item-types', component: ItemTypesComponent,
                        data: {
                            permission: PermissionName.host.client.currency.get
                        }
                    },
                    {
                        path: 'payment-method', component: PaymentMethodBaseComponent,
                        data: {
                            permission: PermissionName.host.client.paymentMethod.page
                        }
                    },
                    {
                        path: 'calculation-schedule',
                        component: CalculationScheduleComponent,
                        data: { permission: PermissionName.host.client.calculationSchedule.execute },                       
                    },
                    {
                        path: 'batchno-formula',
                        component: BatchnoFormulaComponent,
                        data: { permission: PermissionName.host.client.batchNoFormula.page },
                    },
                    {
                        path: 'format-setting', component: FormatSettingsComponent,
                        data: {
                            permission: PermissionName.host.client.format.get
                        }
                    },
                    {
                        path: 'promotion-campaign', component: PromotionCampaignTabComponent,
                        data: {
                            permission: PermissionName.host.client.packagePromotion.page
                        }
                    },
                    {
                        path: 'package', component: PackageFeatureTabComponent,
                        data: {
                            permission: PermissionName.host.client.package.page
                        }
                    },
                    {
                        path: 'referral', component: ReferralComponent,
                        data: {
                            permission: PermissionName.host.client.referral.get
                        }
                    },
                ]
            }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class AdminRoutingModule {

    constructor(
        private router: Router
    ) {
        router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) {
                window.scroll(0, 0);
            }
        });
    }
}
