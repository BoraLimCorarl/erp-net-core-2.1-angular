
import { Component, Injector, OnInit, ViewEncapsulation } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LongTimeCacheService } from '../shared/cache.service';
import { SetupDataServiceSubscribeComponent } from '../setup-data-service-subscribe/setup-data-service-subscribe.component';
import { BsModalService } from 'ngx-bootstrap';

@Component({
    selector: 'app-apps',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()],
    providers: [LongTimeCacheService]
})
export class AppsComponent extends AppComponentBase implements OnInit {

    listItemHeaders = [];
    promotionCacheName: string = "promotion-cache";
    promotionClose: boolean;
    link = {
        facebookUrl: '',
        telegramUrl: '',
        youtubeUrl: '',
        tutorialURL:''
    };

    appName: string;

    constructor(injector: Injector,
        private _cacheService: LongTimeCacheService,
        private modalService: BsModalService
    ) {
        super(injector);

    }

    getCache() {
        let cache = this._cacheService.getCache(this.promotionCacheName);
        if (cache) {
            this.promotionClose = cache && cache == true;
        }
    }

    ngOnInit() {

        this.getCache();

        this.appName = this.appSession.application.name;

        this.link = {
            facebookUrl: this.appSession.application.facebookURL,
            telegramUrl: this.appSession.application.telegramURL,
            youtubeUrl: this.appSession.application.youtubeURL,
            tutorialURL: this.appSession.application.tutorialURL
        };

        this.listItemHeaders = [

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.pos.pos),
                title: this.l("POS"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.pos.pos),
                        title: this.l("POS"),
                        icon: "icon-POS",
                        state: "/app/main/point-of-sales",
                        iconColor: "#fc6c0c",

                    },
                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.main),
                title: this.l("Vendors"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.vendor.get),
                        title: this.l("VendorList"),
                        icon: "icon-Vendor",
                        state: "/app/main/vendors",
                        iconColor: "#8000ff",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.get),
                        title: this.l("PurchaseOrders"),
                        icon: "icon-m-purchase-order1",
                        state: "/app/main/purchase-orders",
                        iconColor: "#d90000",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.get),
                        title: this.l("ItemReceipts"),
                        icon: "icon-m-item-receipt",
                        state: "/app/main/item-receipts",
                        iconColor: "#fc6c0c",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.bill.get),
                        title: this.l("Bills"),
                        icon: "icon-m-bill",
                        state: "/app/main/bills",
                        iconColor: "#b2c2ef",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.payBill.get),
                        title: this.l("PayBills"),
                        iconColor: "#f27238",
                        icon: "icon-m-pay-bill",
                        state: "/app/main/pay-bills",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.vendors.purchasePrices.get),
                        title: this.l("PurchasePrice"),
                        iconColor: "#8030ff",
                        icon: "icon-usd",
                        state: "/app/main/purchase-price",
                    }
                ]
            },
            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.customers.main),
                title: this.l("Customers"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.customer.get),
                        title: this.l("CustomerList"),
                        icon: "icon-m-customer",
                        state: "/app/main/customers",
                        iconColor: "#f27238",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.saleOrder.get),
                        title: this.l("SaleOrders"),
                        icon: "icon-Sale-Order1",
                        state: "/app/main/sale-orders",
                        iconColor: "#499161",
                    },
                    {
                        hasPermission : this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.get),
                        title : this.l("DeliverySchedule"),
                        icon: "icon-calendar-icon",
                        state:"/app/main/delivery-schedules",
                        iconColor: "#6f42c1",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.invoice.get),
                        title: this.l("Invoices"),
                        icon: "icon-Invoice",
                        state: "/app/main/invoices",
                        iconColor: "#c61937",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.itemIssue.get),
                        title: this.l("ItemIssues"),
                        icon: "icon-m-item-issue",
                        state: "/app/main/item-issues",
                        iconColor: "#fc6c0c",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.receivePayment.get),
                        title: this.l("ReceivePayments"),
                        icon: "icon-Receive-Payment",
                        state: "/app/main/receive-payments",
                        iconColor: "#ff828f",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.itemPrices.get),
                        title: this.l("SalePrice"),
                        icon:   "icon-usd",
                        state:"/app/main/item-price",
                        iconColor: "#5fa9f9",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.card.get),
                        title: this.l("Card"),
                        icon:   "icon-vcard",
                        state:"/app/main/card",
                        iconColor: "#3ca6c0",
                    },
                  

                ]
            },
            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.Productions.main),
                title: this.l("Productions"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.Productions.productionPlan.get),
                        title: this.l("ProductionPlan"),
                        icon: "icon-production-plan",
                        state: "/app/main/production-plan",
                        iconColor: "#3ca6c0",

                    },                   
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.Productions.productionOrder.get),
                        title: this.l("ProductionOrders"),
                        icon: "icon-random",
                        state: "/app/main/product-orders",
                        iconColor: "#6eb7b1",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.Productions.productionProcess.get),
                        title: this.l("ProductionProcess"),
                        icon: "icon-equalizer",
                        state: "/app/main/production-process",
                        iconColor: "#00ce74",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.Productions.productionLine.get),
                        title: this.l("ProductionLine"),
                        icon: "icon-production-line",
                        state: "/app/main/production-line",
                        iconColor: "#ef5d2d",
                    },

                ]
            },
            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.main),
                title: this.l("Inventory"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.get),
                        title: this.l("InventoryTransactions"),
                        icon: "icon-m-inventory-transaction",
                        state: "/app/main/inventory-transactions",
                        iconColor: "#f27a52",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.transferOrder.get),
                        title: this.l("TransferOrders"),
                        icon: "icon-Transfer-Order",
                        state: "/app/main/transfer-orders",
                        iconColor: "#00ce74",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.physical.get),
                        title: this.l("PhysicalCounts"),
                        icon: "icon-m-physical-count",
                        state: "/app/main/physical-count",
                        iconColor: "#5fa9f9",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.get),
                        title: this.l("KitchenOrder"),
                        icon: "icon-shopping-cart",
                        state: "/app/main/kitchen-order",
                        iconColor: "#3ca6c0",
                    },


                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.get),
                title: this.l("QCTest"),
                items: [

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.testParameters.get),
                        title: this.l("TestParameter"),
                        icon: "icon-Test-Parameter",
                        state: "/app/main/test-parameter",
                        iconColor: "#f27a52",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.qcTestTemplates.get),
                        title: this.l("QCTestTemplate"),
                        icon: "icon-QC-Test-Template",
                        state: "/app/main/qc-test-template",
                        iconColor: "#00ce74",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.qcSample.get),
                        title: this.l("QCSample"),
                        icon: "icon-QC-Sample",
                        state: "/app/main/qc-sample",
                        iconColor: "#5fa9f9",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.labTestRequest.get),
                        title: this.l("LabTestRequest"),
                        icon: "icon-Lab-Test-Request",
                        state: "/app/main/lab-test-request",
                        iconColor: "#8000ff",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.qcTest.labTestResult.get),
                        title: this.l("LabTestResult"),
                        icon: "icon-Lab-Test-Result",
                        state: "/app/main/lab-test-result",
                        iconColor: "#d90000",

                    }
                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.bank.main),
                title: this.l("Bank"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.bank.bankTransaction.get),
                        title: this.l("BankTransaction"),
                        icon: "icon-m-bank-transaction",
                        state: "/app/main/bank-transactions",
                        iconColor: "#0291b4",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.bank.bankTransfer.get),
                        title: this.l("BankTransfer"),
                        icon: "icon-m-bank-transfer",
                        state: "/app/main/bank-transfers",
                        iconColor: "#ffbd1d",
                    },
                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.setup.get),
                title: this.l("Setup"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.chartOfAccount.get),
                        title: this.l("ChartOfAccounts"),
                        icon: "icon-m-chart-of-account",
                        state: "/app/main/chart-of-accounts",
                        iconColor: "#398755",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.items.get),
                        title: this.l("ItemList"),
                        icon: "icon-m-item-list",
                        state: "/app/main/items",
                        iconColor: "#d0435b",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.tax.get),
                        title: this.l("Taxs"),
                        icon: "icon-Tax",
                        state: "/app/main/taxs",
                        iconColor: "#d90000",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.transactionTypes.get),
                        title: this.l("SaleTypes"),
                        icon: "icon-erp-sale-type",
                        state: "/app/main/saleTypes",
                        iconColor: "#c61937",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.inventory.journalTransactionType.get),
                        title: this.l("InventoryTransactionType"),
                        icon: "icon-carl-m-contract-type",
                        state: "/app/main/jounal-transaction-type",
                        iconColor: "#0291b4",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.vendors.get),
                        title: this.l("VendorList"),
                        icon: "icon-Vendor",
                        state: "/app/main/vendors",
                        iconColor: "#8000ff",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.customers.get),
                        title: this.l("CustomerList"),
                        icon: "icon-m-customer",
                        state: "/app/main/customers",
                        iconColor: "#f27238",

                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.class.get),
                        title: this.l("Class"),
                        icon: "icon-layers",
                        state: "/app/main/class",
                        iconColor: "#ff515f",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.location.get) || this.permission.isGranted(PermissionName.tenant.setup.lot.get),
                        title: this.l("Locations"),
                        icon: "icon-pointer",
                        state: "/app/main/location",
                        iconColor: "#ff6150",
                    },
                    // {
                    //     hasPermission: this.permission.isGranted(PermissionName.tenant.setup.lot.get),
                    //     title: this.l("Lots"),
                    //     icon: "icon-Lots",
                    //     state: "/app/main/lots",
                    //     iconColor: "#f27238",
                    // },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.companyProfile.get),
                        title: this.l("CompanyProfile"),
                        icon: "icon-home",
                        state: "/app/main/company-profile",
                        iconColor: "#d81809",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.paymentMethods.get),
                        title: this.l("PaymentMethod"),
                        icon: "icon-payment-method",
                        state: "/app/main/payment-methods",
                        iconColor: "#386d51",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.exchanges.get),
                        title: this.l("Exchanges"),
                        icon: "icon-exchange",
                        state: "/app/main/exchange-rates",
                        iconColor: "#ffce00",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.customers.invoiceTemplate.page),
                        title: this.l("FormTemplates"),
                        icon: "icon-form-template",
                        state: "/app/main/form-template",
                        iconColor: "#0282a2",
                    },
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.setup.cashFlowTemplate.get),
                        title: this.l("CashFlowTemplate"),
                        icon: "icon-Stock-Adjustment--Import-Item-Receipt-Excel-",
                        state: "/app/main/cash-flow-template",
                        iconColor: "#1696b6",
                    },
                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.accounting.main),
                title: this.l("Accounting"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.accounting.generalJournal.get),
                        title: this.l("GeneralJournal"),
                        icon: "icon-book-open",
                        state: "/app/main/general-journal",
                        iconColor: "#3687ff",

                    },                  

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.accounting.lockTransaction.get),
                        title: this.l("LockTransaction"),
                        icon: "icon-lock-transaction",
                        state: "/app/main/lock-transaction",
                        iconColor: "#ff541b",
                    },
                ]
            },


            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.closePeriod.get),
                title: this.l("ClosePeriod"),
                items: [                   
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.closePeriod.get),
                        title: this.l("ClosePeriod"),
                        icon: "icon-calendar",
                        state: "/app/main/close-period",
                        iconColor: "#ff541b",
                    },
                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.report.main),
                title: this.l("Report"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.report.main),
                        title: this.l("Report"),
                        icon: "icon-bar-chart",
                        state: "/app/main/reports",
                        iconColor: "#0000CD",
                    },

                ]
            },

            {
                hasPermission: this.permission.isGranted(PermissionName.tenant.userActivies.get),
                title: this.l("UserActivities"),
                items: [
                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.userActivies.get),
                        title: this.l("UserActivities"),
                        icon: "flaticon-folder-1",
                        state: "/app/main/user-activities",
                        iconColor: "#fc6c0c",
                    },

                ]
            },

            {
                hasPermission: this.permission.isGranted('Pages.Administration'),
                title: this.l("Administration"),
                items: [
                    {
                        hasPermission: this.permission.isGranted('Pages.Administration.Roles'),
                        title: this.l("Roles"),
                        icon: "flaticon-suitcase",
                        state: "/app/admin/roles",
                        iconColor: "#e04a3f",

                    },
                    {
                        hasPermission: this.permission.isGranted('Pages.Administration.Users'),
                        title: this.l("Users"),
                        icon: "flaticon-users",
                        state: "/app/admin/users",
                        iconColor: "#386d51",
                    },

                    {
                        hasPermission: this.permission.isGranted(PermissionName.tenant.administrator.userGroups.get),
                        title: this.l("GroupUsers"),
                        icon: "icon-Menu-Icon_user-group2",
                        state: "/app/main/userGroups",
                        iconColor: "#ef5826",
                    },

                    {
                        hasPermission: this.permission.isGranted('Pages.Administration.AuditLogs'),
                        title: this.l("AuditLogs"),
                        icon: "flaticon-folder-1",
                        state: "/app/admin/auditLogs",
                        iconColor: "#fc6c0c",
                    },

                ]
            },



        ]
    }

    // showAppItem(appItem) {
    //     if (appItem.items && appItem.items.length) {
    //         let isGranted = appItem.items.find(f => f.hasPermission);
    //         if (isGranted) return true;
    //     }

    //     return appItem.hasPermission;
    // }

    get isUnlimitedSubscribe(): boolean {
        return !this.appSession.tenant || (this.appSession.tenant.subscription && this.appSession.tenant.subscription.unlimited);
    }

    closePromotion() {
        this._cacheService.setCache(this.promotionCacheName, true);
        this.getCache()
    }

    showSetupTrainingSubscription() {
        let modalRef = this.modalService.show(
            SetupDataServiceSubscribeComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {

                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe(result => {
            if (result) {

            }
        });
    }

    showWidget() {
        if (window['Tawk_API'] && !window['Tawk_API'].isChatMaximized()) window['Tawk_API'].maximize();
    }
}
