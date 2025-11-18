import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ChartOfAccountComponent } from '@app/main/chart-of-account/search.component';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CompanyProfileComponent } from '@app/main/company-profile/company-profile.component';
import { EditComponent as EditCompanyProfileComponent } from '@app/main/company-profile/edit/edit.component';
import { ItemsComponent } from '@app/main/items/items.component';
import { TaxsComponent } from '@app/main/taxs/taxs.component';
import { ClassComponent } from '@app/main/class/class.component';
import { LocationsComponent } from '@app/main/locations/locations.component';
import { VendorsComponent } from '@app/main/vendors/vendors.component';
import { ItemPropertiesComponent } from '@app/main/item-properties/item-properties.component';
import { PurchaseOrdersComponent } from '@app/main/purchase-orders/purchase-orders.component';
import { EditComponent as PurchaseOrderEditComponent } from '@app/main/purchase-orders/edit/edit.component';
import { CreateComponent as PurchaseOrderCreateComponent } from '@app/main/purchase-orders/create/create.component';
import { ViewDetailComponent as PurchaseOrderViewDetailComponent } from '@app/main/purchase-orders/view-detail/view-detail.component';
import { CustomersComponent } from '@app/main/customers/customers.component';
//item receipt
import { ItemReceiptComponent } from './item-receipt/item-receipt.component';
import { CreateComponent as ItemReceiptCreateComponent } from './item-receipt/create/create.component';
import { EditComponent as ItemReceiptEditComponent } from './item-receipt/edit/edit.component';
import { ViewDetailComponent as ItemReceiptViewDetailComponent } from './item-receipt/view-detail/view-detail.component';
import { ItemReceiptTransfersComponent } from '@app/main/item-receipt-transfers/item-receipt-transfers.component';
import { CreateItemReceiptTransferComponent } from '@app/main/item-receipt-transfers/create-item-receipt-transfer/create-item-receipt-transfer.component';
import { EditItemReceiptTransferComponent } from '@app/main/item-receipt-transfers/edit-item-receipt-transfer/edit-item-receipt-transfer.component';
import { ItemReceiptAdjustmentsComponent } from '@app/main/item-receipt-adjustments/item-receipt-adjustments.component';
import { CreateComponent as ItemReceiptAdjustmentsCreateComponent } from '@app/main/item-receipt-adjustments/create/create.component';
import { EditComponent as ItemReceiptAdjustmentsEditComponent } from '@app/main/item-receipt-adjustments/edit/edit.component';
import { ItemReceiptOthersComponent } from '@app/main/item-receipt-others/item-receipt-others.component';
import { EditItemReceiptOthersComponent } from '@app/main/item-receipt-others/edit-item-receipt-others/edit-item-receipt-others.component';
import { CreateItemReceiptOthersComponent } from '@app/main/item-receipt-others/create-item-receipt-others/create-item-receipt-others.component';
import { SaleOrdersComponent } from '@app/main/sale-orders/sale-orders.component';
import { ViewSaleOrderComponent } from '@app/main/sale-orders/view-sale-order/view-sale-order.component';
import { CreateSaleOrderComponent } from '@app/main/sale-orders/create-sale-order/create-sale-order.component';
import { EditSaleOrderComponent } from '@app/main/sale-orders/edit-sale-order/edit-sale-order.component';

// vendor credit
import { VendorCreditsComponent as VendorCreditDetail } from './vendor-credits/vendor-credits.component';
import { CreateComponent as VendorCreditCreate } from './vendor-credits/create/create.component';
import { EditComponent as VendorCreditEdit } from './vendor-credits/edit/edit.component';

import { ItemReceiptCustomerCreditsComponent } from './item-receipt-customer-credits/item-receipt-customer-credits.component';
import { EditComponent as ItemReceiptCustomerCreditEditComponent } from './item-receipt-customer-credits/edit/edit.component';
import { CreateComponent as ItemReceiptCustomerCreditCreateComponent } from './item-receipt-customer-credits/create/create.component';
import { ItemIssuesComponent } from '@app/main/item-issues/item-issues.component';
import { ViewItemissueComponent } from '@app/main/item-issues/view-itemissue/view-itemissue.component';
import { CreateItemissueComponent } from '@app/main/item-issues/create-itemissue/create-itemissue.component';
import { EditItemissueComponent } from '@app/main/item-issues/edit-itemissue/edit-itemissue.component';
import { BillComponent } from '@app/main/bill/bill.component';
import { CreateComponent as BillCreateComponent } from './bill/create/create.component';
import { EditComponent as BillEditComponent } from './bill/edit/edit.component';
import { ViewDetailComponent as BillViewDetailComponent } from './bill/view-detail/view-detail.component';

import { ItemIssueTransfersComponent } from '@app/main/item-issue-transfers/item-issue-transfers.component';
import { CreateItemIssueTransferComponent } from '@app/main/item-issue-transfers/create-item-issue-transfer/create-item-issue-transfer.component';
import { EditItemIssueTransferComponent } from '@app/main/item-issue-transfers/edit-item-issue-transfer/edit-item-issue-transfer.component';

import { PayBillComponent } from './pay-bills/pay-bill.component';
import { CreatePayBillsComponent } from './pay-bills/create-pay-bills/create-pay-bills.component';
import { EditPayBillsComponent } from './pay-bills/edit-pay-bills/edit-pay-bills.component';
import { ViewDetailPayBillsComponent } from './pay-bills/view-detail-pay-bills/view-detail-pay-bills.component';
import { JournalComponent } from './journal/journal.component';
import { CreateComponent as JournalCreateComponent } from './journal/create/create.component';
import { EditComponent as JournalEditComponent } from './journal/edit/edit.component';
import { ViewDetailComponent as JournalViewDetailComponent } from './journal/view-detail/view-detail.component';
//report
import { ReportJournalComponent } from './report-journal/report-journal.component';
import { ReportInventoryComponent } from './report-inventory/report-inventory.component';
import { BalanceSheetComponent } from '@app/main/report-balance-sheet/balance-sheet.component';
import { ProfitLossComponent } from '@app/main/report-profit-loss/profit-loss.component';
import { BankTransactionsComponent } from '@app/main/bank-transactions/bank-transactions.component';
//transfer order
import { TransferOrdersComponent } from '@app/main/transfer-orders/transfer-orders.component';
import { CreateComponent as CreateTransferOrdersComponent } from './transfer-orders/create/create.component';
import { EditComponent as EditTransferOrdersComponent } from './transfer-orders/edit/edit.component';
import { ViewDetailComponent as ViewTransferOrdersComponent } from './transfer-orders/view-detail/view-detail.component';
import { InventoryTransactionComponent } from '@app/main/inventory-transactions/inventory-transaction.component';

