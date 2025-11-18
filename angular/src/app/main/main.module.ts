/// <reference path="../../polyfills.ts" />
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { CountoModule } from 'angular2-counto';
import { ModalModule, TabsModule, TooltipModule, BsDropdownModule, TimepickerModule, PopoverModule } from 'ngx-bootstrap';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MainRoutingModule } from './main-routing.module';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { NgxMaskModule } from 'ngx-mask'; // Ref: https://github.com/JsDaddy/ngx-mask
import {
    AutoCompleteModule, EditorModule, FileUploadModule as PrimeNgFileUploadModule,
    InputMaskModule, PaginatorModule, CarouselModule, OverlayPanelModule, SidebarModule
} from 'primeng/primeng';
import { TableModule } from 'primeng/table';
import { OrganizationChartModule } from 'primeng/organizationchart';
import { TreeModule } from 'primeng/tree';

import { AngularEditorModule } from '@kolkov/angular-editor';

import { Ng2TelInputModule } from 'ng2-tel-input'; // Ref: https://github.com/gauravsoni119/ng2-tel-input
import { NguCarouselModule } from '@ngu/carousel';​​ // Ref: https://github.com/sheikalthaf/ngu-carousel
import 'hammerjs';
import { NgPipesModule } from 'ngx-pipes'; // ref => https://github.com/danrevah/ngx-pipes
import { BsDatepickerModule, BsDatepickerConfig, BsDaterangepickerConfig, BsLocaleService } from 'ngx-bootstrap/datepicker';
import { NgxBootstrapDatePickerConfigService } from 'assets/ngx-bootstrap/ngx-bootstrap-datepicker-config.service';
import { ChartOfAccountComponent } from '@app/main/chart-of-account/search.component';
import { CustomFormsModule } from 'ng2-validation'; 
// Start Share Component
import { NgInit } from './shared/main.directive';
import { PdfJsViewerModule } from 'ng2-pdfjs-viewer'; // <-- https://github.com/intbot/ng2-pdfjs-viewer

import { TextMaskModule } from 'angular2-text-mask'; // => https://github.com/text-mask/text-mask/tree/master/angular2#readme
import { TaxComboComponent } from './shared/tax-combo.component';
import { AccountTypeComboComponent } from './shared/account-type-combo.component';
import { ChartAccountComboComponent } from './shared/chart-account-combo.component';
import { ItemPropertyComboComponent } from './shared/item-property-combo.component';
import { ItemComboComponent } from './shared/item-combo.component';
import { FilterSactionComponent } from '@app/main/shared/filter-saction.component';
import { ItemMultiSelectComboComponent } from './shared/item-multi-select-combo.component';
import { ItemTypeComboComponent } from './shared/item-type-combo.component';
import { CountryComboComponent } from './shared/country-combo.component';
import { VendorComboComponent } from './shared/vendor-combo.component';
import { CurrencyComboComponent } from './shared/currency-combo.component';
import { ClassComboComponent } from './shared/class-combo.component';
import { PurchaseOrderComboComponent } from './shared/purchase-order-combo.component';
import { ItemReceiptComboComponent } from './shared/item-receipt-combo.component';
import { BillComboComponent } from './shared/bill-combo.component';
import { JournalStatusComboComponent } from './shared/journal-status-combo.component';
import { JournalTypeComboComponent } from './shared/journal-type-combo.component';
import { JournalColorStatusComponent } from './shared/journal-color-status.component';
import { ReceiveColorStatusComponent } from './shared/receive-color-status.component';
import { VendorCreditShipStatusComponent } from './shared/vendor-credit-ship-status.component';
import { PaidColorStatusComponent } from './shared/paid-color-status.component';
import { PaidStatusComboComponent } from './shared/paid-status-combo.component';
import { VendorCreditComboComponent } from './shared/vendor-credit-combo.component';
import { PayBillStatusTypeComponent } from './shared/pay-bill-status-type.component';
import { CacheService } from '@app/main/shared/cache.service';
import { CustomerCreditComboComponent } from '@app/main/shared/customer-credit-combo.component';
import { ItemIssueComboComponent } from '@app/main/shared/item-issue-combo .component';
import { CorarlDatePickerComponent } from '@app/main/shared/date-picker.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { InvoiceComboComponent } from '@app/main/shared/invoice-combo.component';
import { TransferColorStatusComponent } from '@app/main/shared/transfer-color-status.component';
import { CountriesListService } from '@app/main/shared/countries-list.service';
import { NumberFilterPipe, CurrencyFormatterDirective, CostFormatPipe } from '@app/main/pipe/number-filter.pipe';
import { EditAccountModalComponent } from '@app/main/chart-of-account/edit-account-modal.component';
import { CreateAccountModalComponent } from '@app/main/chart-of-account/create-account-modal.component';

import { CompanyProfileComponent } from '@app/main/company-profile/company-profile.component';
import { EditComponent as EditCompanyProfileComponent } from '@app/main/company-profile/edit/edit.component';
import { ItemsComponent } from '@app/main/items/items.component';
import { CreateItemModalComponent } from '@app/main/items/create-modal.component';
import { ViewItemModalComponent } from '@app/main/items/view-modal.component';
import { EditItemModalComponent } from '@app/main/items/edit-modal.component';
import { TaxsComponent } from '@app/main/taxs/taxs.component';
import { EditTaxModalComponent } from '@app/main/taxs/edit-tax-modal.component';
import { CreateTaxModalComponent } from '@app/main/taxs/create-tax-modal.component';
import { ClassComponent } from '@app/main/class/class.component';
import { CreateClassModalComponent } from '@app/main/class/create-class-modal.component';
import { EditClassModalComponent } from '@app/main/class/edit-class-modal.component';
import { LocationsComponent } from '@app/main/locations/locations.component';
import { CreateLocationModalComponent } from '@app/main/locations/create-location-modal.component';
import { EditLocationModalComponent } from '@app/main/locations/edit-location-modal.component';
import { CreateVendorModalComponent } from '@app/main/vendors/create-modal.component';
import { VendorsComponent } from '@app/main/vendors/vendors.component';
import { EditVendorModalComponent } from '@app/main/vendors/edit-modal.component';
import { ViewVendorModalComponent } from '@app/main/vendors/view-modal.component';
import { ItemPropertiesComponent } from '@app/main/item-properties/item-properties.component';
import { CreateItemPropertyModalComponent } from '@app/main/item-properties/create-modal.component';
import { EditItemPropertyModalComponent } from '@app/main/item-properties/edit-modal.component';
// End Share Component
import { PurchaseOrdersComponent } from '@app/main/purchase-orders/purchase-orders.component';
import { EditComponent as PurchaseOrderEditComponent } from '@app/main/purchase-orders/edit/edit.component';
import { CreateComponent as PurchaseOrderCreateComponent } from '@app/main/purchase-orders/create/create.component';
import { ViewDetailComponent as PurchaseOrderViewDetailComponent } from '@app/main/purchase-orders/view-detail/view-detail.component';
import { EditPopupComponent } from '@app/main/purchase-orders/edit-popup/edit-popup.component';

import { CustomersComponent } from './customers/customers.component';
import { DetailComponent as CustomerDetail } from './customers/detail/detail.component';
import { CreateComponent as CustomerCreate } from './customers/create/create.component';
import { EditCustomerComponent } from './customers/edit/edit.component';
// item-receipt
import { ItemReceiptComponent } from './item-receipt/item-receipt.component';
import { CreateComponent as ItemReceiptCreateComponent } from './item-receipt/create/create.component';
import { EditComponent as ItemReceiptEditComponent } from './item-receipt/edit/edit.component';
import { ViewDetailComponent as ItemReceiptViewDetailComponent } from './item-receipt/view-detail/view-detail.component';
import { ItemReceiptEditItemComponent } from './item-receipt/edit-popup/edit-popup.component';
import { ViewOrderItemComponent } from './item-receipt/view-order-popup/view-order-popup.component';
import { ViewBillItemComponent } from './item-receipt/view-bill-popup/view-bill-popup.component';
import { SaleOrdersComponent } from '@app/main/sale-orders/sale-orders.component';
import { ViewSaleOrderComponent } from '@app/main/sale-orders/view-sale-order/view-sale-order.component';
import { CreateSaleOrderComponent } from '@app/main/sale-orders/create-sale-order/create-sale-order.component';
import { EditSaleOrderComponent } from '@app/main/sale-orders/edit-sale-order/edit-sale-order.component';
import { EditItemPopupComponent } from '@app/main/sale-orders/edit-item-popup/edit-item-popup.component';

