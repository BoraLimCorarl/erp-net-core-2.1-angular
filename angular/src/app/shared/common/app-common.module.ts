import { AbpModule } from '@abp/abp.module';
import * as ngCommon from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppLocalizationService } from '@app/shared/common/localization/app-localization.service';
import { AppNavigationService } from '@app/shared/layout/nav/app-navigation.service';
import { CommonModule } from '@shared/common/common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { BsDatepickerModule, ModalModule } from 'ngx-bootstrap';
import { PaginatorModule } from 'primeng/primeng';
import { TableModule } from 'primeng/table';
import { AppAuthService } from './auth/app-auth.service';
import { AppRouteGuard } from './auth/auth-route-guard';
import { CommonLookupModalComponent } from './lookup/common-lookup-modal.component';
import { DateRangePickerInitialValueSetterDirective } from './timing/date-range-picker-initial-value.directive';
import { DatePickerInitialValueSetterDirective } from './timing/date-picker-initial-value.directive';
import { DateTimeService } from './timing/date-time.service';
import { TimeZoneComboComponent } from './timing/timezone-combo.component';
import { FileUploadModule } from 'ng2-file-upload';

import { FooterModalComponent } from './footer-header-modal/footer-modal.component';
import { FooterSaveComponent } from './footer-header-modal/footer.component';
import { HeaderModalComponent } from './footer-header-modal/header-modal.component';
import { ConfirmPopupComponent } from './custom/confirm-popup.component';
import { LocationComboComponent } from '@app/main/shared/location-combo.component';
import { NgSelectModule } from '@ng-select/ng-select'; // Ref: https://github.com/ng-select/ng-select
import { CacheService } from '@app/main/shared/cache.service';
import { UserGroupComboComponent } from '@app/main/shared/user-group-component ';
import { VendorTypeComboComponent } from '../../main/shared/vendor-type-combo.component';
import { CustomerTypeComboComponent } from '../../main/shared/customer-type-combo.component';
import {PanelMenuModule} from 'primeng/panelmenu';
import { ConfirmDeativatePopupComponent } from './custom/confirm-deativate-popup.component';
import { CorarlDatePickerComponent } from '@app/main/shared/date-picker.component';
import { MessageConfirmComponent } from '@app/main/locations/message-confirm/message-confirm.component';
import { InventoryTransactionTypeComboComponent } from '@app/main/shared/inventory-transaction-type-combo.component';
import { TransactionTypeComboComponent } from '@app/main/shared/transaction-type-combo.component';

@NgModule({
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        ModalModule.forRoot(),
        UtilsModule,
        AbpModule,
        CommonModule,
        TableModule,
        PanelMenuModule,
        PaginatorModule,
        NgSelectModule,
        BsDatepickerModule.forRoot(),
        FileUploadModule
    ],
    declarations: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        DateRangePickerInitialValueSetterDirective,
        DatePickerInitialValueSetterDirective,
        FooterModalComponent,
        HeaderModalComponent,
        FooterSaveComponent,
        ConfirmPopupComponent,
        ConfirmDeativatePopupComponent,
        LocationComboComponent,
        UserGroupComboComponent,
        VendorTypeComboComponent,
        CustomerTypeComboComponent,
        CorarlDatePickerComponent,
        MessageConfirmComponent,       
        TransactionTypeComboComponent
        
    ],
    exports: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        DateRangePickerInitialValueSetterDirective,
        DatePickerInitialValueSetterDirective,
        FooterModalComponent,
        HeaderModalComponent,
        FooterSaveComponent,
        ConfirmPopupComponent,
        ConfirmDeativatePopupComponent,
        LocationComboComponent,
        UserGroupComboComponent,
        VendorTypeComboComponent,
        CustomerTypeComboComponent,
        CorarlDatePickerComponent,
        BsDatepickerModule,
        MessageConfirmComponent,
        FileUploadModule,    
        TransactionTypeComboComponent
    ],
    providers: [
        DateTimeService,
        AppLocalizationService,
        AppNavigationService,
        CacheService
    ],
    entryComponents: [
    ]
})
export class AppCommonModule {
    static forRoot(): ModuleWithProviders {
        return {
            ngModule: AppCommonModule,
            providers: [
                AppAuthService,
                AppRouteGuard
            ]
        };
    }
}
