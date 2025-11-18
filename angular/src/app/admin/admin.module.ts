import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { AddMemberModalComponent } from 'app/admin/organization-units/add-member-modal.component';
import { FileUploadModule } from 'ng2-file-upload';
import { ModalModule, PopoverModule, TabsModule, TooltipModule, BsDropdownModule, TimepickerModule } from 'ngx-bootstrap';
import { BsDatepickerModule, BsDatepickerConfig, BsDaterangepickerConfig, BsLocaleService } from 'ngx-bootstrap/datepicker';
import { AutoCompleteModule, EditorModule, FileUploadModule as PrimeNgFileUploadModule, InputMaskModule, PaginatorModule } from 'primeng/primeng';
import { TableModule } from 'primeng/table';
import { TreeModule } from 'primeng/tree';
import { DragDropModule } from 'primeng/dragdrop';
import { TreeDragDropService } from 'primeng/api';
import { ContextMenuModule } from 'primeng/contextmenu';
import { AdminRoutingModule } from './admin-routing.module';
import { AuditLogDetailModalComponent } from './audit-logs/audit-log-detail-modal.component';
import { AuditLogsComponent } from './audit-logs/audit-logs.component';
import { EntityChangeDetailModalComponent } from './audit-logs/entity-change-detail-modal.component';
import { HostDashboardComponent } from './dashboard/host-dashboard.component';
import { DemoUiComponentsComponent } from './demo-ui-components/demo-ui-components.component';
import { DemoUiDateTimeComponent } from './demo-ui-components/demo-ui-date-time.component';
import { DemoUiEditorComponent } from './demo-ui-components/demo-ui-editor.component';
import { DemoUiFileUploadComponent } from './demo-ui-components/demo-ui-file-upload.component';
import { DemoUiInputMaskComponent } from './demo-ui-components/demo-ui-input-mask.component';
import { DemoUiSelectionComponent } from './demo-ui-components/demo-ui-selection.component';
import { CreateOrEditEditionModalComponent } from './editions/create-or-edit-edition-modal.component';
import { EditionsComponent } from './editions/editions.component';
import { InstallComponent } from './install/install.component';
import { CreateOrEditLanguageModalComponent } from './languages/create-or-edit-language-modal.component';
import { EditTextModalComponent } from './languages/edit-text-modal.component';
import { LanguageTextsComponent } from './languages/language-texts.component';
import { LanguagesComponent } from './languages/languages.component';
import { MaintenanceComponent } from './maintenance/maintenance.component';
import { CreateOrEditUnitModalComponent } from './organization-units/create-or-edit-unit-modal.component';
import { OrganizationTreeComponent } from './organization-units/organization-tree.component';
import { OrganizationUnitMembersComponent } from './organization-units/organization-unit-members.component';
import { OrganizationUnitsComponent } from './organization-units/organization-units.component';
import { CreateOrEditRoleModalComponent } from './roles/create-or-edit-role-modal.component';
import { RolesComponent } from './roles/roles.component';
import { HostSettingsComponent } from './settings/host-settings.component';
import { TenantSettingsComponent } from './settings/tenant-settings.component';
import { EditionComboComponent } from './shared/edition-combo.component';
import { FeatureTreeComponent } from './shared/feature-tree.component';
import { OrganizationUnitsTreeComponent } from './shared/organization-unit-tree.component';
import { PermissionComboComponent } from './shared/permission-combo.component';
import { PermissionTreeComponent } from './shared/permission-tree.component';
import { RoleComboComponent } from './shared/role-combo.component';
import { InvoiceComponent } from './subscription-management/invoice/invoice.component';
import { SubscriptionManagementComponent } from './subscription-management/subscription-management.component';
import { CreateTenantModalComponent } from './tenants/create-tenant-modal.component';
import { EditTenantModalComponent } from './tenants/edit-tenant-modal.component';
import { TenantFeaturesModalComponent } from './tenants/tenant-features-modal.component';
import { TenantsComponent } from './tenants/tenants.component';
import { UiCustomizationComponent } from './ui-customization/ui-customization.component';
import { CreateOrEditUserModalComponent } from './users/create-or-edit-user-modal.component';
import { EditUserPermissionsModalComponent } from './users/edit-user-permissions-modal.component';
import { ImpersonationService } from './users/impersonation.service';
import { UsersComponent } from './users/users.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { CountoModule } from 'angular2-counto';
import { TextMaskModule } from 'angular2-text-mask';
import { ImageCropperModule } from 'ngx-image-cropper';
import { ItemTypesComponent } from '@app/admin/item-types/item-types.component';
import { AccountTypesComponent } from '@app/admin/account-types/account-types.component';
import { CurrenciesComponent } from '@app/admin/currencies/currencies.component';
import { FormatSettingsComponent } from '@app/admin/format-settings/format-settings.component';
import { CreateAccountTypeModalComponent } from '@app/admin/account-types/create-account-type-modal.component';
import { EditAccountTypeModalComponent } from '@app/admin/account-types/edit-account-type-modal.component';
import { ImportExcelTypeOfAccountComponent } from '@app/admin/account-types/import-excel.component';
import { PaymentMethodBaseComponent } from './payment-method-base/payment-method-base.component';
import { CreatePaymentMethodBaseModalComponent } from './payment-method-base/create-payment-method-base-modal.component';
import { EditPaymentMethodBaseModalComponent } from './payment-method-base/edit-payment-method-base-modal.component';
import { NgSelectModule } from '../../../node_modules/@ng-select/ng-select';
import { CalculationScheduleComponent } from './calculation-schedules/calculation-schedule.component';
import { CreateScheduleModalComponent } from './calculation-schedules/create-schedule-modal.component';
import { EditScheduleModalComponent } from './calculation-schedules/edit-schedule-modal.component';
import {PanelMenuModule} from 'primeng/panelmenu';
import { BatchnoFormulaComponent } from './batchno-formula/batchno-formula.component';
import { CreateBatchnoFormulaComponent } from './batchno-formula/create-batchno-formula/create-batchno-formula.component';
import { EditBatchnoFormulaComponent } from './batchno-formula/edit-batchno-formula/edit-batchno-formula.component';
import { RenewSubscriptionComponent } from './tenants/renew-subscription/renew-subscription.component';
import { MessageConfirmComponent } from '@app/main/locations/message-confirm/message-confirm.component';
import { TenantComboComponent } from './shared/tenant-combo.component';
import { RecaptchaModule } from 'ng-recaptcha';
import { AccessTokenComponent } from './access-token/access-token.component';
import { TenantTabComponent } from './tenants/tenant-tab/tenant-tab.component';
import { CustomerSignUpComponent } from './tenants/customer-sign-up/customer-sign-up.component';
import { CreateCustomerSignUpComponent } from './tenants/customer-sign-up/create-customer-sign-up.component';
import { Ng2TelInputModule } from 'ng2-tel-input';
import { UpdateCustomerSignUpComponent } from './tenants/customer-sign-up/update-customer-sign-up.component';
import { LinkTenantComponent } from './tenants/customer-sign-up/link-tenant.component.component';
import { ApiClientComponent } from './api-clients/api-client.component';
import { CreateApiClientComponent } from './api-clients/create-api-client.component';
import { UpdateApiClientComponent } from './api-clients/update-api-client.component';
import { TenantApiClientComboComponent } from './shared/tenant-api-client-combo.component';
import { PackagePromotionComponent } from './package-promotion/package-promotion.component';
import { CreatePackagePromotionModalComponent } from './package-promotion/create-package-promotion-modal.component';
import { EditPackagePromotionModalComponent } from './package-promotion/edit-package-promotion-modal.component';
import { FeatureComponent } from './package/feature.component';
import { CreateFeatureModalComponent } from './package/create-feature-modal.component';
import { EditFeatureModalComponent } from './package/edit-feature-modal.component';
import { SelectFeatureModalComponent } from './package/select-feature-modal.component';
import { SelectEditionModalComponent } from './package/select-edition-modal.component';
import { PackageFeatureTabComponent } from './package/package-feature-tab/package-feature-tab.component';
import { CreatePackageComponent } from './package/create-package.component';
import { EditPackageComponent } from './package/edit-package.component';
import { PackageComponent } from './package/package.component';
import { PromotionCampaignComponent } from './package-promotion/promotion-campaign.component';
import { PromotionCampaignTabComponent } from './package-promotion/promotion-campaign-tab/promotion-campaign-tab.component';
import { PromotionComboComponent } from './shared/promotion-combo.component';
import { PromotionCampaignComboComponent } from './shared/promotion-campaign-combo.component';
import { CreatePromotionCampainModalComponent } from './package-promotion/create-promotion-campain-modal.component';
import { EditPromotionCampainModalComponent } from './package-promotion/edit-promotion-campain-modal.component';
import { ViewPromotionCampainModalComponent } from './package-promotion/view-promotion-campain-modal.component';
import { ImportExcelFeatureComponent } from './package/import-excel.component';
import { PackageComboComponent } from './shared/package-combo.component';
import { SubScriptionHistoryComponent } from './tenants/subscription-history/subscription-history.component';
import { TestTimeComponent } from './test-time/test-time.component';
import { CampaignTypeComboComponent } from './shared/campaign-type-combo.component';
import { ReferralComponent } from './referrals/referral.component';
import { CreateReferralComponent } from './referrals/create-referral.component';
import { UpdateReferralComponent } from './referrals/update-referral.component';
import { ViewReferralComponent } from './referrals/view-referral.component';
import { ReferralComboComponent } from './shared/referral-combo.component';
import { SignUpStatusComboComponent } from './shared/signUp-status-combo.component';
//NgxBootstrapDatePickerConfigService.registerNgxBootstrapDatePickerLocales();