import { ItemReceiptAdjustmentsComponent } from './item-receipt-adjustments/item-receipt-adjustments.component';
import { EditComponent as ItemReceiptAdjustmentEditComponent } from './item-receipt-adjustments/edit/edit.component';
import { CreateComponent as ItemReceiptAdjustmentCreateComponent } from './item-receipt-adjustments/create/create.component';

import { ItemReceiptTransfersComponent } from './item-receipt-transfers/item-receipt-transfers.component';
import { CreateItemReceiptTransferComponent } from './item-receipt-transfers/create-item-receipt-transfer/create-item-receipt-transfer.component';
import { EditItemReceiptTransferComponent } from './item-receipt-transfers/edit-item-receipt-transfer/edit-item-receipt-transfer.component';
import { ItemReceiptOthersComponent } from './item-receipt-others/item-receipt-others.component';
import { CreateItemReceiptOthersComponent } from './item-receipt-others/create-item-receipt-others/create-item-receipt-others.component';
import { EditItemReceiptOthersComponent } from './item-receipt-others/edit-item-receipt-others/edit-item-receipt-others.component';

import { ItemReceiptCustomerCreditsComponent } from './item-receipt-customer-credits/item-receipt-customer-credits.component';
import { EditComponent as ItemReceiptCustomerCreditEditComponent } from './item-receipt-customer-credits/edit/edit.component';
import { CreateComponent as ItemReceiptCustomerCreditCreateComponent } from './item-receipt-customer-credits/create/create.component';
import { ViewCustomerCreditPopupComponent } from './item-receipt-customer-credits/view-customer-credit-popup/view-customer-credit-popup.component';
import { TransferOrdersComponent } from '@app/main/transfer-orders/transfer-orders.component';
import { CreateComponent as CreateTransferOrdersComponent } from './transfer-orders/create/create.component';
import { EditComponent as EditTransferOrdersComponent } from './transfer-orders/edit/edit.component';
import { ViewDetailComponent as ViewTransferOrdersComponent } from './transfer-orders/view-detail/view-detail.component';
import { TransferOrderPopupComponent } from '@app/main/item-issue-transfers/transfer-order-popup/popup.component';
import { ViewSaleOrderPopupComponent } from '@app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ViewItemIssueComponent } from '@app/main/invoice/view-item-issue/view-item-issue.component';
import { ItemIssuesComponent } from '@app/main/item-issues/item-issues.component';
import { CreateItemissueComponent } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { EditItemissueComponent } from '@app/main/item-issues/edit-itemissue/edit-itemissue.component';
import { ViewItemissueComponent } from '@app/main/item-issues/view-itemissue/view-itemissue.component';
import { ViewInvoicePopupComponent } from '@app/main/item-issues/view-invoice-popup/view-invoice-popup.component';
import { InvoiceEditItemPopupComponent } from '@app/main/invoice/edit-item-popup/edit-item-popup.component';
import { EditItemissuePopupComponent } from '@app/main/item-issues/edit-itemissue-popup/edit-itemissue-popup.component';
// bill
import { BillComponent } from './bill/bill.component';
import { CreateComponent as BillCreateComponent } from './bill/create/create.component';
import { EditComponent as BillEditComponent } from './bill/edit/edit.component';
import { BillEditItemComponent } from './bill/edit-popup/bill-item-edit-popup.component';
import { ViewDetailComponent as BillViewDetailComponent } from './bill/view-detail/view-detail.component';
import { ViewItemReceiptComponent } from './bill/view-receipt-popup/view-receipt-popup.component';

