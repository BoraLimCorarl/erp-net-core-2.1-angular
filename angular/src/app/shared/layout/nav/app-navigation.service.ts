import { PermissionCheckerService } from '@abp/auth/permission-checker.service';
import { FeatureCheckerService } from '@abp/features/feature-checker.service';
import { AppSessionService } from '@shared/common/session/app-session.service';

import { Injectable } from '@angular/core';
import { AppMenu } from './app-menu';
import { AppMenuItem } from './app-menu-item';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';

@Injectable()
export class AppNavigationService {

    constructor(
        private _permissionCheckerService: PermissionCheckerService,
        private _featureCheckerService: FeatureCheckerService,
        private _appSessionService: AppSessionService
    ) {
    }


    getMenu(): AppMenu {
        return new AppMenu('MainMenu', 'MainMenu', [
            new AppMenuItem('Dashboard', 'Pages.Administration.Host.Dashboard', 'flaticon-line-graph', '/app/admin/hostDashboard'),           
            new AppMenuItem('App', PermissionName.tenant.app.get, 'icon-app', '/app/main/apps'),
           // new AppMenuItem('Dashboard', 'Pages.Tenant.Dashboard', 'flaticon-line-graph', '/app/main/dashboard'),
            new AppMenuItem('Tenants', 'Pages.Tenants', 'flaticon-list-3', '/app/admin/tenants'),
            new AppMenuItem('Editions', 'Pages.Editions', 'flaticon-app', '/app/admin/editions'),

            new AppMenuItem('POS',PermissionName.tenant.pos.pos, 'icon-POS', '/app/main/point-of-sales'),
            /** Tenant Setup Module For Vendor Router **/
            new AppMenuItem("Vendors", PermissionName.tenant.vendors.main, "icon-Vendor", "", [
                new AppMenuItem("VendorList",
                    PermissionName.tenant.vendors.vendor.get,
                    "icon-Vendor",
                    "/app/main/vendors"),
                new AppMenuItem("PurchaseOrders",
                    PermissionName.tenant.vendors.purchaseOrder.get,
                    "icon-m-purchase-order1",
                    "/app/main/purchase-orders"),
                new AppMenuItem("ItemReceipts",
                    PermissionName.tenant.vendors.itemReceipt.get,
                    "icon-m-item-receipt",
                    "/app/main/item-receipts"),
                new AppMenuItem("Bills",
                    PermissionName.tenant.vendors.bill.get,
                    "icon-m-bill",
                    "/app/main/bills"),
                new AppMenuItem("PayBills",
                    PermissionName.tenant.vendors.payBill.get,
                    "icon-m-pay-bill",
                    "/app/main/pay-bills"),
                new AppMenuItem("PurchasePrice",
                    PermissionName.tenant.vendors.purchasePrices.get,
                    "icon-usd",
                    "/app/main/purchase-price"),
            ]),
            /** Tenant Setup Module For Customer Router **/
            new AppMenuItem("Customers", PermissionName.tenant.customers.main, "icon-m-customer", "", [
                new AppMenuItem("CustomerList",
                    PermissionName.tenant.customers.customer.get,
                    "icon-m-customer",
                    "/app/main/customers"),
                new AppMenuItem("SaleOrders",
                    PermissionName.tenant.customers.saleOrder.get,
                    "icon-Sale-Order1",
                    "/app/main/sale-orders"),
                new AppMenuItem("DeliverySchedule",
                    PermissionName.tenant.customers.deliverySchedule.get,
                    "icon-calendar-icon",
                    "/app/main/delivery-schedules"),
                new AppMenuItem("Invoices",
                    PermissionName.tenant.customers.invoice.get,
                    "icon-Invoice",
                    "/app/main/invoices"),
                new AppMenuItem("ItemIssues",
                    PermissionName.tenant.customers.itemIssue.get,
                    "icon-m-item-issue",
                    "/app/main/item-issues"),

                new AppMenuItem("ReceivePayments",
                    PermissionName.tenant.customers.receivePayment.get,
                    "icon-Receive-Payment",
                    "/app/main/receive-payments"),

                new AppMenuItem("SalePrice",
                    PermissionName.tenant.customers.itemPrices.get,
                    "icon-usd",
                    "/app/main/item-price"),

                new AppMenuItem("Card",
                        PermissionName.tenant.customers.card.get,
                        "icon-vcard",
                        "/app/main/card"),

                
            ]),

            /** Tenant Setup Module For product finish Router **/
            new AppMenuItem("Productions", PermissionName.tenant.Productions.main, "icon-qrcode", "", [
                new AppMenuItem("ProductionPlan",
                    PermissionName.tenant.Productions.productionPlan.get,
                    "icon-production-plan",
                    "/app/main/production-plan"),
                new AppMenuItem("ProductionOrders",
                    PermissionName.tenant.Productions.productionOrder.get,
                    "icon-random",
                    "/app/main/product-orders"),
                new AppMenuItem("ProductionProcess",
                    PermissionName.tenant.Productions.productionProcess.get,
                    "icon-equalizer",
                    "/app/main/production-process"),
                new AppMenuItem("ProductionLine",
                    PermissionName.tenant.Productions.productionLine.get,
                    "icon-production-line",
                    "/app/main/production-line")
            ]),

            /** Tenant Setup Module For Inventory Router **/
            new AppMenuItem("Inventory", PermissionName.tenant.inventory.main, "icon-m-inventory", "", [
                new AppMenuItem("InventoryTransactions",
                    PermissionName.tenant.inventory.inventoryTransaction.get,
                    "icon-m-inventory-transaction",
                    "/app/main/inventory-transactions"),
                new AppMenuItem("TransferOrders",
                    PermissionName.tenant.inventory.transferOrder.get,
                    "icon-Transfer-Order",
                    "/app/main/transfer-orders"),
                new AppMenuItem("PhysicalCounts",
                    PermissionName.tenant.inventory.physical.get,
                    "icon-m-physical-count",
                    "/app/main/physical-count"),             
                new AppMenuItem("KitchenOrder",
                        PermissionName.tenant.inventory.kitchenOrder.get,
                        "icon-shopping-cart",
                        "/app/main/kitchen-order"),                
            
            ]),

            /** QC Test **/
            new AppMenuItem("QCTest", PermissionName.tenant.qcTest.get, "icon-QC-Test", "", [
                new AppMenuItem("LabTestRequest",
                    PermissionName.tenant.qcTest.labTestRequest.get,
                    "icon-Lab-Test-Request",
                    "/app/main/lab-test-request"),
                new AppMenuItem("LabTestResult",
                    PermissionName.tenant.qcTest.labTestResult.get,
                    "icon-Lab-Test-Result",
                    "/app/main/lab-test-result"),
                new AppMenuItem("QCSamples",
                    PermissionName.tenant.qcTest.qcSample.get,
                    "icon-QC-Sample",
                    "/app/main/qc-sample"),
                new AppMenuItem("TestParameter",
                    PermissionName.tenant.qcTest.testParameters.get,
                    "icon-Test-Parameter",
                    "/app/main/test-parameter"),
                new AppMenuItem("QCTestTemplate",
                    PermissionName.tenant.qcTest.qcTestTemplates.get,
                    "icon-QC-Test-Template",
                    "/app/main/qc-test-template"),
            ]),

            /** Tenant Setup Module For Inventory Router **/
            new AppMenuItem("Bank", PermissionName.tenant.bank.main, "icon-m-bank", "", [
                new AppMenuItem("BankTransaction",
                    PermissionName.tenant.bank.bankTransaction.get,
                    "icon-m-bank-transaction",
                    "/app/main/bank-transactions"),
                new AppMenuItem("BankTransfer",
                    PermissionName.tenant.bank.bankTransfer.get,
                    "icon-m-bank-transfer",
                    "/app/main/bank-transfers"),

            ]),

            /** Tenant Setup Module For Accounting Router **/
            new AppMenuItem("Setup", PermissionName.tenant.setup.get, "icon-wrench", "", [
                new AppMenuItem("ChartOfAccounts",
                    PermissionName.tenant.setup.chartOfAccount.get,
                    "icon-m-chart-of-account",
                    "/app/main/chart-of-accounts"),
                new AppMenuItem("Taxs",
                    PermissionName.tenant.setup.tax.get,
                    "icon-Tax",
                    "/app/main/taxs"),
                new AppMenuItem("ItemList",
                    PermissionName.tenant.setup.items.get,
                    "icon-m-item-list",
                    "/app/main/items"),
                
                //new AppMenuItem("CustomerTypes",
                //    PermissionName.tenant.setup.customerTypes.get,
                //    "icon-erp-customer-type",
                //    "/app/main/customerTypes"),

                new AppMenuItem("SaleTypes",
                    PermissionName.tenant.setup.transactionTypes.get,
                    "icon-erp-sale-type",
                    "/app/main/saleTypes"),

                new AppMenuItem("InventoryTransactionType",
                    PermissionName.tenant.inventory.journalTransactionType.get,
                    "icon-carl-m-contract-type",
                    "/app/main/jounal-transaction-type"), 

                new AppMenuItem("VendorList",
                    PermissionName.tenant.setup.vendors.get,
                    "icon-Vendor",
                    "/app/main/vendors"),

                new AppMenuItem("CustomerList",
                    PermissionName.tenant.setup.customers.get,
                    "icon-m-customer",
                    "/app/main/customers"),

                new AppMenuItem("Class",
                    PermissionName.tenant.setup.class.get,
                    "icon-layers",
                    "/app/main/class"),
                new AppMenuItem("Locations",
                    PermissionName.tenant.setup.location.get,
                    "icon-pointer",
                    "/app/main/location"),
                // new AppMenuItem("Lots",
                //     PermissionName.tenant.setup.lot.get,
                //     "icon-Lots",
                //     "/app/main/lots"),
                new AppMenuItem("CompanyProfile",
                    PermissionName.tenant.setup.companyProfile.get,
                    "icon-home",
                    "/app/main/company-profile"),
                new AppMenuItem("PaymentMethod",
                    PermissionName.tenant.setup.paymentMethods.get,
                    "icon-payment-method",
                    "/app/main/payment-methods"),

                new AppMenuItem("Exchanges",
                    PermissionName.tenant.setup.exchanges.get,
                    "icon-exchange",
                    "/app/main/exchange-rates"),
 
                new AppMenuItem("FormTemplates",
                    PermissionName.tenant.customers.invoiceTemplate.page,
                    "icon-form-template",
                    "/app/main/form-template"),
                new AppMenuItem("CashFlowTemplate",
                    PermissionName.tenant.setup.cashFlowTemplate.get,
                    "icon-Stock-Adjustment--Import-Item-Receipt-Excel-",
                    "/app/main/cash-flow-template"),
            ]),
            /** Tenant Accounting Module Router **/
            new AppMenuItem("Accounting", PermissionName.tenant.accounting.main, "icon-m-accounting", "", [
                new AppMenuItem("GeneralJournal",
                    PermissionName.tenant.accounting.generalJournal.get,
                    "icon-book-open",
                    "/app/main/general-journal"),             
                new AppMenuItem("LockTransaction",
                    PermissionName.tenant.accounting.lockTransaction.get,
                    "icon-lock-transaction",
                    "/app/main/lock-transaction")
            ]),
            new AppMenuItem('ClosePeriod', PermissionName.tenant.closePeriod.get,  "icon-calendar",  "/app/main/close-period"),
            /** Tenant Report **/
            new AppMenuItem('Report', PermissionName.tenant.report.main, 'icon-bar-chart', '/app/main/reports'),
            new AppMenuItem('UserActivities',PermissionName.tenant.userActivies.get, 'flaticon-folder-1', '/app/main/user-activities'),
            //new AppMenuItem("Report", PermissionName.tenant.report.main, "icon-bar-chart", "", [
            //    new AppMenuItem("Journal",
            //        PermissionName.tenant.report.generalJournal.get,
            //        "icon-notebook",
            //        "/app/main/report-journal"),
            //    new AppMenuItem("Inventory",
            //        PermissionName.tenant.report.inventory.get,
            //        "icon-m-inventory",
            //        "/app/main/report-inventory"),
            //    new AppMenuItem("BalanceSheet",
            //        PermissionName.tenant.report.balanceSheet.get,
            //        "icon-m-balance-sheet",
            //        "/app/main/report-balance-sheet"),
            //    new AppMenuItem("ProfitAndLoss",
            //        PermissionName.tenant.report.profitLoss.get,
            //        "icon-m-profit-loss",
            //        "/app/main/report-profit-loss")
            //]),

     
            new AppMenuItem('Administration', 'Pages.Administration', 'flaticon-interface-8', '', [
                new AppMenuItem('OrganizationUnits', 'Pages.Administration.OrganizationUnits', 'flaticon-map', '/app/admin/organization-units'),
                new AppMenuItem('Roles', 'Pages.Administration.Roles', 'flaticon-suitcase', '/app/admin/roles'),
                new AppMenuItem('Users', 'Pages.Administration.Users', 'flaticon-users', '/app/admin/users'),
                new AppMenuItem('GroupUsers', PermissionName.tenant.administrator.userGroups.get, 'icon-Menu-Icon_user-group2', '/app/main/userGroups'),
                new AppMenuItem('Languages', 'Pages.Administration.Languages', 'flaticon-tabs', '/app/admin/languages'),
                new AppMenuItem('AuditLogs', 'Pages.Administration.AuditLogs', 'flaticon-folder-1', '/app/admin/auditLogs'),              
                new AppMenuItem('Maintenance', 'Pages.Administration.Host.Maintenance', 'flaticon-lock', '/app/admin/maintenance'),
                new AppMenuItem('Subscription', 'Pages.Administration.Tenant.SubscriptionManagement', 'flaticon-refresh', '/app/admin/subscription-management'),
                new AppMenuItem('VisualSettings', 'Pages.Administration.UiCustomization', 'flaticon-medical', '/app/admin/ui-customization'),
                new AppMenuItem('Settings', 'Pages.Administration.Host.Settings', 'flaticon-settings', '/app/admin/hostSettings'),
                new AppMenuItem('Settings', 'Pages.Administration.Tenant.Settings', 'flaticon-settings', '/app/admin/tenantSettings')
            ]),

            new AppMenuItem('Developer', 'Pages.Authrization', 'flaticon-interface-8', '', [               
                new AppMenuItem('Authrization', 'Pages.Authrization', 'flaticon-lock', '/app/admin/authrization'),
                new AppMenuItem('ApiClient', 'Pages.Administration.Developer.ApiClients', 'flaticon-users', '/app/admin/client'),
                new AppMenuItem('Timing', 'Pages.Authrization', 'icon-clock', '/app/admin/test-time'),
            ]),

            /** Host Client Module Router **/
            new AppMenuItem("Clients", "Pages.Host.Client", "flaticon-map", "", [
                new AppMenuItem("AccountTypes",
                    PermissionName.host.client.accountType.get,
                    "icon-m-chart-of-account",
                    "/app/admin/account-types"),
                new AppMenuItem("Currencies",
                    PermissionName.host.client.currency.get,
                    "icon-dollar",
                    "/app/admin/currencies"),
                new AppMenuItem("ItemTypes",
                    PermissionName.host.client.itemType.get,
                    "icon-list2",
                    "/app/admin/item-types"),
                new AppMenuItem("PaymentMethod",
                    PermissionName.host.client.paymentMethod.page,
                    "icon-payment-method",
                    "/app/admin/payment-method"),
                new AppMenuItem("CalculationSchedule",
                    PermissionName.host.client.calculationSchedule.execute,
                    "icon-calendar2",
                    "/app/admin/calculation-schedule"),
                new AppMenuItem("BatchNoFormula",
                    PermissionName.host.client.batchNoFormula.page,
                    "icon-calculator",
                    "/app/admin/batchno-formula"),
                new AppMenuItem("PromotionCampaign",
                    PermissionName.host.client.packagePromotion.page,
                    "icon-discount",
                    "/app/admin/promotion-campaign"),
                new AppMenuItem("Packages",
                    PermissionName.host.client.package.page,
                    "icon-present",
                    "/app/admin/package"),
                new AppMenuItem("Referrals",
                        PermissionName.host.client.referral.get,
                        "icon-gift",
                        "/app/admin/referral"),
                new AppMenuItem("FormatSetting",
                    PermissionName.host.client.format.get,
                    "icon-settings",
                    "/app/admin/format-setting"),
            ]),

            new AppMenuItem('DemoUiComponents', 'Pages.DemoUiComponents', 'flaticon-shapes', '/app/admin/demo-ui-components')
        ]);
    }