import { ItemIssueOthersComponent } from '@app/main/item-issue-others/item-issue-others.component';
import { CreateItemIssueOtherComponent } from '@app/main/item-issue-others/create-item-issue-other/create-item-issue-other.component';
import { UpdateItemIssueOtherComponent } from '@app/main/item-issue-others/update-item-issue-other/update-item-issue-other.component';
import { ItemIssueAdjustmentsComponent } from '@app/main/item-issue-adjustments/item-issue-adjustments.component';
import { CreateItemIssueAdjustmentComponent } from '@app/main/item-issue-adjustments/create-item-issue-adjustment/create-item-issue-adjustment.component';
import { EditItemIssueAdjustmentComponent } from '@app/main/item-issue-adjustments/edit-item-issue-adjustment/edit-item-issue-adjustment.component';
import { ItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/item-issue-vendor-credits.component';
import { CreateComponent as CreateItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/create/create.component';
import { EditComponent as EditItemIssueVendorCreditsComponent } from '@app/main/item-issue-vendor-credits/edit/edit.component';
import { ViewInvoiceComponent } from '@app/main/invoice/view-invoice/view-invoice.component';
import { CreateInvoiceComponent } from '@app/main/invoice/create-invoice/create-invoice.component';
import { EditInvoiceComponent } from '@app/main/invoice/edit-invoice/edit-invoice.component';
import { InvoiceSaleOrderComponent } from '@app/main/invoice/invoice.component';
import { CustomerCreditsComponent } from '@app/main/customer-credits/customer-credits.component';
import { CustomerCreditCreateComponent } from '@app/main/customer-credits/create/create.component';
import { CustomerCreditEditComponent } from '@app/main/customer-credits/edit/edit.component';
import { ReceivePaymentComponent } from '@app/main/receive-payment/receive-payment.component';
import { ViewReceivePaymentComponent } from '@app/main/receive-payment/view-receive-payment/view-receive-payment.component';
import { CreateReceivePaymentComponent } from '@app/main/receive-payment/create-receive-payment/create-receive-payment.component';
import { EditReceivePaymentComponent } from '@app/main/receive-payment/edit-receive-payment/edit-receive-payment.component';
import { PhysicalCountComponent } from '@app/main/physical-counts/physical-count.component';
import { ViewDetailPhysicalCountComponent } from '@app/main/physical-counts/view-detail/view-detail.component';
import { CreatePhysicalCountComponent } from '@app/main/physical-counts/create/create.component';
import { EditPhysicalCountComponent } from '@app/main/physical-counts/edit/edit.component';
import { ClosePeriodsComponent } from '@app/main/close-periods/close-periods.component';
import { CreateClosePeriodComponent } from '@app/main/close-periods/create-close-period/create-close-period.component';
import { DepositViewDetailComponent } from '@app/main/deposits/deposit.component';
import { CreateDepositComponent } from '@app/main/deposits/create/create.component';
import { UpdateDepositComponent } from '@app/main/deposits/update/update.component';
import { WithdrawDetailOutput, CreateItemIssueProductInput } from '@shared/service-proxies/service-proxies';
import { WithdrawsComponent } from '@app/main/withdraws/withdraws.component';
import { CreateWithdrawComponent } from '@app/main/withdraws/create-withdraw/create-withdraw.component';
import { UpdateWithdrawComponent } from '@app/main/withdraws/update-withdraw/update-withdraw.component';
import { BankTransfersComponent } from '@app/main/bank-transfers/bank-transfers.component';
import { ViewDetailBankTransferComponent } from '@app/main/bank-transfers/view-detail/view-detail.component';
import { CreateBankTransferComponent } from '@app/main/bank-transfers/create/create.component';
import { UpdateBankTransferComponent } from '@app/main/bank-transfers/update/update.component';

import { ReportsComponent } from './reports/reports.component';
import { ReportPurchasingComponent } from './report-purchasing/report-purchasing.component';
import { ReportSaleinvoiceComponent } from './report-saleinvoice/report-saleinvoice.component';
import { ProductOrdersComponent } from './product-orders/product-orders.component';
import { ProductOrderViewDetailComponent } from './product-orders/view-detail/view-detail.component';
import { CreateProductOrderComponent } from './product-orders/create/create.component';
import { EditProductOrderComponent } from './product-orders/edit/edit.component';
import { ItemissueProductionOrderComponent } from '@app/main/itemissue-production-order/itemissue-production-order.component';
import { EditItemissueProductionOrderComponent } from '@app/main/itemissue-production-order/edit-itemissue-production-order/edit-itemissue-production-order.component';
import { CreateItemissueProductionOrderComponent } from '@app/main/itemissue-production-order/create-itemissue-production-order/create-itemissue-production-order.component';
import { ItemReceiptProductionOrdersComponent } from '@app/main/item-receipt-production-orders/item-receipt-production-orders.component';
import { CreateItemReceiptProductionOrderComponent } from '@app/main/item-receipt-production-orders/create-item-receipt-production-order/create-item-receipt-production-order.component';
import { EditItemReceiptProductionOrderComponent } from '@app/main/item-receipt-production-orders/edit-item-receipt-production-order/edit-item-receipt-production-order.component';
import { ReportInventoryDetailComponent } from './report-inventory-detail/report-inventory-detail.component';
import { ReportLedgerComponent } from './report-ledger/report-ledger.component';
import { ReportCustomerAgingComponent } from './report-customer-aging/report-customer-aging.component';
import { ReportCustomerByInvoiceComponent } from './report-customer-by-invoice/report-customer-by-invoice.component';
import { ReportVendorAgingComponent } from './report-vendor-aging/report-vendor-aging.component';
import { ReportVendorByBillComponent } from './report-vendor-by-bill/report-vendor-by-bill.component';
import { ProductionProcessComponent } from './production-process/production-process.component';
import { ReportInventoryTransactionComponent } from './report-inventory-transaction/report-inventory-transaction.component';
import { CustomerTypeComponent } from '@app/main/customer-types/customer-type.component';
import { TransactionSaleTypeComponent } from '@app/main/trasaction-sale-types/transaction-sale-type.component';
import { LotsComponent } from '@app/main/lots/lots.component';
import { UserGroupsComponent } from '@app/main/user-groups/user-groups.component';
import { ReportStockBalanceComponent } from '@app/main/report-stock-balance/report-stock-balance.component';
import { VendorTypeComponent } from '@app/main/vendor-types/vendor-type.component';
import { LockComponent } from './lock-tansactions/lock.component';
import { UserActivitiesComponent } from './userActivities/user-activities.component';
import { POSComponent } from './point-of-sales/point-of-sale.component';
import { ViewPayComponent } from './point-of-sales/view-pay/view-pay.component';
import { PaymentMethodComponent } from './payment-methods/payment-method.component';
import { ItemPriceComponent } from './item-prices/item-price.component';
import { ExchangeRateComponent } from './exchange-rates/exchange-rate.component';
import { CreateItemPriceModalComponent } from './item-prices/create-price-modal.component';
import { EditItemPriceModalComponent } from './item-prices/edit-price-modal.component';
import { ReportSaleReturnComponent } from './report-sale-return/report-sale-return.component';
import { ViewSaleReturnComponent } from './point-of-sales/view-sale-return/view-sale-return.component';
import { ReportCashComponent } from './report-cash/report-cash.component';
import { ReportSaleinvoiceDetailComponent } from './report-saleinvoice-detail/report-saleinvoice-detail.component';
import { ReportCashFlowComponent } from './report-cash-flow/report-cash-flow.component';
import { ReportAssetBalanceComponent } from './report-asset-balance/report-asset-balance.component';
import { ReportAssetItemDetailComponent } from './report-asset-item-detail/report-asset-item-detail.component';
import { ReportPurchaseOrderSummaryComponent } from './report-purchase-order-summary/report-purchase-order-summary.component';
import { ReportSaleOrderSummaryComponent } from './report-sale-order-summary/report-sale-order-summary.component';
import { ReportSaleOrderDetailComponent } from './report-sale-order-detail/report-sale-order-detail.component';
import { InvoiceEditorComponent } from './invoice-editor/invoice-editor.component';
import { ItemTabComponent } from './items/item-tab/item-tab.component';
import { ReceivePaymentTabComponent } from './receive-payment/receive-payment-tab/receive-payment-tab.component';
import { PayBillTabComponent } from './pay-bills/pay-bill-tab/pay-bill-tab.component';
import { ProductionPlanComponent } from './production-plan/production-plan.component';
import { CreateProductionPlanComponent } from './production-plan/create-production-plan/create-production-plan.component';
import { EditProductionPlanComponent } from './production-plan/edit-production-plan/edit-production-plan.component';
import { ViewProductionPlanComponent } from './production-plan/view-production-plan/view-production-plan.component';
import { ProductionLineComponent } from './production-line/production-line.component';
import { AppsComponent } from './apps/app.component';
import { ReportTraceabilityComponent } from './report-traceability/report-traceability.component';
import { CustomerTabComponent } from './customers/cutomer-tab/customer-tab.component';
import { VendorTabComponent } from './vendors/vendor-tab/vendor-tab.component';
import { ReportBatchnoBalanceComponent } from './report-batchno-balance/report-batchno-balance.component';
import { ReportProductionComponent } from './report-production/report-production.component';
import { ReportCustomerByInvoiceWithPaymentComponent } from './report-customer-by-invoice-with-payment/report-customer-by-invoice-with-payment.component';
import { ReportProductionOrderComponent } from './report-production-order/report-production-order.component';
import { ReportProfitByInvoiceComponent } from './report-profit-by-invoice/report-profit-by-invoice.component';
import { CashFlowTemplateComponent } from './cash-flow-template/cash-flow-template.component';
import { CreateComponent as CreateCashFlowTemplateComponent } from './cash-flow-template/create/create.component';
import { UpdateComponent as UpdateCashFlowTemplateComponent } from './cash-flow-template/update/update.component';
import { ReportDirectCashFlowComponent } from './report-direct-cash-flow/report-direct-cash-flow.component';
import { LocationTabComponent } from './locations/location-tab/location-tab.component';
import { ItemPriceCardComponent } from './item-prices/item-price-card.component';
import { JounalTransactionTypeComponent } from './journal-transaction-type/jounal-transaction-type.component';
import { KitchenOrderComponent } from './kitchen-order/kitchen-order.component';
import { CreateKitchenOrderComponent } from './kitchen-order/create-kitchen-order/create-kitchen-order.component';
import { ItemIssueKitchenOrderComponent } from './item-issue-kitchen-order/item-issue-kitchen-order.component';
import { ViewKitchenOrderComponent } from './kitchen-order/view-kitchen-order/view-kitchen-order.component';
import { EditKitchenOrderComponent } from './kitchen-order/edit-kichen-order/edit-kitchen-order.component';
import { PhysicalCountTabComponent } from './physical-counts/physical-count-tab/physical-count-tab.component';
import { ItemIssuePhysicalCountComponent } from './item-issue-physical-count/item-issue-physical-count.component';
import { ItemReceiptPhysicalCountComponent } from './item-receipt-physical-count/item-receipt-physical-count.component';
import { FillInPhysicalCountComponent } from './physical-counts/fill-in/fill-in.component';
import { TrialBalanceComponent } from './report-trial-balance/trial-balance.component';
import { NewCardComponent } from './cards/card.component';
import { DeliveryScheduleComponent } from './delivery-schedules/delivery-schedules.component';
import { CreateDeliveryScheduleComponent } from './delivery-schedules/create-delivery-schedule/create-delivery-schedule.component';
import { ViewDeliveryScheduleComponent } from './delivery-schedules/view-delivery-schedule/view-delivery-schedule.component';
import { EditDeliveryScheduleComponent } from './delivery-schedules/edit-delivery-schedule/edit-delivery-schedule.component';
import { ReportDeliveryScheduleDetailComponent } from './report-delivery-schedule-detail/report-delivery-schdule-detail.component';
import { ReportDeliveryScheduleSummaryComponent } from './report-delivery-schedule-summary/report-delivery-schdule-summary.component';
import { ReportSaleOrderByItemPropertyComponent } from './report-sale-order-by-item-property/report-sale-order-by-item-property.component';
import { ReportDeliveryScheduleByItemPropertyComponent } from './report-delivery-schedule-by-item-property/report-delivery-schedule-by-item-property.component';
import { ReportSaleInvoiceByItemPropertyComponent } from './report-saleinvoice-by-item-property/report-saleinvoice-by-item-property.component';
import { ReportPurchaseByItemPropertyComponent } from './report-purchase-by-item-property/report-purchase-by-item-property.component';
import { PurchasePriceCardComponent } from './purchae-prices/purchase-price-card.component';
import { TestParameterComponent } from './test-parameter/test-parameter.component';
import { QCTestTemplateComponent } from './qc-test-template/qc-test-template.component';
import { QCSampleComponent } from './qc-sample/qc-sample.component';
import { LabTestRequestComponent } from './lab-test-request/lab-test-request.component';
import { CreateLabTestRequestComponent } from './lab-test-request/create-lab-test-request.component';
import { EditLabTestRequestComponent } from './lab-test-request/edit-lab-test-request.component';
import { LabTestResultComponent } from './lab-test-result/lab-test-result.component';
import { CreateLabTestResultComponent } from './lab-test-result/create-lab-test-result.component';
import { EditLabTestResultComponent } from './lab-test-result/edit-lab-test-result.component';
import { ReportQCTestComponent } from './report-qc-test/report-qc-test.component';


@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                children: [
                   // { path: 'dashboard', component: DashboardComponent, data: { permission: 'Pages.Tenant.Dashboard' } },
                    { path: 'apps', component: AppsComponent, data: { permission: 'Pages.Tenant.App'} },
                    {
                        path: 'chart-of-accounts',
                        component: ChartOfAccountComponent,
                        data: { permission: PermissionName.tenant.setup.chartOfAccount.get },
                    },
                    {
                        path: 'company-profile',
                        component: CompanyProfileComponent,
                        data: { permission: PermissionName.tenant.setup.companyProfile.get }
                    },
                    {
                        path: 'company-profile/edit',
                        component: EditCompanyProfileComponent,
                        data: { permission: PermissionName.tenant.setup.companyProfile.update }
                    },
                    {
                        path: 'items',
                        //component: ItemsComponent,
                        component: ItemTabComponent,
                        data: { permission: PermissionName.tenant.setup.items.get }
                    },
                    //{
                    //    path: 'item-property',
                    //    component: ItemPropertiesComponent,
                    //    data: { permission: PermissionName.tenant.setup.itemProperties.get }
                    //},

                    {
                       path: 'item-price',
                       component: ItemPriceCardComponent,
                       data: { permission: PermissionName.tenant.customers.itemPrices.get }, 
                        
                    },
                    {
                        path: 'item-price/create',
                        data: {permission: PermissionName.tenant.customers.itemPrices.create},
                        component: CreateItemPriceModalComponent
                    }, 
                    {
                        path: 'item-price/edit/:id',                               
                        data: {permission: PermissionName.tenant.customers.itemPrices.update},
                        component: EditItemPriceModalComponent
                    },

                    {
                        path: 'purchase-price',
                        component: PurchasePriceCardComponent,
                        data: { permission: PermissionName.tenant.vendors.purchasePrices.get },

                    },

                    {
                        path: 'taxs',
                        component: TaxsComponent,
                        data: { permission: PermissionName.tenant.setup.tax.get },
                    },
                    {
                        path: 'test-parameter',
                        component: TestParameterComponent,
                        data: { permission: PermissionName.tenant.qcTest.testParameters.get },
                    },
                    {
                        path: 'qc-test-template',
                        component: QCTestTemplateComponent,
                        data: { permission: PermissionName.tenant.qcTest.qcTestTemplates.get },
                    },
                    {
                        path: 'class',
                        component: ClassComponent,
                        data: { permission: PermissionName.tenant.setup.class.get },
                    },

                    {
                        path: 'payment-methods',
                        component: PaymentMethodComponent,
                        data: { permission: PermissionName.tenant.setup.paymentMethods.get },
                    },
                    {
                        path: 'exchange-rates',
                        component: ExchangeRateComponent,
                        data: { permission: PermissionName.tenant.setup.exchanges.get },
                    },
                    {
                        path: 'qc-sample',
                        component: QCSampleComponent,
                        data: { permission: PermissionName.tenant.qcTest.qcSample.get },
                    },
                    {
                        path: 'lab-test-request',
                        data: { permission: PermissionName.tenant.qcTest.labTestRequest.get },
                        children: [
                            {
                                path: '',
                                component: LabTestRequestComponent,
                            },
                            {
                                path: 'create',
                                data: { permission: PermissionName.tenant.qcTest.labTestRequest.create },
                                component: CreateLabTestRequestComponent
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.qcTest.labTestRequest.update },
                                component: EditLabTestRequestComponent
                            }
                        ]
                    },
                    {
                        path: 'lab-test-result',
                        data: { permission: PermissionName.tenant.qcTest.labTestResult.get },
                        children: [
                            {
                                path: '',
                                component: LabTestResultComponent,
                            },
                            {
                                path: 'create',
                                data: { permission: PermissionName.tenant.qcTest.labTestResult.create },
                                component: CreateLabTestResultComponent
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.qcTest.labTestResult.update },
                                component: EditLabTestResultComponent
                            }
                        ]
                    },
                    {
                        path: 'userGroups',
                        component: UserGroupsComponent,
                        data: { permission: PermissionName.tenant.administrator.userGroups.get },
                    },
                    {
                        path: 'user-activities',
                        component: UserActivitiesComponent,
                        data: { permission: PermissionName.tenant.userActivies.get },
                    },
                    {
                        path: 'point-of-sales',
                        component: POSComponent,
                        data: { permission: PermissionName.tenant.pos.pos},
                        // children: [{

                        //     path: 'create',
                        //     data: {permission: PermissionName.tenant.customers.saleOrder.create},
                        //     component: CreatePayComponent
                        // }]
                    },
                    {
                        path: 'point-of-sales/create/:id',
                        component: ViewPayComponent,
                        data: { }
                    },
                    {
                        path: 'point-of-sales/viewSaleReturn/:id',
                        component: ViewSaleReturnComponent,
                        data: { }
                    },

                    // {
                    //     path: 'location',
                    //     component: LocationsComponent,
                    //     data: { permission: PermissionName.tenant.setup.location.get },
                    // },
                    {
                        path: 'location',                      
                        component: LocationTabComponent,                    
                        data: { permission: PermissionName.tenant.setup.location.get },
                    },
                    // {
                    //     path: 'lots',
                    //     component: LotsComponent,
                    //     data: { permission: PermissionName.tenant.setup.lot.get },
                    // },
                    {
                        path: 'vendors',
                        component: VendorTabComponent,//VendorsComponent,
                        data: { permission:[PermissionName.tenant.setup.vendors.get,PermissionName.tenant.vendors.vendor.get] }
                    },

                    {
                        path: 'sale-orders',
                        data: { permission: PermissionName.tenant.customers.saleOrder.get },
                        children: [
                            {
                                path: '',
                                component: SaleOrdersComponent,
                            }, {
                                path: 'detail/:id',
                                data: { permission: PermissionName.tenant.customers.saleOrder.detail },
                                component: ViewSaleOrderComponent
                            }, {
                                path: 'create',
                                data: { permission: PermissionName.tenant.customers.saleOrder.create },
                                component: CreateSaleOrderComponent
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.customers.saleOrder.update },
                                component: EditSaleOrderComponent
                            }
                        ]
                    },

                    {
                        path: 'delivery-schedules',
                        data: { permission: PermissionName.tenant.customers.deliverySchedule.get },
                        children: [
                            {
                                path: '',
                                component: DeliveryScheduleComponent,
                            },
                             {
                                path: 'detail/:id',
                                data: { permission: PermissionName.tenant.customers.deliverySchedule.detail },
                                component: ViewDeliveryScheduleComponent
                            }, 
                            {
                                path: 'create',
                                data: { permission: PermissionName.tenant.customers.deliverySchedule.create },
                                component: CreateDeliveryScheduleComponent
                            },
                            {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.customers.deliverySchedule.update },
                                component: EditDeliveryScheduleComponent
                            }
                        ]
                    },


                    {
                        path: 'card',
                        data: { permission: PermissionName.tenant.customers.card.get },
                        children: [
                            {
                                path: '',
                                component: NewCardComponent,
                            },                          
                        ]
                    },




                    { path: 'form-template', component: InvoiceEditorComponent, data: { permission: PermissionName.tenant.customers.invoiceTemplate.page } }, 
                    {
                        path: 'cash-flow-template',
                        data: { permission: PermissionName.tenant.setup.cashFlowTemplate.get },
                        children: [
                            {
                                path: '',
                                component: CashFlowTemplateComponent,
                            },
                            {
                                path: 'create',
                                data: { permission: PermissionName.tenant.setup.cashFlowTemplate.create },
                                component: CreateCashFlowTemplateComponent
                            },
                            {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.customers.saleOrder.update },
                                component: UpdateCashFlowTemplateComponent
                            }
                        ]
                    },
                    {
                        path: 'customers',
                       // component: CustomersComponent, 
                        component: CustomerTabComponent,                    
                        data: { permission:[PermissionName.tenant.setup.customers.get,PermissionName.tenant.customers.customer.get] }
                    },
                    // {
                    //     path: 'customerTypes',
                    //     component: CustomerTypeComponent,
                    //     data: { permission: PermissionName.tenant.setup.customerTypes.get }
                    // },

                    // {
                    //     path: 'vendorTypes',
                    //     component: VendorTypeComponent,
                    //     data: { permission: PermissionName.tenant.setup.vendorTypes.get }
                    // },

                    {
                        path: 'saleTypes',
                        component: TransactionSaleTypeComponent,
                        data: { permission: PermissionName.tenant.setup.transactionTypes.get }
                    },
                    /******* Start Route For Vendor Module ************/
                    {
                        path: 'purchase-orders',
                        component: PurchaseOrdersComponent,
                        data: { permission: PermissionName.tenant.vendors.purchaseOrder.get }
                    },
                    {
                        path: 'purchase-orders/detail/:id',
                        component: PurchaseOrderViewDetailComponent,
                        data: { permission: PermissionName.tenant.vendors.purchaseOrder.detail }
                    },
                    {
                        path: 'purchase-orders/create',
                        component: PurchaseOrderCreateComponent,
                        data: { permission: PermissionName.tenant.vendors.purchaseOrder.create }
                    },
                    {
                        path: 'purchase-orders/edit/:id',
                        component: PurchaseOrderEditComponent,
                        data: { permission: PermissionName.tenant.vendors.purchaseOrder.update }
                    },
                    {
                        path: 'item-receipts',
                        children: [{
                            path: '',
                            component: ItemReceiptComponent,
                            data: { permission: PermissionName.tenant.vendors.itemReceipt.get },
                        }, {
                            path: 'detail/:id', component: ItemReceiptViewDetailComponent
                        }, {
                            path: 'create', component: ItemReceiptCreateComponent
                        }, {
                            path: 'edit/:id', component: ItemReceiptEditComponent
                        }
                        ]
                    },
                    {
                        path: 'item-receipt-adjustments',
                        children: [
                            {
                                path: 'detail/:id', component: ItemReceiptAdjustmentsComponent
                            }, {
                                path: 'create', component: ItemReceiptAdjustmentsCreateComponent
                            }, {
                                path: 'edit/:id', component: ItemReceiptAdjustmentsEditComponent
                            }
                        ]
                    },
                    {
                        path: 'item-receipt-others',
                        children: [
                            {
                                path: 'detail/:id', component: ItemReceiptOthersComponent
                            }, {
                                path: 'create', component: CreateItemReceiptOthersComponent
                            }, {
                                path: 'edit/:id', component: EditItemReceiptOthersComponent
                            }
                        ]
                    },
                    {
                        path: 'item-receipt-customer-credit',
                        children: [
                            {
                                path: 'detail/:id', component: ItemReceiptCustomerCreditsComponent,
                                //data: {
                                //    permission: PermissionName.tenant.vendors.itemReceiptCustomerCredit.detail || PermissionName.tenant.inventory.inventoryTransaction.createItemReceipt_fromCustomerCredit
                                //}
                            }, {
                                path: 'create', component: ItemReceiptCustomerCreditCreateComponent,
                                //data: {
                                //    permission: PermissionName.tenant.vendors.itemReceiptCustomerCredit.create || PermissionName.tenant.inventory.inventoryTransaction.createItemReceipt_fromCustomerCredit
                                //}
                            }, {
                                path: 'edit/:id', component: ItemReceiptCustomerCreditEditComponent,
                                //data: {
                                //    permission: PermissionName.tenant.vendors.itemReceiptCustomerCredit.update || PermissionName.tenant.inventory.inventoryTransaction.createItemReceipt_fromCustomerCredit
                                //}
                            }
                        ]
                    },
                    {
                        path: 'item-receipt-transfers',
                        children: [
                            {
                                path: 'detail/:id', component: ItemReceiptTransfersComponent
                            }, {
                                path: 'create', component: CreateItemReceiptTransferComponent
                            }, {
                                path: 'edit/:id', component: EditItemReceiptTransferComponent
                            }
                        ]
                    },

                    {
                        path: 'item-receipt-productions',
                        children: [
                            {
                                path: 'detail/:id', component: ItemReceiptProductionOrdersComponent
                            }, {
                                path: 'create', component: CreateItemReceiptProductionOrderComponent
                            }, {
                                path: 'edit/:id', component: EditItemReceiptProductionOrderComponent
                            }
                        ]
                    },
                    {
                        path: 'bills',
                        children: [
                            {
                                path: '',
                                component: BillComponent,
                                data: { permission: PermissionName.tenant.vendors.bill.get },
                            }, {
                                path: 'detail/:id', component: BillViewDetailComponent
                            }, {
                                path: 'create', component: BillCreateComponent
                            }, {
                                path: 'edit/:id', component: BillEditComponent
                            }
                        ]
                    },

                    {
                        path: 'vendor-credits',
                        data: { permission: PermissionName.tenant.vendors.bill.detail },
                        children: [{
                            path: 'detail/:id', component: VendorCreditDetail,
                            data: { permission: PermissionName.tenant.vendors.bill.detail }
                        }, {
                            path: 'create', component: VendorCreditCreate,
                                data: { permission: PermissionName.tenant.vendors.bill.create }
                        }, {
                            path: 'edit/:id', component: VendorCreditEdit,
                                data: { permission: PermissionName.tenant.vendors.bill.update }
                        }
                        ]
                    },
                    {
                        path: 'item-issue-vendor-credit',
                        children: [
                            {
                                path: 'detail/:id', component: ItemIssueVendorCreditsComponent,
                                //data: {
                                //    permission: PermissionName.tenant.customers.itemIssueVendorCredit.detail || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromVendorCredit
                                //}
                            }, {
                                //data: {
                                //    permission: PermissionName.tenant.customers.itemIssueVendorCredit.create || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromVendorCredit
                                //},
                                path: 'create', component: CreateItemIssueVendorCreditsComponent
                            }, {
                                //data: {
                                //    permission: PermissionName.tenant.customers.itemIssueVendorCredit.update || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromVendorCredit
                                //},
                                path: 'edit/:id', component: EditItemIssueVendorCreditsComponent
                            }
                        ]
                    },
                    /******** Start Route for Inventory Module **********/
                    {
                        path: 'transfer-orders',
                        children: [
                            {
                                path: '',
                                component: TransferOrdersComponent,
                                data: { permission: PermissionName.tenant.inventory.transferOrder.get },
                            }, {
                                path: 'detail/:id',
                                component: ViewTransferOrdersComponent,
                                    //data: {
                                    //    permission: PermissionName.tenant.inventory.transferOrder.detail || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromTransfer
                                    //}
                            }, {
                                path: 'create',
                                component: CreateTransferOrdersComponent,
                                    //data: {
                                    //    permission: PermissionName.tenant.inventory.transferOrder.create || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromTransfer
                                    //},
                            }, {
                                path: 'edit/:id',
                                //data: {
                                //    permission: PermissionName.tenant.inventory.transferOrder.update || PermissionName.tenant.inventory.inventoryTransaction.createItemIssue_fromTransfer
                                //},
                                component: EditTransferOrdersComponent
                            }
                        ]
                    },
                    {
                        path: 'physical-count',
                        data: { permission: PermissionName.tenant.inventory.physical.get },
                        children: [{
                            path: '',
                            component: PhysicalCountTabComponent,
                        }, {
                            path: 'detail/:id',
                            component: ViewDetailPhysicalCountComponent,
                            data: { permission: PermissionName.tenant.inventory.physical.detail }
                        }, {
                            path: 'create',
                            component: CreatePhysicalCountComponent,
                            data: { permission: PermissionName.tenant.inventory.physical.create },
                        }, {
                            path: 'edit/:id',
                            data: { permission: PermissionName.tenant.inventory.physical.update },
                            component: EditPhysicalCountComponent
                            },
                        {
                            path: 'fill-in/:id',
                            data: { permission: PermissionName.tenant.inventory.physical.fillIn },
                            component: FillInPhysicalCountComponent
                        },
                        {
                            path: 'view-item-issue/:id',
                            data: { permission: PermissionName.tenant.inventory.physical.detail },
                            component: ItemIssuePhysicalCountComponent
                        },
                        {
                            path: 'view-item-receipt/:id',
                            data: { permission: PermissionName.tenant.inventory.physical.detail },
                            component: ItemReceiptPhysicalCountComponent
                        }
                        ]
                    },

                    {
                        path: 'jounal-transaction-type',
                        data: { permission: PermissionName.tenant.inventory.journalTransactionType.get },
                        children: [{
                            path: '',
                            component: JounalTransactionTypeComponent,
                        },                        
                        ]
                    },

                    {
                        path: 'kitchen-order',
                        data: { permission: PermissionName.tenant.inventory.kitchenOrder.get },
                        children: [{
                            path: '',
                            component: KitchenOrderComponent,
                        },
                        {
                            path: 'detail/:id',
                            component: ViewKitchenOrderComponent,
                            data: { permission: PermissionName.tenant.inventory.kitchenOrder.detail }
                        },
                        {
                            path: 'edit/:id',
                            component: EditKitchenOrderComponent,
                            data: { permission: PermissionName.tenant.inventory.kitchenOrder.update }
                        },
                        {
                            path: 'create',
                            component: CreateKitchenOrderComponent,
                            data: { permission: PermissionName.tenant.inventory.kitchenOrder.create }
                        },
                        ]
                    },


                    
                    {
                        path: 'pay-bills',
                        data: { permission: PermissionName.tenant.vendors.payBill.get },
                        children: [{
                            path: '',
                            //component: PayBillComponent,
                            component: PayBillTabComponent,
                        }, {
                            path: 'detail/:id', component: ViewDetailPayBillsComponent, data: { permission: PermissionName.tenant.vendors.payBill.detail }
                        }, {
                            path: 'create', component: CreatePayBillsComponent, data: { permission: PermissionName.tenant.vendors.payBill.create }
                        },
                        {
                            path: 'create/:id', component: CreatePayBillsComponent, data: { permission: PermissionName.tenant.vendors.payBill.create }
                        }, {
                            path: 'edit/:id', component: EditPayBillsComponent, data: { permission: PermissionName.tenant.vendors.payBill.update }
                        }
                        ]
                    },
                    /** item issue **/
                    {
                        path: 'item-issues',
                        children: [
                            {
                                path: '',
                                component: ItemIssuesComponent,
                                data: { permission: PermissionName.tenant.customers.itemIssue.get },
                            }, {
                                path: 'detail/:id',
                                //data: { permission: PermissionName.tenant.customers.itemIssue.detail },
                                component: ViewItemissueComponent
                            }, {
                                path: 'create',
                                //data: { permission: PermissionName.tenant.customers.itemIssue.create },
                                component: CreateItemissueComponent
                            }, {
                                path: 'edit/:id',
                                //data: { permission: PermissionName.tenant.customers.itemIssue.update },
                                component: EditItemissueComponent
                            }
                        ]
                    },
                    /******** Start Route for Accounting Module **********/
                    {
                        path: 'general-journal',
                        data: { permission: PermissionName.tenant.accounting.generalJournal.get },
                        children: [{
                            path: '',
                            component: JournalComponent,
                        }, {
                            path: 'detail/:id', component: JournalViewDetailComponent
                        }, {
                            path: 'create', component: JournalCreateComponent
                        }, {
                            path: 'edit/:id', component: JournalEditComponent
                        }
                        ]
                    },

                    {
                        path: 'close-period',
                        data: { permission: PermissionName.tenant.closePeriod.get },
                        children: [{
                            path: '',
                            component: ClosePeriodsComponent,
                        }, {
                            path: 'create', component: CreateClosePeriodComponent
                            }
                        ]
                    },
                    {
                        path: 'lock-transaction',
                        data: { permission: PermissionName.tenant.accounting.lockTransaction.get},
                        children: [{
                            path: '',
                            component: LockComponent,
                        }]
                    },
                    /***************** Bank Transaction route ************************/
                    {
                        path: 'bank-transactions',
                        data: { permission: PermissionName.tenant.bank.bankTransaction.get },
                        children: [
                            {
                                path: '',
                                component: BankTransactionsComponent,
                            }, {
                                path: 'deposit',
                                children: [
                                    {
                                        path: 'detail/:id',
                                        data: { permission: PermissionName.tenant.bank.deposit.detail },
                                        component: DepositViewDetailComponent,
                                    }, {
                                        path: 'create',
                                        data: { permission: PermissionName.tenant.bank.deposit.create },
                                        component: CreateDepositComponent
                                    }, {
                                        path: 'edit/:id',
                                        data: { permission: PermissionName.tenant.bank.deposit.update },
                                        component: UpdateDepositComponent
                                    }
                                ]
                            },
                            {
                                path: 'withdraw',
                                children: [
                                    {
                                        path: 'detail/:id',
                                        data: { permission: PermissionName.tenant.bank.withdraw.detail },
                                        component: WithdrawsComponent,
                                    }, {
                                        path: 'create',
                                        data: { permission: PermissionName.tenant.bank.withdraw.create },
                                        component: CreateWithdrawComponent
                                    }, {
                                        path: 'edit/:id',
                                        data: { permission: PermissionName.tenant.bank.withdraw.update },
                                        component: UpdateWithdrawComponent
                                    }
                                ]
                            },
                        ]
                    },
                    {
                        path: 'bank-transfers',
                        data: { permission: PermissionName.tenant.bank.bankTransfer.get },
                        children: [
                            {
                                path: '',
                                component: BankTransfersComponent,
                            }, {
                                path: 'detail/:id',
                                component: ViewDetailBankTransferComponent,
                                data: { permission: PermissionName.tenant.bank.bankTransfer.getDetail }
                            }, {
                                path: 'create',
                                component: CreateBankTransferComponent,
                                data: { permission: PermissionName.tenant.bank.bankTransfer.create },
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.bank.bankTransfer.update },
                                component: UpdateBankTransferComponent
                            }
                        ]
                    },
                    /******** Start Route for Reporting Module **********/
                    //{
                    //    path: 'report-journal',
                    //    component: ReportJournalComponent,
                    //    data: { permission: PermissionName.tenant.report.generalJournal.get }
                    //},
                    {
                        path: 'reports',
                        data: { permission: PermissionName.tenant.report.main },
                        children: [
                            {
                                path: '',
                                component: ReportsComponent,
                            }, {
                                path: 'inventory-transaction',
                                component: ReportInventoryTransactionComponent,
                                data: { permission: PermissionName.tenant.report.inventoryTransaction.get }
                            },
                            {
                                path: 'inventory-valuation-summary',
                                component: ReportInventoryComponent,
                                data: { permission: PermissionName.tenant.report.inventory.get }
                            },
                            {
                                path: 'stock-balance-summary',
                                component: ReportStockBalanceComponent,
                                data: { permission: PermissionName.tenant.report.stockbalance.get }
                            },
                            {
                                path: 'asset-balance',
                                component: ReportAssetBalanceComponent,
                                data: { permission: PermissionName.tenant.report.assetbalance.get }
                            },
                            {
                                path: 'asset-item-detail',
                                component: ReportAssetItemDetailComponent,
                                data: { permission: PermissionName.tenant.report.assetbalance.get }
                            },
                            {
                                path: 'batch-no-traceability',
                                component: ReportTraceabilityComponent,
                                data: { permission: PermissionName.tenant.report.traceability.get }
                            },
                            {
                                path: 'batch-no-balance',
                                component: ReportBatchnoBalanceComponent,
                                data: { permission: PermissionName.tenant.report.batchNoBalance.get }
                            },
                            {
                                path: 'production',
                                component: ReportProductionComponent,
                                data: { permission: PermissionName.tenant.report.production.get }
                            },
                            {
                                path: 'production-order',
                                component: ReportProductionOrderComponent,
                                data: { permission: PermissionName.tenant.report.productionOrder.get }
                            },
                            {
                                path: 'profit-loss',
                                component: ProfitLossComponent,
                                data: {
                                    permission: PermissionName.tenant.report.profitLoss.get
                                }
                            }, {
                                path: 'balance-sheet',
                                component: BalanceSheetComponent,
                                data: { permission: PermissionName.tenant.report.balanceSheet.get }
                            }, {
                                path: 'trial-balance',
                                component: TrialBalanceComponent,
                                data: { permission: PermissionName.tenant.report.trialBalance.get }
                            }, {
                                path: 'journal',
                                component: ReportJournalComponent,
                                data: { permission: PermissionName.tenant.report.generalJournal.get }
                            }, {
                                path: 'ledger',
                                component: ReportLedgerComponent,
                                data: { permission: PermissionName.tenant.report.ledger.get }
                            },
                            {
                                path: 'cash-flow',
                                component: ReportCashFlowComponent,
                                data: { permission: PermissionName.tenant.report.cashFlow.get }
                            },
                            {
                                path: 'direct-cash-flow',
                                component: ReportDirectCashFlowComponent,
                                data: { permission: PermissionName.tenant.report.cashFlow.get }
                            },
                            {
                                path: 'cash',
                                component: ReportCashComponent,
                                data: { permission: PermissionName.tenant.report.cash.get }
                            },
                            {
                                path: 'purchasing',
                                component: ReportPurchasingComponent,
                                data: { permission: PermissionName.tenant.report.purchasing.get }
                            },
                            {
                                path: 'sale-invoice',
                                component: ReportSaleinvoiceComponent,
                                data: { permission: PermissionName.tenant.report.saleInvoice.get }
                            },
                            {
                                path: 'sale-invoice-detail',
                                component: ReportSaleinvoiceDetailComponent,
                                data: { permission: PermissionName.tenant.report.saleInvoiceDetail.get }
                            },
                            {
                                path: 'sale-invoice-by-item-property',
                                component: ReportSaleInvoiceByItemPropertyComponent,
                                data: { permission: PermissionName.tenant.report.saleInvoiceByItemProperty.get }
                            },
                            {
                                path: 'sale-return',
                                component: ReportSaleReturnComponent,
                                data: { permission: PermissionName.tenant.report.saleReturn.get }
                            },

                            {
                                path: 'inventory-valuation-detail',
                                component: ReportInventoryDetailComponent,
                            },
                            {
                                path: "customer-aging",
                                component: ReportCustomerAgingComponent,
                                data: { permission: PermissionName.tenant.report.customerAging.get }
                            },
                            {
                                path: "customer-by-invoice",
                                component: ReportCustomerByInvoiceComponent,
                                data: { permission: PermissionName.tenant.report.customerByInvoice.get }
                            },
                            {
                                path: "ar-by-invoice-payment",
                                component: ReportCustomerByInvoiceWithPaymentComponent,
                                data: { permission: PermissionName.tenant.report.arByInvoiceWithPayment.get }
                            },
                            {
                                path: "vendor-aging",
                                component: ReportVendorAgingComponent
                            },
                            {
                                path: "vendor-by-bill",
                                component: ReportVendorByBillComponent
                            },
                            {
                                path: 'purchase-by-item-property',
                                component: ReportPurchaseByItemPropertyComponent,
                                data: { permission: PermissionName.tenant.report.purchaseByItemProperty.get }
                            },
                            {
                                path: "purchase-order-summary",
                                component: ReportPurchaseOrderSummaryComponent
                            },
                            {
                                path: "sale-order-summary",
                                component: ReportSaleOrderSummaryComponent
                            },
                            {
                                path: "sale-order-detail",
                                component: ReportSaleOrderDetailComponent
                            },
                            {
                                path: "sale-order-by-item-property",
                                component: ReportSaleOrderByItemPropertyComponent
                            },
                            {
                                path: "profit-by-invoice",
                                component: ReportProfitByInvoiceComponent
                            },

                            {
                                path: "delivery-schedule-detail",
                                component: ReportDeliveryScheduleDetailComponent
                            },
                            {
                                path: "delivery-schedule-summary",
                                component: ReportDeliveryScheduleSummaryComponent
                            },
                            {
                                path: "delivery-schedule-by-item-property",
                                component: ReportDeliveryScheduleByItemPropertyComponent
                            },
                            {
                                path: 'qc-test-report',
                                component: ReportQCTestComponent,
                                data: { permission: PermissionName.tenant.report.qcTest.get },
                            },
                        ]
                    },
                    {
                        path: 'item-issue-transfers',
                        children: [
                            {
                                path: 'detail/:id', component: ItemIssueTransfersComponent
                            }, {
                                path: 'create', component: CreateItemIssueTransferComponent
                            }, {
                                path: 'edit/:id', component: EditItemIssueTransferComponent
                            }
                        ]
                    },
                    {
                        path: 'item-issue-productions',
                        children: [
                            {
                                path: 'detail/:id', component: ItemissueProductionOrderComponent
                            }, {
                                path: 'create', component: CreateItemissueProductionOrderComponent
                            }, {
                                path: 'edit/:id', component: EditItemissueProductionOrderComponent
                            }
                        ]
                    },

                    {
                        path: 'item-issue-kitchen-orders',
                        children: [
                            {
                                path: 'detail/:id', component: ItemIssueKitchenOrderComponent
                            }, 
                        ]
                    },

                    {
                        path: 'item-issue-others',
                        children: [
                            {
                                path: 'detail/:id', component: ItemIssueOthersComponent
                            }, {
                                path: 'create', component: CreateItemIssueOtherComponent
                            }, {
                                path: 'edit/:id', component: UpdateItemIssueOtherComponent
                            }
                        ]
                    },
                    {
                        path: 'item-issue-adjustments',
                        children: [
                            {
                                path: 'detail/:id', component: ItemIssueAdjustmentsComponent
                            }, {
                                path: 'create', component: CreateItemIssueAdjustmentComponent
                            }, {
                                path: 'edit/:id', component: EditItemIssueAdjustmentComponent
                            }
                        ]
                    },
                    {
                        path: 'inventory-transactions',
                        component: InventoryTransactionComponent,
                        data: { permission: PermissionName.tenant.inventory.inventoryTransaction.get }
                    },
                    {
                        path: 'invoices',
                        data: { permission: PermissionName.tenant.customers.invoice.get },
                        children: [
                            {
                                path: '',
                                component: InvoiceSaleOrderComponent,
                            }, {
                                path: 'detail/:id',
                                data: { permission: PermissionName.tenant.customers.invoice.detail },
                                component: ViewInvoiceComponent
                            }, {
                                path: 'create',
                                data: { permission: PermissionName.tenant.customers.invoice.create },
                                component: CreateInvoiceComponent
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.customers.invoice.update },
                                component: EditInvoiceComponent
                            }
                        ]
                    },
                    {
                        path: 'customers-credit',
                        //data: { permission: PermissionName.tenant.customers.customerCredit.get },
                        children: [
                            //{
                            //    path: '',
                            //    component: InvoiceComponent,
                            //},
                            {
                                path: 'detail/:id',
                                data: { permission: PermissionName.tenant.customers.invoice.detail },
                                component: CustomerCreditsComponent
                            }, {
                                path: 'create',
                                data: { permission: PermissionName.tenant.customers.invoice.create },
                                component: CustomerCreditCreateComponent
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.customers.invoice.update },
                                component: CustomerCreditEditComponent
                            }
                        ]
                    },
                    {
                        path: 'receive-payments',
                        data: { permission: PermissionName.tenant.customers.receivePayment.get },
                        children: [{
                            path: '',
                            //component: ReceivePaymentComponent,
                            component: ReceivePaymentTabComponent,
                        }, {
                            path: 'detail/:id', component: ViewReceivePaymentComponent, data: { permission: PermissionName.tenant.customers.receivePayment.detail }
                        }, {
                            path: 'create', component: CreateReceivePaymentComponent, data: { permission: PermissionName.tenant.customers.receivePayment.create }
                        },
                        {
                            path: 'create/:id', component: CreateReceivePaymentComponent, data: { permission: PermissionName.tenant.customers.receivePayment.create }
                        }, {
                            path: 'edit/:id', component: EditReceivePaymentComponent, data: { permission: PermissionName.tenant.customers.receivePayment.update }
                        }
                        ]
                    },
                    {
                        path: 'product-orders',
                        data: { permission: PermissionName.tenant.Productions.productionOrder.get },
                        children: [
                            {
                                path: '',
                                component: ProductOrdersComponent,
                            }, {
                                path: 'detail/:id',
                                component: ProductOrderViewDetailComponent,
                                data: { permission: PermissionName.tenant.Productions.productionOrder.getDetail }
                            }, {
                                path: 'create',
                                component: CreateProductOrderComponent,
                                data: { permission: PermissionName.tenant.Productions.productionOrder.create },
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.Productions.productionOrder.update },
                                component: EditProductOrderComponent
                            }
                        ]
                    },
                    {
                        path: 'production-plan',
                        data: { permission: PermissionName.tenant.Productions.productionPlan.get },
                        children: [
                            {
                                path: '',
                                component: ProductionPlanComponent,
                            }, {
                                path: 'detail/:id',
                                component: ViewProductionPlanComponent,
                                data: { permission: PermissionName.tenant.Productions.productionPlan.getDetail }
                            }, {
                                path: 'create',
                                component: CreateProductionPlanComponent,
                                data: { permission: PermissionName.tenant.Productions.productionPlan.create },
                            }, {
                                path: 'edit/:id',
                                data: { permission: PermissionName.tenant.Productions.productionPlan.update },
                                component: EditProductionPlanComponent
                            }
                        ]
                    },
                    {
                        path: 'production-process',
                        data: { permission: PermissionName.tenant.Productions.productionProcess.get },
                        children: [
                            {
                                path: '',
                                component: ProductionProcessComponent,
                            },
                        ]
                    },
                    {
                        path: 'production-line',
                        data: { permission: PermissionName.tenant.Productions.productionLine.get },
                        children: [
                            {
                                path: '',
                                component: ProductionLineComponent,
                            },
                        ]
                    }
                ],
            }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class MainRoutingModule { }