import { ItemIssueTransfersComponent } from '@app/main/item-issue-transfers/item-issue-transfers.component';
import { CreateItemIssueTransferComponent } from '@app/main/item-issue-transfers/create-item-issue-transfer/create-item-issue-transfer.component';
import { EditItemIssueTransferComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer/edit-item-issue-transfer.component';
import { EditItemIssueTransferPopupComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer-popup/edit-item-issue-transfer-popup.component';


// vendor credit
import { VendorCreditsComponent } from './vendor-credits/vendor-credits.component';
import { CreateComponent as VendorCreditCreateComponent } from './vendor-credits/create/create.component';
import { EditComponent as VendorCreditEditComponent } from './vendor-credits/edit/edit.component';
import { VendorCreditEditItemComponent } from './vendor-credits/edit-popup/vendor-credit-item-edit-popup.component';

import { PayBillComponent } from './pay-bills/pay-bill.component';
import { CreatePayBillsComponent } from './pay-bills/create-pay-bills/create-pay-bills.component';
import { EditPayBillsComponent } from './pay-bills/edit-pay-bills/edit-pay-bills.component';
import { ViewDetailPayBillsComponent } from './pay-bills/view-detail-pay-bills/view-detail-pay-bills.component';
// include journal
import { JournalComponent } from './journal/journal.component';
import { CreateComponent as JournalCreateComponent } from './journal/create/create.component';
import { EditComponent as JournalEditComponent } from './journal/edit/edit.component';
import { ViewDetailComponent as JournalViewDetailComponent } from './journal/view-detail/view-detail.component';
//report
import { ReportJournalComponent } from './report-journal/report-journal.component';
import { ReportInventoryComponent } from './report-inventory/report-inventory.component';
import { BalanceSheetComponent } from './report-balance-sheet/balance-sheet.component';
import { ProfitLossComponent } from './report-profit-loss/profit-loss.component';
import { BankTransactionsComponent } from '@app/main/bank-transactions/bank-transactions.component';
import { InventoryTransactionComponent } from './inventory-transactions/inventory-transaction.component';

import { ItemIssueOthersComponent } from '@app/main/item-issue-others/item-issue-others.component';
import { CreateItemIssueOtherComponent } from '@app/main/item-issue-others/create-item-issue-other/create-item-issue-other.component';
import { UpdateItemIssueOtherComponent } from '@app/main/item-issue-others/update-item-issue-other/update-item-issue-other.component';
import { ItemIssueAdjustmentsComponent } from '@app/main/item-issue-adjustments/item-issue-adjustments.component';
import { CreateItemIssueAdjustmentComponent } from '@app/main/item-issue-adjustments/create-item-issue-adjustment/create-item-issue-adjustment.component';
import { EditItemIssueAdjustmentComponent } from '@app/main/item-issue-adjustments/edit-item-issue-adjustment/edit-item-issue-adjustment.component';
import { ItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/item-issue-vendor-credits.component';
import { ItemIssueVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/edit-item-popup/edit-item-popup.component';
import { CreateComponent as CreateItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/create/create.component';
import { EditComponent as EditItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/edit/edit.component';
import { ViewVendorCreditPopupComponent } from '@app/main/item-issue-vendor-credits/view-vendor-credit-popup/view-vendor-credit-popup.component';
import { ViewInvoiceComponent } from '@app/main/invoice/view-invoice/view-invoice.component';
import { CreateInvoiceComponent } from '@app/main/invoice/create-invoice/create-invoice.component';
import { EditInvoiceComponent } from '@app/main/invoice/edit-invoice/edit-invoice.component';
import { InvoiceSaleOrderComponent } from '@app/main/invoice/invoice.component';
import { CustomerCreditsComponent } from '@app/main/customer-credits/customer-credits.component';
import { CustomerCreditCreateComponent } from '@app/main/customer-credits/create/create.component';
import { CustomerCreditEditComponent } from '@app/main/customer-credits/edit/edit.component';
import { CustomerCreditEditPopupComponent } from '@app/main/customer-credits/edit-popup/customer-credit-edit-popup.component';
import { ReceivePaymentComponent } from '@app/main/receive-payment/receive-payment.component';
import { CreateReceivePaymentComponent } from '@app/main/receive-payment/create-receive-payment/create-receive-payment.component';
import { EditReceivePaymentComponent } from '@app/main/receive-payment/edit-receive-payment/edit-receive-payment.component';
import { ViewReceivePaymentComponent } from '@app/main/receive-payment/view-receive-payment/view-receive-payment.component';
import { SaleOrderComboComponent } from '@app/main/shared/sale-order-combo.component';
import { PhysicalCountComponent } from '@app/main/physical-counts/physical-count.component';
import { CreatePhysicalCountComponent } from '@app/main/physical-counts/create/create.component';
import { EditPhysicalCountComponent } from '@app/main/physical-counts/edit/edit.component';
import { ViewDetailPhysicalCountComponent } from '@app/main/physical-counts/view-detail/view-detail.component';
import { ClosePeriodsComponent } from './close-periods/close-periods.component';
import { CreateClosePeriodComponent } from './close-periods/create-close-period/create-close-period.component';
import { CreateDepositComponent } from '@app/main/deposits/create/create.component';
import { UpdateDepositComponent } from '@app/main/deposits/update/update.component';
import { DepositViewDetailComponent } from '@app/main/deposits/deposit.component';
import { WithdrawsComponent } from './withdraws/withdraws.component';
import { CreateWithdrawComponent } from './withdraws/create-withdraw/create-withdraw.component';
import { UpdateWithdrawComponent } from './withdraws/update-withdraw/update-withdraw.component';
import { BankTransfersComponent } from './bank-transfers/bank-transfers.component';
import { CreateBankTransferComponent } from './bank-transfers/create/create.component';
import { UpdateBankTransferComponent } from './bank-transfers/update/update.component';
import { ViewDetailBankTransferComponent } from './bank-transfers/view-detail/view-detail.component';
import { ImportExcelChartOfAccountComponent } from '@app/main/chart-of-account/import-excel.component';
import { ImportExcelItemComponent } from '@app/main/items/import-excel.component';
import { RoundDigitComboComponent } from '@app/main/shared/round-digit-combo.component';
import { ReportsComponent } from './reports/reports.component';
import { SaveTemplateComponent } from './reports/save-template/save-template.component';
import { ReportPurchasingComponent } from './report-purchasing/report-purchasing.component';
import { ReportSaleinvoiceComponent } from './report-saleinvoice/report-saleinvoice.component';
import { POSPaymentComponent } from './point-of-sales/pos-payment/pos-payment.component';

//NgxBootstrapDatePickerConfigService.registerNgxBootstrapDatePickerLocales();


import { registerLocaleData } from '@angular/common';
import localKh from '@angular/common/locales/km';
import localExKh from '@angular/common/locales/extra/km';
import { CreateProductOrderComponent } from './product-orders/create/create.component';
import { ProductOrdersComponent } from './product-orders/product-orders.component';
import { EditProductOrderComponent } from './product-orders/edit/edit.component';
import { ProductOrderViewDetailComponent } from './product-orders/view-detail/view-detail.component';
import { ProductionOrderEditItemComponent } from './product-orders/edit-popup/edit-popup.component';
import { ItemissueProductionOrderComponent } from './itemissue-production-order/itemissue-production-order.component';
import { CreateItemissueProductionOrderComponent } from './itemissue-production-order/create-itemissue-production-order/create-itemissue-production-order.component';
import { EditItemissueProductionOrderComponent } from './itemissue-production-order/edit-itemissue-production-order/edit-itemissue-production-order.component';
import { EditItemissueProductionOrderPopupComponent } from './itemissue-production-order/edit-itemissue-production-order-popup/edit-itemissue-production-order-popup.component';
import { ProductionOrderPopupComponent } from './itemissue-production-order/production-order-popup/production-order-popup.component';
import { ItemReceiptProductionOrdersComponent } from './item-receipt-production-orders/item-receipt-production-orders.component';
import { CreateItemReceiptProductionOrderComponent } from './item-receipt-production-orders/create-item-receipt-production-order/create-item-receipt-production-order.component';
import { EditItemReceiptProductionOrderComponent } from './item-receipt-production-orders/edit-item-receipt-production-order/edit-item-receipt-production-order.component';
import { ReportInventoryDetailComponent } from './report-inventory-detail/report-inventory-detail.component';
import { JournalStatusComponent } from './shared/journal-status.component';
import { PublishDraftStatusComboComponent } from './shared/publish-draft-status-combo.component';
import { CustomerImportExcelComponent } from './customers/customer-import-excel/customer-import-excel.component';
import { VendorImportExcelComponent } from './vendors/vendor-import-excel/vendor-import-excel.component';
import { ReportLedgerComponent } from './report-ledger/report-ledger.component';
import { ReportSaveTemplateComboComponent } from './shared/save-report-template-combo.component';
import { ReportCustomerAgingComponent } from './report-customer-aging/report-customer-aging.component';
import { ReportCustomerByInvoiceComponent } from './report-customer-by-invoice/report-customer-by-invoice.component';
import { ReportVendorAgingComponent } from './report-vendor-aging/report-vendor-aging.component';
import { ReportVendorByBillComponent } from './report-vendor-by-bill/report-vendor-by-bill.component';
import { RoudingDigitDecimaNumberDirective, HostDirective } from './directive/rouding-digit-decimal-number.directive';
import { ProductionProcessComponent } from './production-process/production-process.component';
import { CreateProductionProcessModalComponent } from './production-process/create-production-process-modal.component';
import { EditProductionProcessModalComponent } from './production-process/edit-production-process-modal.component';
import { ProductionProcessComboComponent } from './shared/production-process-combo.component';
import { ImportExcelPropertyComponent } from '@app/main/items/import-excel-property.component';
import { ImportExcelItemReceipOrderComponent } from '@app/main/inventory-transactions/import-excel.component';
import { ReportInventoryTransactionComponent } from './report-inventory-transaction/report-inventory-transaction.component';
import { PropertyValueComboComponent } from './shared/property-value-combo.component';
import { CustomerTypeComponent } from '@app/main/customer-types/customer-type.component';
import { EditCustomerTypeModalComponent } from '@app/main/customer-types/edit-customer-type-modal.component';
import { CreateCustomertypeModalComponent } from '@app/main/customer-types/create-customer-type-modal.component';
//import { CustomerTypeComboComponent } from '@app/main/shared/customer-type-combo.component';
import { TransactionSaleTypeComponent } from '@app/main/trasaction-sale-types/transaction-sale-type.component';
import { CreateTransactionSaletypeModalComponent } from '@app/main/trasaction-sale-types/create-transaction-sale-type-modal.component';
import { EditTransactionSaleTypeModalComponent } from '@app/main/trasaction-sale-types/edit-transaction-sale-type-modal.component';
import { TransactionSaleTypeComboComponent } from '@app/main/shared/transaction-sale-type-combo.component';
import { UserGroupsComponent } from '@app/main/user-groups/user-groups.component';
import { CreateUserGroupsModalComponent } from '@app/main/user-groups/create-user-groups-modal/create-user-groups-modal.component';
import { EditUserGroupsModalComponent } from '@app/main/user-groups/edit-user-groups-modal/edit-user-groups-modal.component';
import { MemberComboComponent } from '@app/main/shared/member-user-component';
import { LotsComponent } from '@app/main/lots/lots.component';
import { EditLotModalComponent } from '@app/main/lots/edit-lot-modal.component';
import { CreateLotModalComponent } from '@app/main/lots/create-lot-modal.component';
import { LotComboComponent } from '@app/main/shared/lot-combo.component';
import { ReportStockBalanceComponent } from '@app/main/report-stock-balance/report-stock-balance.component';
import { MultiCurrencyComboComponent } from '@app/main/shared/multi-currency-combo .component';
import { ImportExcelBillComponent } from '@app/main/bill/import-excel.component';
import { ImportExcelInvoiceComponent } from '@app/main/invoice/import-excel.component';
import { ImportExcelJournalComponent } from '@app/main/journal/import-excel.component';
import { ImportExcelVendorCreditComponent } from '@app/main/vendor-credits/import-excel.component';
import { ImportExcelCustomerCreditComponent } from '@app/main/customer-credits/import-excel.component';
import { PartnerComboComponent } from './shared/partner-combo.component';
import { ExpensePayBillModalComponent } from './pay-bills/expense-popup/expense-popup.component';
import { VendorTypeComponent } from '@app/main/vendor-types/vendor-type.component';
import { CreatevendorTypeModalComponent } from '@app/main/vendor-types/create-vendor-type-modal.component';
import { EditVendorTypeModalComponent } from '@app/main/vendor-types/edit-vedor-type-modal.component';
//import { VendorTypeComboComponent } from '@app/main/shared/vendor-type-combo.component';
import { ViewItemIssueVendorCreditComponent } from '@app/main/vendor-credits/view-item-issue-vendor-credit-popup/view-item-issue-vendor-credit-popup.component';
import { ViewItemReceiptPurchaseComponent } from '@app/main/vendor-credits/view-receipt-popup/view-receipt-popup.component';
import { ViewItemIssueSaleComponent } from '@app/main/customer-credits/view-item-issue-sale/view-item-issue-sale.component';
import { ViewItemReceiptCustomerCreditComponent } from '@app/main/customer-credits/view-item-receipt-customer-credit-popup/view-item-receipt-customer-credit-popup.component';
import { ItemReceiptCustomerCreditEditItemComponent } from '@app/main/item-receipt-customer-credits/edit-popup/edit-popup.component';
import { ImportExcelItemReceiptAdjustmentComponent } from '@app/main/inventory-transactions/import-excel-itemReceiptAdjustment.component';
import { ImportExcelItemIssueAdjustmentComponent } from '@app/main/inventory-transactions/import-excel-itemIssueAdjustment.component';

import { PrintInvoiceComponent } from '@app/main/invoice/print-invoice/print-invoice.component';
import { CorarlInputNumberComponent } from '@app/main/shared/corarl-input-number.component';
import { SwitchViewIssueComponent } from '@app/main/vendor-credits/switch-view -Issue-vendor-credit/switch-view-issue.component';
import { SwitchViewItemIssueComponent } from '@app/main/item-issue-vendor-credits/switch-view -item-Issue-vendor-credit/switch-view-item-issue.component';
import { SwitchViewReceiptComponent } from '@app/main/customer-credits/switch-view -receipt-customer-credit/switch-view-receipt.component';
import { SwitchViewItemReceiptComponent } from '@app/main/item-receipt-customer-credits/switch-view-item-receipt-customer-credit/switch-view-item-receipt.component';
//import { PrintSaleOrderComponent } from './sale-orders/print-sale-order/print-sale-order.component';
import { PrintSaleOrderComponent } from '@app/main/sale-orders/print-sale-order/print-sale-order.component';
import { LockComponent } from './lock-tansactions/lock.component';
import { UserActivitiesComponent } from './userActivities/user-activities.component';
import { UserActivityTransactionComboComponent } from './shared/user-activity-transaction-component';
import { UserActivityComboComponent } from './shared/user-activities-component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { POSComponent } from './point-of-sales/point-of-sale.component';
import { ViewPopupPointOfSaleComponent } from './point-of-sales/view-popup-point-of-sale/view-popup-point-of-sale.component';
import { EditPopupPointOfSaleComponent } from './point-of-sales/edit-products/edit-production-pos.component';
import { ViewPayComponent } from './point-of-sales/view-pay/view-pay.component';
import { EditPaymentMethodModalComponent } from './payment-methods/edit-payment-method-modal.component';
import { PaymentMethodComponent } from './payment-methods/payment-method.component';
import {ScrollPanelModule} from 'primeng/scrollpanel';
import { NgSelectModule } from '../../../node_modules/@ng-select/ng-select';
import { ItemPriceComponent } from './item-prices/item-price.component';
import { CreateItemPriceModalComponent } from './item-prices/create-price-modal.component';
import { CurrencyExchangeComboComponent } from './shared/currency-exchange-combo.component';
import { ExchangeRateComponent } from './exchange-rates/exchange-rate.component';
import { CreateExchangeRateModalComponent } from './exchange-rates/create-exchange-rate-modal.component';
import { EditExchangeRateModalComponent } from './exchange-rates/edit-exchange-rate-modal.component';
import { EditItemPriceModalComponent } from './item-prices/edit-price-modal.component';
import { SwitchViewItemComponent } from './item-prices/switch-view -item/switch-view-item.component';
import { ReportSaleReturnComponent } from './report-sale-return/report-sale-return.component';
import { ViewPopupUnpaidInvoiceComponent } from './point-of-sales/view-popup-unpaid-invoice/view-popup-unpaid-invoice.component';
import { SelectCustomerComponent } from './point-of-sales/select-customer/select-customer.component';
import { SelectLocationComponent } from './point-of-sales/select-location/select-location.component';
import { CreateCustomerPOSComponent } from './point-of-sales/create-customer/create.component';
import { CustomersPOSComponent } from './point-of-sales/list-customer/customers.component';
import { EditCustomerPOSComponent } from './point-of-sales/edit-customer/edit.component';
import { ReportCashComponent } from './report-cash/report-cash.component';
registerLocaleData(localKh, localExKh);

import { EditPopupItemSaleReturnComponent } from './point-of-sales/edit-item-sale-return/edit-item-sale-return.component';
import { PopUpSaleReturnComponent } from './point-of-sales/popup-list-sale-return/popup-list-sale-return.component';
import { ViewSaleReturnComponent } from './point-of-sales/view-sale-return/view-sale-return.component';
import { AppyCreditComponent } from './point-of-sales/apply-credit/apply-credit.component';
import { SaleReturnComboComponent } from './shared/sale-return-combo.component';
import { RefundComponent } from './point-of-sales/refund/refund.component';
import { NumberInputComponent } from './shared/number-input.component';
import { PopUpSaleReturnUnPaidComponent } from './point-of-sales/popup-list-sale-return-unpaid/popup-list-sale-return-unpaid.component';
import { ReportSaleinvoiceDetailComponent } from './report-saleinvoice-detail/report-saleinvoice-detail.component';
import { PermissionLockComponent } from './lock-tansactions/permission-lock/permission-lock.component';
import { TransactionLockScheduleComponent } from './lock-tansactions/transaction-lock-schedule/transaction-lock-schedule.component';
import { TransactionLockComponent } from './lock-tansactions/transaction-lock/transaction-lock.component';
import { CreatePermissionLockModalComponent } from './lock-tansactions/permission-lock/create-permission-lock-modal.component';
import { EditPermissionLockModalComponent } from './lock-tansactions/permission-lock/edit-permission-lock-modal.component';
import { TransactionLockTypeComboComponent } from './shared/transaction-lock-type-component';
import { LockActionComboComponent } from './shared/lock-action-component';
import { CreateLockScheduleModalComponent } from './lock-tansactions/transaction-lock-schedule/create-lock-schedule-modal.component';
import { EditLockScheduleModalComponent } from './lock-tansactions/transaction-lock-schedule/edit-lock-schedule-modal.component';
import { BillInvoiceSettingModalComponent } from './bill/setting/bill-invoice-setting-modal.component';
import { ReportCashFlowComponent } from './report-cash-flow/report-cash-flow.component';
import { ReportDirectCashFlowComponent } from './report-direct-cash-flow/report-direct-cash-flow.component';
import { CashFlowDetailModalComponent } from './report-cash-flow/cash-flow-detail-popup/cash-flow-detail-popup.component';
import { ReportAssetBalanceComponent } from './report-asset-balance/report-asset-balance.component';
import { ReportAssetItemDetailComponent } from './report-asset-item-detail/report-asset-item-detail.component';
import { EditSaleOrderItemPopupComponent } from './invoice/edit-sale-order-item-popup/edit-sale-order-item-popup.component';
import { EditPurchaseOrderItemPopupComponent } from './bill/edit-purchase-order-item-popup/edit-purchase-order-item-popup.component';
import { ReportPurchaseOrderSummaryComponent } from './report-purchase-order-summary/report-purchase-order-summary.component';
import { ReportSaleOrderSummaryComponent } from './report-sale-order-summary/report-sale-order-summary.component';
import { ReportSaleOrderDetailComponent } from './report-sale-order-detail/report-sale-order-detail.component';
import { ReportSaleOrderByItemPropertyComponent } from './report-sale-order-by-item-property/report-sale-order-by-item-property.component';
import { ViewPurchaseOrderBillPopupComponent } from './purchase-orders/view-purchase-order-bill-popup/view-purchase-order-bill-popup.component';
import { ViewSaleOrderInvoicePopupComponent } from './sale-orders/view-sale-order-invoice-popup/view-sale-order-invoice-popup.component';
import { InvoiceEditorComponent } from './invoice-editor/invoice-editor.component';
import { SelectInvoiceTemplateComponent } from './invoice-editor/select-invoice-template.component';
import { InoviceTemplateComboComponent } from './shared/invoice-template-combo.component';
import { MapInvoiceTemplateComponent } from './invoice-editor/map-invoice-template.component';
import { EditBillSubitemsPopupComponent } from './bill/edit-bill-subitems-popup/edit-bill-subitems-popup.component';
import { EditInvoiceSubitemsPopupComponent } from './invoice/edit-invoice-subitems-popup/edit-invoice-subitems-popup.component';
import { ImportInvoiceItemPopupComponent } from './invoice/import-invoice-item-popup/import-invoice-item-popup.component';
import { ItemTabComponent } from './items/item-tab/item-tab.component';
import { ReceivePaymentTabComponent } from './receive-payment/receive-payment-tab/receive-payment-tab.component';
import { CustomerBalanceComponent } from './receive-payment/customer-balance/customer-balance.component';
import { ItemPriceCardComponent } from './item-prices/item-price-card.component';
import { PayBillTabComponent } from './pay-bills/pay-bill-tab/pay-bill-tab.component';
import { VendorBalanceComponent } from './pay-bills/vendor-balance/vendor-balance.component';
import {AccordionModule} from 'primeng/accordion';
import {PanelMenuModule} from 'primeng/panelmenu';
import { PaymentMethodBaseComboComponent } from './shared/payment-method-base-combo.component';
import { CreatePaymentMethodModalComponent } from './payment-methods/create-payment-method-modal.component';
import { PaymentMethodComboComponent } from './shared/payment-method-combo.component';
import { SafeUrlPipe } from './pipe/safe-resource-url.pipe';
import { SubAccountTypeComboComponent } from './shared/sub-account-type-combo.component';
import { ProductionPlanComponent } from './production-plan/production-plan.component';
import { CreateProductionPlanComponent } from './production-plan/create-production-plan/create-production-plan.component';
import { EditProductionPlanComponent } from './production-plan/edit-production-plan/edit-production-plan.component';
import { ViewProductionPlanComponent } from './production-plan/view-production-plan/view-production-plan.component';
import { FindProductionPlanComponent } from './production-plan/find-production-plan/find-production-plan.component';
import { BatchNoFormulaComboComponent } from './shared/batchno-formula-combo.component';
import { BatchNoComboComponent } from './shared/batchno-combo.component';
import { ItemBatchNoPopupComponent } from './item-receipt/item-batch-no-popup/item-batch-no-popup.component';
import { ViewItemBatchNoPopupComponent } from './batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
import { FindBatchNoComponent } from './batch-no/find-batch-no.component';
import { EditItemBatchNoComponent } from './item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { CreateShotCutItemComponent } from './item-receipt/create-shot-cut-item/create-shot-cut-item.component';
import { EditProductionLineModalComponent } from './production-line/edit-production-line-modal.component';
import { ProductionLineComponent } from './production-line/production-line.component';
import { CreateProductionLineModalComponent } from './production-line/create-production-line-modal.component';
import { ProductionLineComboComponent } from './shared/production-line-component';
import { BrowseItemComponent } from './item-receipt/browse-items/browse-item.component';
import { ProductionPlanComboComponent } from './shared/production-plan-component';
import { ImportExcelItemEditComponent } from './items/import-excel-edit.component';
import { AppsComponent } from './apps/app.component';
import { ReportTraceabilityComponent } from './report-traceability/report-traceability.component';
import { FindMoreItemsComponent } from './report-traceability/find-more-items/find-more-items.component';
import { FindBatchNoSaleComponent } from './report-traceability/find-batch-no-sale/find-batch-no-sale.component';
import { CustomerTabComponent } from './customers/cutomer-tab/customer-tab.component';
import { VendorTabComponent } from './vendors/vendor-tab/vendor-tab.component';
import { BrowseItemForIssueComponent } from './item-issues/browse-item-for-issue/browse-item-for-issue.component';
import { EditLastNumberComponent } from './company-profile/edit-last-number/edit-last-number.component';
import { ReportBatchnoBalanceComponent } from './report-batchno-balance/report-batchno-balance.component';
import { ImportExcelLotComponent } from './lots/import-excel.component';
import { ImportExcelPropertyUpdateComponent } from './item-properties/import-excel-property-update.component';
import { MessageConfirmComponent } from './locations/message-confirm/message-confirm.component';
import { ReportProductionComponent } from './report-production/report-production.component';
import { ReportCustomerByInvoiceWithPaymentComponent } from './report-customer-by-invoice-with-payment/report-customer-by-invoice-with-payment.component';
import { FooterComponent } from '../shared/layout/footer.component';
import { ReportProductionOrderComponent } from './report-production-order/report-production-order.component';
import { ImportExcelBillItemComponent } from './bill/import-excel-bill-item.component';
import { ImportExcelInvoiceItemComponent } from './invoice/import-excel-invoice-item.component';
import { ReportProfitByInvoiceComponent } from './report-profit-by-invoice/report-profit-by-invoice.component';
import { CashFlowTemplateComponent } from './cash-flow-template/cash-flow-template.component';
import { CreateComponent as CreateCashFlowTemplateComponent } from './cash-flow-template/create/create.component';
import { UpdateComponent as UpdateCashFlowTemplateComponent } from './cash-flow-template/update/update.component';
import { CashFlowAccountGroupComponent } from './cash-flow-account-group/cash-flow-account-group.component';
import { CashFlowCategoryComponent } from './cash-flow-category/cash-flow-category.component';
import { SelectCashFlowAccountGroupComponent } from './shared/select-cash-flow-account-group.component';
import { SelectCashFlowCategoryComponent } from './shared/select-cash-flow-category.component';
import { CashFlowTemplateComboComponent } from './shared/cash-flow-template-combo.component';
import { PrintBarcodeComponent } from './items/print-barcode/print-barcode.component';
import { LocationTabComponent } from './locations/location-tab/location-tab.component';
import { ItemCodeFormulaComponent } from './item-code-formulas/item-code-formula.component';
import { CreateOrUpdateItemCodeFormulaComponent } from './item-code-formulas/create-update-item-code-formula.component';
import { PropertyComboComponent } from './shared/property-combo.component';
import { ViewItemCodeFormulaComponent } from './item-code-formulas/view-item-code-formula.component';
import { ItemTypeMulitSelectComboComponent } from './shared/item-type-multi-select-combo.component';
import { JounalTransactionTypeComponent } from './journal-transaction-type/jounal-transaction-type.component';
import { CreateJounalTransactionTypeModalComponent } from './journal-transaction-type/create-jounal-transaction-type-modal.component';
import { UpdateJounalTransactionTypeModalComponent } from './journal-transaction-type/update-jounal-transaction-type-modal.component';
import { ChangeDateJournalModalComponent } from './inventory-transactions/change-date-journal-modal.component';
import { ChangeLocationClassCurrencyModalComponent } from './report-journal/change-location-class-currency-modal.component';
import { InventoryTypeComboComponent } from './shared/inventory-type-combo.component';
import { InventoryTransactionTypeComboComponent } from './shared/inventory-transaction-type-combo.component';
import { BomsComponent } from './boms/boms.component';
import { CreateBomComponent } from './boms/create-bom.component';
import { ItemBomComboComponent } from './shared/item-bom-combo.component';
import { UpdateBomComponent } from './boms/update-bom.component';
import { ViewBOMComponent } from './boms/view-bom.component';
import { KitchenOrderComponent } from './kitchen-order/kitchen-order.component';
import { CreateKitchenOrderComponent } from './kitchen-order/create-kitchen-order/create-kitchen-order.component';
import { ItemItemTypeMenuComboComponent } from './shared/item-item-type-menu-combo.component';
import { BrowseItemForKitchenOrderComponent } from './kitchen-order/browse-item-for-kitchen-order/browse-item-for-kitchen-order.component';
import { BrowseBomForKitchenOrderComponent } from './kitchen-order/browse-bom-for-kitchen-order/browse-bom-for-kitchen-order.component';
import { BomComboComponent } from './shared/bom-combo.component';
import { ItemIssueKitchenOrderComponent } from './item-issue-kitchen-order/item-issue-kitchen-order.component';
import { ViewKitchenOrderComponent } from './kitchen-order/view-kitchen-order/view-kitchen-order.component';
import { EditKitchenOrderComponent } from './kitchen-order/edit-kichen-order/edit-kitchen-order.component';
import { ImportExcelKitchenOrderComponent } from './kitchen-order/import-excel-kitchen-order/import-excel.component';
import { ImportPhysicalCountItemPopupComponent } from './physical-counts/import-physical-count-item-popup/import-physical-count-item-popup.component';
import { PhysicalCountSettingComponent } from './physical-counts/physical-count-setting/physical-count-setting.component';
import { PhysicalCountTabComponent } from './physical-counts/physical-count-tab/physical-count-tab.component';
import { ItemIssuePhysicalCountComponent } from './item-issue-physical-count/item-issue-physical-count.component';
import { ItemReceiptPhysicalCountComponent } from './item-receipt-physical-count/item-receipt-physical-count.component';
import { FillInPhysicalCountComponent } from './physical-counts/fill-in/fill-in.component';
import { ImportExcelBOMComponent } from './boms/import-excel/import-excel.component';
import { BrowseItemForBomComponent } from './boms/browse-items/browse-item-bom.component';
import { TrialBalanceComponent } from './report-trial-balance/trial-balance.component';
import { NewCardComponent } from './cards/card.component';
import { NfcService } from './shared/nfc.service';
import { CreateCardComponent } from './cards/create-card.component';
import { UpdateCardComponent } from './cards/update-card.component';
import { ViewCardComponent } from './cards/view-card.component';
import { ImportExcelCardComponent } from './cards/import-excel.component';
import { ScanCardComponent } from './point-of-sales/scan-card/scan-cardcomponent';
import { DeliveryScheduleComponent } from './delivery-schedules/delivery-schedules.component';
import { CreateDeliveryScheduleComponent } from './delivery-schedules/create-delivery-schedule/create-delivery-schedule.component';
import { ViewDeliveryScheduleComponent } from './delivery-schedules/view-delivery-schedule/view-delivery-schedule.component';
import { EditDeliveryScheduleComponent } from './delivery-schedules/edit-delivery-schedule/edit-delivery-schedule.component';
import { ViewDeliverySchedulePopupComponent } from './invoice/view-delivery-schedule-popup/view-delivery-schedule-popup.component';
import { ReportDeliveryScheduleDetailComponent } from './report-delivery-schedule-detail/report-delivery-schdule-detail.component';
import { ReportDeliveryScheduleSummaryComponent } from './report-delivery-schedule-summary/report-delivery-schdule-summary.component';
import { CreateDeliveryScheduleDialogComponent } from './sale-orders/create-delivery-schedule-dialog/create-delivery-schedule-dialog.component';
import { EditExchangeRateDialogComponent } from './bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { ReportDeliveryScheduleByItemPropertyComponent } from './report-delivery-schedule-by-item-property/report-delivery-schedule-by-item-property.component';
import { ImportExcelItemEditPropertyComponent } from './items/import-excel-edit-property.component';
import { BaseUnitComboComponent } from './shared/base-unit-combo.component';
import { ReportSaleInvoiceByItemPropertyComponent } from './report-saleinvoice-by-item-property/report-saleinvoice-by-item-property.component';
import { ReportPurchaseByItemPropertyComponent } from './report-purchase-by-item-property/report-purchase-by-item-property.component';
import { PurchasePriceCardComponent } from './purchae-prices/purchase-price-card.component';
import { SelectVendorDialogComponent } from './purchae-prices/select-vendor-dialog.component';
import { CreateTestParameterModalComponent } from './test-parameter/create-test-parameter-modal.component';
import { TestParameterComponent } from './test-parameter/test-parameter.component';
import { EditTestParameterModalComponent } from './test-parameter/edit-test-parameter-modal.component';
import { CreateQCTestTemplateModalComponent } from './qc-test-template/create-qc-test-template-modal.component';
import { EditQCTestTemplateModalComponent } from './qc-test-template/edit-qc-test-template-modal.component';
import { QCTestTemplateComponent } from './qc-test-template/qc-test-template.component';
import { TestParameterComboComponent } from './shared/test-parameter-combo.component';
import { QCSampleComponent } from './qc-sample/qc-sample.component';
import { CreateQCSampleModalComponent } from './qc-sample/create-qc-sample-modal.component';
import { EditQCSampleModalComponent } from './qc-sample/edit-qc-sample-modal.component';
import { LabTestRequestComponent } from './lab-test-request/lab-test-request.component';
import { EditLabTestRequestComponent } from './lab-test-request/edit-lab-test-request.component';
import { CreateLabTestRequestComponent } from './lab-test-request/create-lab-test-request.component';
import { QCTestTemplateComboComponent } from './shared/qc-test-template-combo.component';
import { FindQCSampleComponent } from './qc-sample/find-qc-sample/find-qc-sample.component';
import { LabTestResultComponent } from './lab-test-result/lab-test-result.component';
import { CreateLabTestResultComponent } from './lab-test-result/create-lab-test-result.component';
import { EditLabTestResultComponent } from './lab-test-result/edit-lab-test-result.component';
import { FindLabTestRequestComponent } from './lab-test-request/find-lab-test-request/find-lab-test-request.component';
import { ReportQCTestComponent } from './report-qc-test/report-qc-test.component';


@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ModalModule.forRoot(),
        TabsModule,
        TooltipModule,
        AppCommonModule,
        UtilsModule,
        MainRoutingModule,
        CountoModule,
        NgxChartsModule,
        CustomFormsModule,
        Ng2TelInputModule,
        NguCarouselModule,
        TableModule,
        NguCarouselModule ,
        AutoCompleteModule,
        EditorModule,
        InputMaskModule,
        PaginatorModule,
        CarouselModule,
        PrimeNgFileUploadModule,
       // BsDatepickerModule.forRoot(),
        BsDropdownModule.forRoot(),
        NgPipesModule,
        PopoverModule.forRoot(),
        TimepickerModule.forRoot(),
        NgxMaskModule.forRoot(),
        SidebarModule,
        OverlayPanelModule,
        PdfJsViewerModule,
        TextMaskModule,
        ScrollPanelModule,
        NgSelectModule,
        AngularEditorModule,
        AccordionModule,
        PanelMenuModule,
        OrganizationChartModule,
        TreeModule
    ],
    declarations: [
        FooterComponent,
        DashboardComponent,
        ChartOfAccountComponent,
        // include share component
        NgInit,
        TaxComboComponent,
        AccountTypeComboComponent,
        SubAccountTypeComboComponent,
        ChartAccountComboComponent,
        ItemPropertyComboComponent,
        ItemComboComponent,  
        ItemBomComboComponent,   
        PropertyComboComponent,
        ItemMultiSelectComboComponent,
        ItemTypeComboComponent,
        ItemTypeMulitSelectComboComponent,
        FilterSactionComponent,
        CountryComboComponent,
        VendorComboComponent,
        CurrencyComboComponent,
        ClassComboComponent,
        CustomerCreditComboComponent,
        PurchaseOrderComboComponent,
        ItemReceiptComboComponent,
        BillComboComponent,
        ItemIssueComboComponent,
        JournalStatusComboComponent,
        JournalColorStatusComponent,
        JournalTypeComboComponent,
        ReceiveColorStatusComponent,
        VendorCreditShipStatusComponent,
        PaidColorStatusComponent,
        PaidStatusComboComponent,
        VendorCreditComboComponent,
        PayBillStatusTypeComponent,
       // CorarlDatePickerComponent,
        CustomerComboComponent,
        SaleOrderComboComponent,
        NumberFilterPipe,
        SafeUrlPipe,
        CostFormatPipe,
        NumberInputComponent,
        // end share component
        InvoiceComboComponent,
        TransferColorStatusComponent,
        EditAccountModalComponent,
        CreateAccountModalComponent,
        CompanyProfileComponent,
        EditCompanyProfileComponent,
        ItemsComponent,
        CreateItemModalComponent,
        EditItemModalComponent,
        ViewItemModalComponent,
        TaxsComponent,
        CreateTaxModalComponent,
        EditTaxModalComponent,
        ClassComponent,
        CreateClassModalComponent,
        EditClassModalComponent,
        LocationsComponent,
        CreateLocationModalComponent,
        EditLocationModalComponent,
        VendorsComponent,
        CreateVendorModalComponent,
        EditVendorModalComponent,
        ViewVendorModalComponent,
        ItemPropertiesComponent,
        CreateItemPropertyModalComponent,
        EditItemPropertyModalComponent,
        PurchaseOrdersComponent,
        PurchaseOrderCreateComponent,
        PurchaseOrderEditComponent,
        PurchaseOrderViewDetailComponent,
        EditPopupComponent,
        CustomersComponent,
        CustomerCreate,
        CustomerDetail,
        EditCustomerComponent,
        SaleOrdersComponent,
        CreateSaleOrderComponent,
        EditSaleOrderComponent,
        ViewSaleOrderComponent,
        EditItemPopupComponent,
        ItemReceiptComponent,
        ItemReceiptCreateComponent,
        ItemReceiptEditComponent,
        ItemReceiptViewDetailComponent,
        ItemReceiptEditItemComponent,
        ViewOrderItemComponent,
        ViewBillItemComponent,
        ItemReceiptAdjustmentsComponent,
        ItemReceiptAdjustmentEditComponent,
        ItemReceiptAdjustmentCreateComponent,
        ItemReceiptTransfersComponent,
        CreateItemReceiptTransferComponent,
        EditItemReceiptTransferComponent,
        ItemReceiptOthersComponent,
        CreateItemReceiptOthersComponent,
        EditItemReceiptOthersComponent,
        ItemReceiptCustomerCreditsComponent,
        ItemReceiptCustomerCreditEditComponent,
        ItemReceiptCustomerCreditCreateComponent,
        ViewCustomerCreditPopupComponent,
        TransferOrdersComponent,
        CreateTransferOrdersComponent,
        EditTransferOrdersComponent,
        ViewTransferOrdersComponent,
        TransferOrderPopupComponent,
        ViewSaleOrderPopupComponent,
        ViewItemIssueComponent,
        ItemIssuesComponent,
        CreateItemissueComponent,
        ViewItemissueComponent,
        EditItemissueComponent,
        ViewInvoicePopupComponent,
        InvoiceEditItemPopupComponent,
        EditItemissuePopupComponent,
        BillComponent,
        BillCreateComponent,
        BillEditComponent,
        BillViewDetailComponent,
        BillEditItemComponent,
        ViewItemReceiptComponent,
        VendorCreditCreateComponent,
        VendorCreditsComponent,
        VendorCreditEditComponent,
        VendorCreditEditItemComponent,
        PayBillComponent,
        CreatePayBillsComponent,
        EditPayBillsComponent,
        ViewDetailPayBillsComponent,
        JournalComponent,
        JournalCreateComponent,
        JournalEditComponent,
        JournalViewDetailComponent,
        BalanceSheetComponent,
        ProfitLossComponent,
        ReportJournalComponent,
        ReportInventoryComponent,
        BankTransactionsComponent,
        EditItemissuePopupComponent,
        ItemIssueTransfersComponent,
        CreateItemIssueTransferComponent,
        EditItemIssueTransferComponent,
        EditItemIssueTransferPopupComponent,
        ItemIssueOthersComponent,
        CreateItemIssueOtherComponent,
        UpdateItemIssueOtherComponent,
        ItemIssueAdjustmentsComponent,
        CreateItemIssueAdjustmentComponent,
        EditItemIssueAdjustmentComponent,
        ItemIssueVendorCreditsComponent,
        CreateItemIssueVendorCreditsComponent,
        EditItemIssueVendorCreditsComponent,
        ItemIssueVendorCreditPopupComponent,
        ViewVendorCreditPopupComponent,
        InventoryTransactionComponent,
        InvoiceComboComponent,
        InvoiceSaleOrderComponent,
        CreateInvoiceComponent,
        EditInvoiceComponent,       
        ViewInvoiceComponent,
        CustomerCreditsComponent,
        CustomerCreditCreateComponent,
        CustomerCreditEditComponent,
        CustomerCreditEditPopupComponent,
        ReceivePaymentComponent,
        CreateReceivePaymentComponent,
        EditReceivePaymentComponent,
        ViewReceivePaymentComponent,
        CurrencyFormatterDirective,
        PhysicalCountComponent,
        CreatePhysicalCountComponent,
        EditPhysicalCountComponent,
        ViewDetailPhysicalCountComponent,
        ClosePeriodsComponent,
        CreateClosePeriodComponent,
        CreateDepositComponent,
        UpdateDepositComponent,
        DepositViewDetailComponent,
        WithdrawsComponent,
        CreateWithdrawComponent,
        UpdateWithdrawComponent,
        BankTransfersComponent,
        CreateBankTransferComponent,
        UpdateBankTransferComponent,
        ViewDetailBankTransferComponent,
        ImportExcelChartOfAccountComponent,
        ImportExcelItemComponent,
        ImportExcelLotComponent,
        RoundDigitComboComponent,
        ReportsComponent,
        SaveTemplateComponent,
        ReportPurchasingComponent,
        ReportSaleinvoiceComponent,
        CreateProductOrderComponent,
        ProductOrdersComponent,
        EditProductOrderComponent,
        ProductOrderViewDetailComponent,
        ProductionOrderEditItemComponent,
        ItemissueProductionOrderComponent,
        CreateItemissueProductionOrderComponent,
        EditItemissueProductionOrderComponent,
        EditItemissueProductionOrderPopupComponent,
        ProductionOrderPopupComponent,
        ItemReceiptProductionOrdersComponent,
        CreateItemReceiptProductionOrderComponent,
        EditItemReceiptProductionOrderComponent,
        ReportInventoryDetailComponent,
        JournalStatusComponent,
        PublishDraftStatusComboComponent,
        CustomerImportExcelComponent,
        VendorImportExcelComponent,
        ReportLedgerComponent,
        ReportCashComponent,
        ReportCashFlowComponent,
        ReportDirectCashFlowComponent,
        ReportSaveTemplateComboComponent,
        ReportCustomerAgingComponent,
        ReportCustomerByInvoiceComponent,
        ReportVendorAgingComponent,
        ReportVendorByBillComponent,
        RoudingDigitDecimaNumberDirective,
        ProductionProcessComponent,
        CreateProductionProcessModalComponent,
        EditProductionProcessModalComponent,
        ProductionProcessComboComponent,
        HostDirective,
        ImportExcelPropertyComponent,
        ImportExcelItemReceipOrderComponent,
        ReportInventoryTransactionComponent,
        PropertyValueComboComponent,
        CustomerTypeComponent,
        EditCustomerTypeModalComponent,
        CreateCustomertypeModalComponent,
        //CustomerTypeComboComponent,
        TransactionSaleTypeComponent,
        CreateTransactionSaletypeModalComponent,
        EditTransactionSaleTypeModalComponent,
        TransactionSaleTypeComboComponent,
        LotsComponent,
        EditLotModalComponent,
        CreateLotModalComponent,
        LotComboComponent,
        ReportVendorByBillComponent,
        UserGroupsComponent,
        CreateUserGroupsModalComponent,
        EditUserGroupsModalComponent,
        MemberComboComponent,
        ReportStockBalanceComponent,
        ReportAssetBalanceComponent,
        ReportAssetItemDetailComponent,
        MultiCurrencyComboComponent,
        ImportExcelBillComponent,
        ImportExcelBillItemComponent,
        ImportExcelInvoiceComponent,
        ImportExcelJournalComponent,
        ImportExcelVendorCreditComponent,
        ImportExcelCustomerCreditComponent,
        ImportExcelInvoiceItemComponent,
        PartnerComboComponent,
        ExpensePayBillModalComponent,
        VendorTypeComponent,
        EditVendorTypeModalComponent,
        CreatevendorTypeModalComponent,
        //VendorTypeComboComponent,
        ViewItemIssueVendorCreditComponent,
        ViewItemReceiptPurchaseComponent,
        ViewItemIssueSaleComponent,
        ViewItemReceiptCustomerCreditComponent,
        ItemReceiptCustomerCreditEditItemComponent,
        ImportExcelItemReceiptAdjustmentComponent,
        ImportExcelItemIssueAdjustmentComponent,
        PrintInvoiceComponent,
        CorarlInputNumberComponent,      
        SwitchViewIssueComponent,
        SwitchViewItemIssueComponent,
        SwitchViewReceiptComponent,
        PrintBarcodeComponent,
        SwitchViewItemReceiptComponent,
        PrintSaleOrderComponent,
        LockComponent,
        UserActivitiesComponent,
        UserActivityTransactionComboComponent,
        UserActivityComboComponent,
        ConfirmPasswordPopupComponent,
        POSComponent,
        ViewPopupPointOfSaleComponent,
        EditPopupPointOfSaleComponent,
        ViewPayComponent,
        EditPaymentMethodModalComponent,
        PaymentMethodComponent,
        ItemPriceComponent,
        CreateItemPriceModalComponent,
        CurrencyExchangeComboComponent,
        ExchangeRateComponent,
        CreateExchangeRateModalComponent,
        EditExchangeRateModalComponent,
        EditItemPriceModalComponent,
        SwitchViewItemComponent,
        ConfirmPasswordPopupComponent,
        ReportSaleReturnComponent,
        ViewPopupUnpaidInvoiceComponent,
        POSPaymentComponent,
        SelectCustomerComponent,
        SelectLocationComponent,
        CreateCustomerPOSComponent,
        CustomersPOSComponent,
        EditCustomerPOSComponent,
        EditPopupItemSaleReturnComponent,
        PopUpSaleReturnComponent,
        ViewSaleReturnComponent,
        AppyCreditComponent,
        SaleReturnComboComponent,
        RefundComponent,
        PopUpSaleReturnUnPaidComponent,
        ReportSaleinvoiceDetailComponent,
        PermissionLockComponent,
        TransactionLockScheduleComponent,
        TransactionLockComponent,
        CreatePermissionLockModalComponent,
        EditPermissionLockModalComponent,
        TransactionLockTypeComboComponent,
        LockActionComboComponent,
        CreateLockScheduleModalComponent,
        EditLockScheduleModalComponent,
        BillInvoiceSettingModalComponent,
        CashFlowDetailModalComponent,
        EditSaleOrderItemPopupComponent,
        EditPurchaseOrderItemPopupComponent,
        ReportPurchaseOrderSummaryComponent,
        ReportSaleOrderSummaryComponent,
        ReportSaleOrderDetailComponent,
        ReportSaleOrderByItemPropertyComponent,
        ReportDeliveryScheduleByItemPropertyComponent,
        ReportProfitByInvoiceComponent,
        ViewPurchaseOrderBillPopupComponent,
        ViewSaleOrderInvoicePopupComponent,
        InvoiceEditorComponent,
        SelectInvoiceTemplateComponent,
        InoviceTemplateComboComponent,
        MapInvoiceTemplateComponent,
        EditBillSubitemsPopupComponent,
        EditInvoiceSubitemsPopupComponent,
        ImportInvoiceItemPopupComponent,
        ItemTabComponent,
        CustomerTabComponent,
        LocationTabComponent,
        VendorTabComponent,
        ReceivePaymentTabComponent,
        CustomerBalanceComponent,
        ItemPriceCardComponent,
        PayBillTabComponent,
        VendorBalanceComponent,
        PaymentMethodBaseComboComponent,
        PaymentMethodComboComponent,
        CreatePaymentMethodModalComponent,
        ProductionPlanComponent,
        CreateProductionPlanComponent,
        EditProductionPlanComponent,
        ViewProductionPlanComponent,
        FindProductionPlanComponent,
        BatchNoFormulaComboComponent,
        BatchNoComboComponent,
        ItemBatchNoPopupComponent,
        ViewItemBatchNoPopupComponent,
        FindBatchNoComponent,
        EditItemBatchNoComponent,
        CreateShotCutItemComponent,
        CreateOrUpdateItemCodeFormulaComponent,
        CreateBomComponent,
        UpdateBomComponent,
        ViewBOMComponent,
        ViewItemCodeFormulaComponent,
        ProductionLineComponent,
        CreateProductionLineModalComponent,
        EditProductionLineModalComponent,
        ProductionLineComboComponent,
        BrowseItemComponent,
        BrowseItemForIssueComponent,
        ProductionPlanComboComponent,
        ImportExcelItemEditComponent,
        AppsComponent,
        ReportTraceabilityComponent,
        FindMoreItemsComponent,
        FindBatchNoSaleComponent,
        EditLastNumberComponent,
        ReportBatchnoBalanceComponent,
        ImportExcelPropertyUpdateComponent,
        ReportProductionComponent,
        ReportCustomerByInvoiceWithPaymentComponent,
        ReportProductionOrderComponent,
        CashFlowTemplateComponent,
        CreateCashFlowTemplateComponent,
        UpdateCashFlowTemplateComponent,
        CashFlowAccountGroupComponent,
        SelectCashFlowAccountGroupComponent,
        SelectCashFlowCategoryComponent,
        CashFlowCategoryComponent,
        ItemCodeFormulaComponent,
        CashFlowTemplateComboComponent,
        JounalTransactionTypeComponent,
        CreateJounalTransactionTypeModalComponent,
        UpdateJounalTransactionTypeModalComponent,
        ChangeDateJournalModalComponent,
        ChangeLocationClassCurrencyModalComponent,
        InventoryTypeComboComponent,
        InventoryTransactionTypeComboComponent,
        BomsComponent,
        KitchenOrderComponent,
        CreateKitchenOrderComponent,
        ItemItemTypeMenuComboComponent,
        BrowseItemForKitchenOrderComponent,
        BrowseBomForKitchenOrderComponent,
        BomComboComponent,
        ItemIssueKitchenOrderComponent,
        ImportExcelBOMComponent,
        ViewKitchenOrderComponent,
        EditKitchenOrderComponent,
        ImportExcelKitchenOrderComponent,
        ImportPhysicalCountItemPopupComponent,
        PhysicalCountTabComponent,
        PhysicalCountSettingComponent,
        ItemIssuePhysicalCountComponent,
        ItemReceiptPhysicalCountComponent,
        FillInPhysicalCountComponent,
        BrowseItemForBomComponent,
        FillInPhysicalCountComponent,
        TrialBalanceComponent,
        NewCardComponent,
        CreateCardComponent,
        UpdateCardComponent,
        ViewCardComponent,
        ImportExcelCardComponent,
        ScanCardComponent,
        DeliveryScheduleComponent,
        CreateDeliveryScheduleComponent,
        ViewDeliveryScheduleComponent,
        EditDeliveryScheduleComponent,
        ViewDeliverySchedulePopupComponent,
        ReportDeliveryScheduleDetailComponent,
        ReportDeliveryScheduleSummaryComponent,
        CreateDeliveryScheduleDialogComponent,
        EditExchangeRateDialogComponent,
        ImportExcelItemEditPropertyComponent,
        BaseUnitComboComponent,
        ReportSaleInvoiceByItemPropertyComponent,
        ReportPurchaseByItemPropertyComponent,
        PurchasePriceCardComponent,
        SelectVendorDialogComponent,
        TestParameterComponent,
        CreateTestParameterModalComponent,
        EditTestParameterModalComponent,
        QCTestTemplateComponent,
        CreateQCTestTemplateModalComponent,
        EditQCTestTemplateModalComponent,
        TestParameterComboComponent,
        QCSampleComponent,
        CreateQCSampleModalComponent,
        EditQCSampleModalComponent,
        LabTestRequestComponent,
        CreateLabTestRequestComponent,
        EditLabTestRequestComponent,
        QCTestTemplateComboComponent,
        FindQCSampleComponent,
        LabTestResultComponent,
        CreateLabTestResultComponent,
        EditLabTestResultComponent,
        FindLabTestRequestComponent,
        ReportQCTestComponent
    ],
    providers: [
        CountriesListService,
        NumberFilterPipe,
        SafeUrlPipe,
        CacheService,
        NfcService
        //// do not use this from ngx-bootstrap it not support kh need to get from angular core instead ,
        //{ provide: BsDatepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerConfig },
        //{ provide: BsDaterangepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDaterangepickerConfig },
        //{ provide: BsLocaleService, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerLocale }
    ],
    entryComponents: [
        EditSaleOrderItemPopupComponent,
        EditPurchaseOrderItemPopupComponent,
        ViewPurchaseOrderBillPopupComponent,
        ViewSaleOrderInvoicePopupComponent,
        SelectInvoiceTemplateComponent,
        MapInvoiceTemplateComponent,
        EditBillSubitemsPopupComponent,
        EditInvoiceSubitemsPopupComponent,
        ImportInvoiceItemPopupComponent,
        FindProductionPlanComponent,
        ItemBatchNoPopupComponent,
        ViewItemBatchNoPopupComponent,
        FindBatchNoComponent,
        EditItemBatchNoComponent,
        CreateShotCutItemComponent,
        CreateOrUpdateItemCodeFormulaComponent,
        CreateBomComponent,
        UpdateBomComponent,
        ViewBOMComponent,
        ViewItemCodeFormulaComponent,
        ChangeDateJournalModalComponent,
        PrintBarcodeComponent,
        BrowseItemComponent,
        BrowseItemForIssueComponent,
        CorarlDatePickerComponent,
        FindMoreItemsComponent,
        FindBatchNoSaleComponent,
        EditLastNumberComponent,
        MessageConfirmComponent,
        CashFlowAccountGroupComponent,
        CashFlowCategoryComponent,
        CreateJounalTransactionTypeModalComponent,
        UpdateJounalTransactionTypeModalComponent,
        ChangeLocationClassCurrencyModalComponent,
        BrowseItemForKitchenOrderComponent,
        BrowseBomForKitchenOrderComponent,
        ChangeLocationClassCurrencyModalComponent,
        ImportPhysicalCountItemPopupComponent,
        BrowseItemForBomComponent,
        CreateCardComponent,
        UpdateCardComponent,
        ViewCardComponent,
        CreateDeliveryScheduleDialogComponent,
        EditExchangeRateDialogComponent,
        SelectVendorDialogComponent,
        CreateTestParameterModalComponent,
        EditTestParameterModalComponent,
        CreateQCSampleModalComponent,
        EditQCSampleModalComponent,
        FindQCSampleComponent,
        FindLabTestRequestComponent
    ]
})
export class MainModule { }