    checkChildMenuItemPermission(menuItem): boolean {

        for (let i = 0; i < menuItem.items.length; i++) {
            let subMenuItem = menuItem.items[i];

            if (subMenuItem.permissionName && this._permissionCheckerService.isGranted(subMenuItem.permissionName)) {
                return true;
            }

            if (subMenuItem.items && subMenuItem.items.length) {
                return this.checkChildMenuItemPermission(subMenuItem);
            } else if (!subMenuItem.permissionName) {
                return true;
            }
        }

        return false;
    }

    showMenuItem(menuItem: AppMenuItem): boolean {
        if (menuItem.permissionName === 'Pages.Administration.Tenant.SubscriptionManagement' && this._appSessionService.tenant && !this._appSessionService.tenant.edition) {
            return false;
        }

        let hideMenuItem = false;

        if (menuItem.requiresAuthentication && !this._appSessionService.user) {
            hideMenuItem = true;
        }

        if (menuItem.permissionName && !this._permissionCheckerService.isGranted(menuItem.permissionName)) {
            hideMenuItem = true;
        }

        if (menuItem.hasFeatureDependency() && !menuItem.featureDependencySatisfied()) {
            hideMenuItem = true;
        }

        if (hideMenuItem && menuItem.items && menuItem.items.length) {
            return this.checkChildMenuItemPermission(menuItem);
        }

        return !hideMenuItem;
    }
}