@NgModule({
    imports: [
        FormsModule,
        ReactiveFormsModule,
        CommonModule,
        FileUploadModule,
        ModalModule.forRoot(),
        TabsModule.forRoot(),
        TooltipModule.forRoot(),
        PopoverModule.forRoot(),
        BsDropdownModule.forRoot(),
       // BsDatepickerModule.forRoot(),
        AdminRoutingModule,
        UtilsModule,
        AppCommonModule,
        TableModule,
        PanelMenuModule,
        TreeModule,
        DragDropModule,
        ContextMenuModule,
        PaginatorModule,
        PrimeNgFileUploadModule,
        AutoCompleteModule,
        EditorModule,
        InputMaskModule,
        NgxChartsModule,
        CountoModule,
        TextMaskModule,
        ImageCropperModule,
        NgSelectModule,
        TimepickerModule.forRoot(),
        RecaptchaModule.forRoot(),
        Ng2TelInputModule,
        
    ],
    declarations: [
        UsersComponent,
        PermissionComboComponent,
        RoleComboComponent,
        CreateOrEditUserModalComponent,
        EditUserPermissionsModalComponent,
        PermissionTreeComponent,
        FeatureTreeComponent,
        OrganizationUnitsTreeComponent,
        RolesComponent,
        CreateOrEditRoleModalComponent,
        AuditLogsComponent,
        AuditLogDetailModalComponent,
        EntityChangeDetailModalComponent,
        HostSettingsComponent,
        InstallComponent,
        MaintenanceComponent,
        EditionsComponent,
        CreateOrEditEditionModalComponent,
        LanguagesComponent,
        LanguageTextsComponent,
        CreateOrEditLanguageModalComponent,
        TenantsComponent,
        TenantTabComponent,
        CreateTenantModalComponent,
        EditTenantModalComponent,
        TenantFeaturesModalComponent,
        CreateOrEditLanguageModalComponent,
        EditTextModalComponent,
        OrganizationUnitsComponent,
        OrganizationTreeComponent,
        OrganizationUnitMembersComponent,
        CreateOrEditUnitModalComponent,
        TenantSettingsComponent,
        HostDashboardComponent,
        EditionComboComponent,
        InvoiceComponent,
        SubscriptionManagementComponent,
        AddMemberModalComponent,
        DemoUiComponentsComponent,
        DemoUiDateTimeComponent,
        DemoUiSelectionComponent,
        DemoUiFileUploadComponent,
        DemoUiInputMaskComponent,
        DemoUiEditorComponent,
        UiCustomizationComponent,
        ItemTypesComponent,
        AccountTypesComponent,
        CurrenciesComponent,
        FormatSettingsComponent,
        CreateAccountTypeModalComponent,
        EditAccountTypeModalComponent,
        ImportExcelTypeOfAccountComponent,
        PaymentMethodBaseComponent,
        CreatePaymentMethodBaseModalComponent,
        EditPaymentMethodBaseModalComponent,        
        CalculationScheduleComponent,
        CreateScheduleModalComponent,
        EditScheduleModalComponent,
        BatchnoFormulaComponent,
        CreateBatchnoFormulaComponent,
        EditBatchnoFormulaComponent,
        RenewSubscriptionComponent,
        TenantComboComponent,
        TenantApiClientComboComponent,
        AccessTokenComponent,
        CustomerSignUpComponent,
        CreateCustomerSignUpComponent,
        CreateReferralComponent,
        UpdateReferralComponent,
        ViewReferralComponent,
        UpdateCustomerSignUpComponent,
        LinkTenantComponent,
        ApiClientComponent,
        CreateApiClientComponent,
        UpdateApiClientComponent,
        
        AccessTokenComponent,
        PackagePromotionComponent,
        CreatePackagePromotionModalComponent,
        EditPackagePromotionModalComponent,
        FeatureComponent,
        CreateFeatureModalComponent,
        EditFeatureModalComponent,
        SelectFeatureModalComponent,
        PackageFeatureTabComponent,
        CreatePackageComponent,
        EditPackageComponent,
        PackageComponent,
        PromotionCampaignComponent,
        PromotionCampaignTabComponent,
        SelectEditionModalComponent,
        PromotionComboComponent,
        PromotionCampaignComboComponent,
        CreatePromotionCampainModalComponent,
        EditPromotionCampainModalComponent,
        ViewPromotionCampainModalComponent,
        PromotionComboComponent,
        ImportExcelFeatureComponent,
        PackageComboComponent,
        SubScriptionHistoryComponent,
        TestTimeComponent,
        CampaignTypeComboComponent,
        ReferralComponent,
        ReferralComboComponent,
        SignUpStatusComboComponent
    ],
    entryComponents: [
        CreateScheduleModalComponent,
        EditScheduleModalComponent,
        RenewSubscriptionComponent,
        MessageConfirmComponent,
        CreateCustomerSignUpComponent,
        CreateReferralComponent,
        UpdateReferralComponent,
        ViewReferralComponent,
        UpdateCustomerSignUpComponent,
        LinkTenantComponent,
        CreateApiClientComponent,
        UpdateApiClientComponent,
        CreatePackagePromotionModalComponent,
        EditPackagePromotionModalComponent,
        CreateFeatureModalComponent,
        EditFeatureModalComponent,
        SelectFeatureModalComponent,
        CreatePackageComponent,
        EditPackageComponent,
        SelectEditionModalComponent,
        CreatePromotionCampainModalComponent,
        EditPromotionCampainModalComponent,
        ViewPromotionCampainModalComponent
    ],
    exports: [
        AddMemberModalComponent,
    ],
    providers: [
        ImpersonationService,
        TreeDragDropService
        // do not use this from ngx-bootstrap it not support kh need to get from angular core instead 
        //{ provide: BsDatepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerConfig },
        //{ provide: BsDaterangepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDaterangepickerConfig },
        //{ provide: BsLocaleService, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerLocale }
    ]
})
export class AdminModule { }
