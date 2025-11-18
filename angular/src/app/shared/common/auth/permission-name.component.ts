import { CreateOrUpdateMemberGroupItemTamplate } from "@shared/service-proxies/service-proxies";

/**
 * This Class will list all of permission name from API has
 * Every permission name must input here to use other place
 */
export class PermissionName {

    // tenant client module
    public static tenant = {
        setup: {
            get: "Pages.Tenant.Setup",
            commons: {
                get: "Pages.Tenant.Setup.Commons",
                findAccountTypes: "Pages.Tenant.Setup.Commons.FindAccountTypes",
                findTaxes: "Pages.Tenant.Setup.Commons.FindTaxes",
                findAccounts: "Pages.Tenant.Setup.Commons.FindAccounts"
            },
            tax: {
                get: "Pages.Tenant.Setup.Taxes",
                enable: "Pages.Tenant.Setup.Taxes.Enable",
                disable: "Pages.Tenant.Setup.Taxes.Disable",
                create: "Pages.Tenant.Setup.Taxes.Create",
                delete: "Pages.Tenant.Setup.Taxes.Delete",
                update: "Pages.Tenant.Setup.Taxes.Edit",
            },
            chartOfAccount: {
                get: "Pages.Tenant.Setup.ChartOfAccounts",
                enable: "Pages.Tenant.Setup.ChartOfAccounts.Enable",
                disable: "Pages.Tenant.Setup.ChartOfAccounts.Disable",
                create: "Pages.Tenant.Setup.ChartOfAccounts.Create",
                delete: "Pages.Tenant.Setup.ChartOfAccounts.Delete",
                update: "Pages.Tenant.Setup.ChartOfAccounts.Edit",
                detail: "Pages.Tenant.Setup.ChartOfAccounts.Detail",
                exportExcel: "Pages.Tenant.Setup.ChartOfAccounts.ExportExcel",
                importExcel: "Pages.Tenant.Setup.ChartOfAccounts.ImportExcel",
                exportPdf: "Pages.Tenant.Setup.ChartOfAccounts.ExportPdf"
            },
            items: {
                get: "Pages.Tenant.Item.GetList",
                enable: "Pages.Tenant.Item.Enable",
                disable: "Pages.Tenant.Item.Disable",
                create: "Pages.Tenant.Item.Create",
                delete: "Pages.Tenant.Item.Delete",
                update: "Pages.Tenant.Item.Update",
                detail: "Pages.Tenant.Item.GetDetail",
                find: "Pages.Tenant.Item.Find",
                importExcel: "Pages.Tenant.Item.Import",
                exportExcel: "Pages.Tenant.Item.Export",
                exportPdf: "Pages.Tenant.Item.ExportPdf",
                canFilterAccount: "Pages.Tenant.Item.AccountFilter",
                canSeePrice: "Pages.Tenant.Item.CanSeePrice"
            },

            itemFormulas: {
                get: "Pages.Tenant.ItemCodeFormulas.GetList",
                enable: "Pages.Tenant.ItemCodeFormulas.Enable",
                disable: "Pages.Tenant.ItemCodeFormulas.Disable",
                create: "Pages.Tenant.ItemCodeFormulas.Create",
                delete: "Pages.Tenant.ItemCodeFormulas.Delete",
                update: "Pages.Tenant.ItemCodeFormulas.Update",
                detail: "Pages.Tenant.ItemCodeFormulas.GetDetail",
                find: "Pages.Tenant.ItemCodeFormulas.Find",              
            },


            boms: {
                get: "Pages.Tenant.BOMs.GetList",
                enable: "Pages.Tenant.BOMs.Enable",
                disable: "Pages.Tenant.BOMs.Disable",
                create: "Pages.Tenant.BOMs.Create",
                delete: "Pages.Tenant.BOMs.Delete",
                update: "Pages.Tenant.BOMs.Update",
                detail: "Pages.Tenant.BOMs.GetDetail",
                find: "Pages.Tenant.BOMs.Find",  
                export : "Pages.Tenant.BOMs.Export",
                import : "Pages.Tenant.BOMs.Import",           
            },

            itemPrices: {
                get: "Pages.Tenant.ItemPrices.GetList",
                create: "Pages.Tenant.ItemPrices.Create",
                delete: "Pages.Tenant.ItemPrices.Delete",
                update: "Pages.Tenant.ItemPrices.Update",
                detail: "Pages.Tenant.ItemPrices.GetDetail",
                find: "Pages.Tenant.ItemPrices.Find",
                export: "Pages.Tenant.ItemPrices.Export",
            },

            companyProfile: {
                get: "Pages.Tenants.CompanyProfile.GetDetail",
                update: "Pages.Tenants.CompanyProfile.Update",
                clearDefaultValue: "Pages.Tenants.CompanyProfile.ClearDefaultValue",
            },
            itemProperties: {
                get: "Pages.Tenant.Properties.GetList",
                enable: "Pages.Tenant.Properties.Enable",
                disable: "Pages.Tenant.Properties.Disable",
                create: "Pages.Tenant.Properties.Create",
                delete: "Pages.Tenant.Properties.Delete",
                update: "Pages.Tenant.Properties.Update",
                find: "Pages.Tenant.Properties.Find",
                addValue: "Pages.Tenant.Properties.AddValue",
                editValue: "Pages.Tenant.Properties.EditValue",
                getValue: "Pages.Tenant.Properties.GetValue",
                findValue: "Pages.Tenant.Properties.FindValue",
                import: "Pages.Tenant.Properties.Import.Excel",
                export: "Pages.Tenant.Properties.Export.Excel"
            },
            vendors: {
                get: "Pages.Tenant.Vendor.SetUp.GetList",
                enable: "Pages.Tenant.Vendor.SetUp.Enable",
                disable: "Pages.Tenant.Vendor.SetUp.Disable",
                create: "Pages.Tenant.Vendor.SetUp.Create",
                delete: "Pages.Tenant.Vendor.SetUp.Delete",
                update: "Pages.Tenant.Vendor.SetUp.Update",
                detail: "Pages.Tenant.Vendor.SetUp.GetDetail",
                find: "Pages.Tenant.Vendor.SetUp.Find",
                exportExcel: "Pages.Tenant.Vendor.SetUp.ExportExcel",
                importExcel: "Pages.Tenant.Vendor.SetUp.ImportExcel"
            },

            customers: {
                get: "Pages.Tenant.Customer.SetUp.GetList",
                enable: "Pages.Tenant.Customer.SetUp.Enable",
                disable: "Pages.Tenant.Customer.SetUp.Disable",
                create: "Pages.Tenant.Customer.SetUp.Create",
                delete: "Pages.Tenant.Customer.SetUp.Delete",
                update: "Pages.Tenant.Customer.SetUp.Update",
                detail: "Pages.Tenant.Customer.SetUp.GetDetail",
                find: "Pages.Tenant.Customer.SetUp.Find",
                exportExcel: "Pages.Tenant.Customer.SetUp.ExportExcel",
                importExcel: "Pages.Tenant.Customer.SetUp.ImportExcel"

            },
            location: {
                get: "Pages.Tenant.Setup.Locations.GetList",
                enable: "Pages.Tenant.Setup.Locations.Enable",
                disable: "Pages.Tenant.Setup.Locations.Disable",
                create: "Pages.Tenant.Setup.Locations.Create",
                delete: "Pages.Tenant.Setup.Locations.Delete",
                update: "Pages.Tenant.Setup.Locations.Update",
                detail: "Pages.Tenant.Setup.Locations.GetDetail",
                find: "Pages.Tenant.Setup.Locations.Find"
            },
            lot: {
                get: "Pages.Tenant.Setup.Lots.GetList",
                enable: "Pages.Tenant.Setup.Lots.Enable",
                disable: "Pages.Tenant.Setup.Lots.Disable",
                create: "Pages.Tenant.Setup.Lots.Create",
                delete: "Pages.Tenant.Setup.Lots.Delete",
                update: "Pages.Tenant.Setup.Lots.Update",
                detail: "Pages.Tenant.Setup.Lots.GetDetail",
                find: "Pages.Tenant.Setup.Lots.Find",
                import: "Pages.Tenant.Setup.Lots.ImportExcel",
                export: "Pages.Tenant.Setup.Lots.ExportExcel",
            },
            class: {
                get: "Pages.Tenant.Setup.Classes.GetList",
                enable: "Pages.Tenant.Setup.Classes.Enable",
                disable: "Pages.Tenant.Setup.Classes.Disable",
                create: "Pages.Tenant.Setup.Classes.Create",
                delete: "Pages.Tenant.Setup.Classes.Delete",
                update: "Pages.Tenant.Setup.Classes.Update",
                detail: "Pages.Tenant.Setup.Classes.GetDetail",
                find: "Pages.Tenant.Setup.Classes.Find"
            },
            paymentMethods: {
                get: "Pages.Tenant.Setup.PaymentMethods.GetList",
                enable: "Pages.Tenant.Setup.PaymentMethods.Enable",
                disable: "Pages.Tenant.Setup.PaymentMethods.Disable",
                create: "Pages.Tenant.Setup.PaymentMethods.Create",
                delete: "Pages.Tenant.Setup.PaymentMethods.Delete",
                update: "Pages.Tenant.Setup.PaymentMethods.Update",
                detail: "Pages.Tenant.Setup.PaymentMethods.GetDetail",
                find: "Pages.Tenant.Setup.PaymentMethods.Find"
            },

            exchanges: {
                exchange: "Pages.Tenant.Exchanges",
                get: "Pages.Tenant.Exchanges.GetList",
                create: "Pages.Tenant.Exchanges.Create",
                delete: "Pages.Tenant.Exchanges.Delete",
                update: "Pages.Tenant.Exchanges.Update",
                detail: "Pages.Tenant.Exchanges.GetDetail",
                find: "Pages.Tenant.Exchanges.Find",
                applyRate: "Pages.Tenant.Exchanges.ApplyRate"
            },

            customerTypes: {
                get: "Pages.Tenant.Setup.CustomerTypes.GetList",
                enable: "Pages.Tenant.Setup.CustomerTypes.Enable",
                disable: "Pages.Tenant.Setup.CustomerTypes.Disable",
                create: "Pages.Tenant.Setup.CustomerTypes.Create",
                delete: "Pages.Tenant.Setup.CustomerTypes.Delete",
                update: "Pages.Tenant.Setup.CustomerTypes.Update",
                detail: "Pages.Tenant.Setup.CustomerTypes.GetDetail",
                find: "Pages.Tenant.Setup.CustomerTypes.Find"
            },

            vendorTypes: {
                get: "Pages.Tenant.Setup.VendorTypes.GetList",
                enable: "Pages.Tenant.Setup.VendorTypes.Enable",
                disable: "Pages.Tenant.Setup.VendorTypes.Disable",
                create: "Pages.Tenant.Setup.VendorTypes.Create",
                delete: "Pages.Tenant.Setup.VendorTypes.Delete",
                update: "Pages.Tenant.Setup.VendorTypes.Update",
                detail: "Pages.Tenant.Setup.VendorTypes.GetDetail",
                find: "Pages.Tenant.Setup.VendorTypes.Find"
            },

            transactionTypes: {
                get: "Pages.Tenant.Setup.TransactionTypes.GetList",
                enable: "Pages.Tenant.Setup.TransactionTypes.Enable",
                disable: "Pages.Tenant.Setup.TransactionTypes.Disable",
                create: "Pages.Tenant.Setup.TransactionTypes.Create",
                delete: "Pages.Tenant.Setup.TransactionTypes.Delete",
                update: "Pages.Tenant.Setup.TransactionTypes.Update",
                detail: "Pages.Tenant.Setup.TransactionTypes.GetDetail",
                find: "Pages.Tenant.Setup.TransactionTypes.Find"
            },
            cashFlowTemplate: {
                get: "Pages.Tenant.Report.CashFlowTemplate",
                create: "Pages.Tenant.Report.CashFlowTemplate.Create",
                update: "Pages.Tenant.Report.CashFlowTemplate.Update",
                delete: "Pages.Tenant.Report.CashFlowTemplate.Delete",
                enable: "Pages.Tenant.Report.CashFlowTemplate.Enable",
                disable: "Pages.Tenant.Report.CashFlowTemplate.Disable"
            },

        },

        qcTest: {
            get: "Pages.Tenant.QCTests",
            qcSample: {
                get: "Pages.Tenant.QCSamples",
                delete: "Pages.Tenant.QCSamples.Delete",
                create: "Pages.Tenant.QCSamples.Create",
                update: "Pages.Tenant.QCSamples.Update",
                getList: "Pages.Tenant.QCSamples.GetList",
                getDetail: "Pages.Tenant.QCSamples.GetDetail"
            },
            labTestRequest: {
                get : "Pages.Tenant.LabTestRequests",
                delete : "Pages.Tenant.LabTestRequests.Delete",
                create : "Pages.Tenant.LabTestRequests.Create",
                update : "Pages.Tenant.LabTestRequests.Update",
                getList : "Pages.Tenant.LabTestRequests.GetList",
                getDetail: "Pages.Tenant.LabTestRequests.GetDetail",
                changeStatus : "Pages.Tenant.LabTestRequests.ChangeStatus"
            },
            labTestResult: {
                get: "Pages.Tenant.LabTestResults",
                delete: "Pages.Tenant.LabTestResults.Delete",
                create: "Pages.Tenant.LabTestResults.Create",
                update: "Pages.Tenant.LabTestResults.Update",
                getList: "Pages.Tenant.LabTestResults.GetList",
                getDetail: "Pages.Tenant.LabTestResults.GetDetail",
            },
            testParameters: {
                get: "Pages.Tenant.Setup.TestParameters.GetList",
                enable: "Pages.Tenant.Setup.TestParameters.Enable",
                disable: "Pages.Tenant.Setup.TestParameters.Disable",
                create: "Pages.Tenant.Setup.TestParameters.Create",
                delete: "Pages.Tenant.Setup.TestParameters.Delete",
                update: "Pages.Tenant.Setup.TestParameters.Update",
                detail: "Pages.Tenant.Setup.TestParameters.GetDetail",
                find: "Pages.Tenant.Setup.TestParameters.Find"
            },
            qcTestTemplates: {
                get: "Pages.Tenant.Setup.QCTestTemplates.GetList",
                enable: "Pages.Tenant.Setup.QCTestTemplates.Enable",
                disable: "Pages.Tenant.Setup.QCTestTemplates.Disable",
                create: "Pages.Tenant.Setup.QCTestTemplates.Create",
                delete: "Pages.Tenant.Setup.QCTestTemplates.Delete",
                update: "Pages.Tenant.Setup.QCTestTemplates.Update",
                detail: "Pages.Tenant.Setup.QCTestTemplates.GetDetail",
                find: "Pages.Tenant.Setup.QCTestTemplates.Find"
            }
        },

        vendors: {
            main: "Pages.Tenant.Vendors",
            vendor: {
                get: "Pages.Tenant.Vendor.GetList",
                enable: "Pages.Tenant.Vendor.Enable",
                disable: "Pages.Tenant.Vendor.Disable",
                create: "Pages.Tenant.Vendor.Create",
                delete: "Pages.Tenant.Vendor.Delete",
                update: "Pages.Tenant.Vendor.Update",
                detail: "Pages.Tenant.Vendor.GetDetail",
                find: "Pages.Tenant.Vendor.Find",
                exportExcel: "Pages.Tenant.Vendor.ExportExcel",
                importExcel: "Pages.Tenant.Vendor.ImportExcel"
            },

            purchaseOrder: {
                get: "Pages.Tenant.Vendors.PurchaseOrder.GetList",
                enable: "Pages.Tenant.Vendors.PurchaseOrder.Enable",
                disable: "Pages.Tenant.Vendors.PurchaseOrder.Disable",
                create: "Pages.Tenant.Vendors.PurchaseOrder.Create",
                delete: "Pages.Tenant.Vendors.PurchaseOrder.Delete",
                update: "Pages.Tenant.Vendors.PurchaseOrder.Update",
                detail: "Pages.Tenant.Vendors.PurchaseOrder.GetDetail",
                find: "Pages.Tenant.Vendors.PurchaseOrder.Find",
                draft: "Pages.Tenant.Vendors.PurchaseOrder.UpdateStatusToDraft",
                close: "Pages.Tenant.Vendors.PurchaseOrder.UpdateStatusToClose",
                void: "Pages.Tenant.Vendors.PurchaseOrder.UpdateStatusToVoid",
                publish: "Pages.Tenant.Vendors.PurchaseOrder.UpdateStatusToPublish",
                canSeePrice: "Pages.Tenant.Vendors.PurchaseOrder.CanSeePrice",
                editExchangeRate: "Pages.Tenant.Vendors.PurchaseOrder.EditExchangeRate"
            },
            itemReceipt: {
                get: "Pages.Tenant.Vendors.ItemReceipts.GetList",
                create: "Pages.Tenant.Vendors.ItemReceipts.Create",
                delete: "Pages.Tenant.Vendors.ItemReceipts.Delete",
                update: "Pages.Tenant.Vendors.ItemReceipts.Update",
                detail: "Pages.Tenant.Vendors.ItemReceipts.GetDetail",
                find: "Pages.Tenant.Vendors.ItemReceipts.Find",
                updateToDraft: "Pages.Tenant.Vendors.ItemReceipts.UpdateStatusToDraft",
                updateToVoid: "Pages.Tenant.Vendors.ItemReceipts.UpdateStatusToVoid",
                updateToPublish: "Pages.Tenant.Vendors.ItemReceipts.UpdateStatusToPublish",
                canSeePrice: "Pages.Tenant.Vendors.ItemReceipts.CanSeePrice",
                canPO: "Pages.Tenant.Vendors.ItemReceipts.CanPO",
                canBill: "Pages.Tenant.Vendors.ItemReceipts.CanBill",
                canEditAccount: "Pages.Tenant.Vendors.ItemReceipts.CanEditAccount",
                canViewAccount: "Pages.Tenant.Vendors.ItemReceipts.CanViewAccount",
                canCreateAdjustment: "Pages.Tenant.Vendors.ItemReceipts.CreateAdjustments",
                canCreateOther: "Pages.Tenant.Vendors.ItemReceipts.CreateOthers",
                canCreateTransfer: "Pages.Tenant.Vendors.ItemReceipts.CreateTransfers",
                canCreateCustomerCredit: "Pages.Tenant.Vendors.ItemReceipts.CreateCustomerCredits",
                canCreateProductionOrder: "Pages.Tenant.Vendors.ItemReceipts.CreateProductionOrder",
                canTransferOrder: "Pages.Tenant.Inventory.TransferOrder.FindItemReceiptTrasfer",
                canProductionOrder: "Pages.Tenant.Production.ProductionOrder.GetProductionOrderForItemReceipt",
                canCustomerCredit: "Pages.Tenant.Customers.Credit.GetCustomerCreditHeader",
                canIssueSale: "Pages.Tenant.Customers.ItemIssues.GetItemIssues.ForItemReceiptCustomerCrdit",
                importItemReceiptAdjustment: "Pages.Tenant.Vendors.ItemReceipts.ImportExcelItemReceiptAdjustment",
                importItemReceiptOther: "Pages.Tenant.Vendors.ItemReceipts.ImportExcelItemReceiptOther",
                exportExcelItemReceiptOther: "Pages.Tenant.Vendors.ItemReceipts.ExportExcelItemReceiptOther",
                exportExcelItemReceiptAdjustment: "Pages.Tenant.Vendors.ItemReceipts.ExportExcelItemReceiptAdjustment",
            },
            bill: {
                get: "Pages.Tenant.Vendors.Bills.GetList",
                create: "Pages.Tenant.Vendors.Bills.Create",
                import: "Pages.Tenant.Vendors.Bills.ImportExcel",
                delete: "Pages.Tenant.Vendors.Bills.Delete",
                update: "Pages.Tenant.Vendors.Bills.Update",
                detail: "Pages.Tenant.Vendors.Bills.GetDetail",
                find: "Pages.Tenant.Vendors.Bills.Find",
                getBill: "Pages.Tenant.Vendors.Bills.GetBills",
                getBillItems: "Pages.Tenant.Vendors.Bills.GetBillItems",
                updateToDraft: "Pages.Tenant.Vendors.Bills.UpdateStatusToDraft",
                updateToVoid: "Pages.Tenant.Vendors.Bills.UpdateStatusToVoid",
                updateToPublish: "Pages.Tenant.Vendors.Bills.UpdateStatusToPublish",
                CanPurchase: "Pages.Tenant.Vendors.Bills.CanPO",
                canItemReceipt: "Pages.Tenant.Vendors.Bills.CanItemReceipt",
                canEditAccount: "Pages.Tenant.Vendors.Bills.CanEditAccount",
                canViewAccount: "Pages.Tenant.Vendors.Bills.CanViewAccount",
                chooseAccounts: "Pages.Tenant.Vendors.Bills.ChooseAccounts",
                editExchangeRate: "Pages.Tenant.Vendors.Bills.EditExchangeRate",
                vendorCreditChooseAccounts: "Pages.Tenant.Vendors.Bills.VendorCreditChooseAccounts",
                canSeePrice: "Pages.Tenant.Vendors.Bills.CanSeePrice",
                canEditQty: "Pages.Tenant.Vendors.Bills.EditQty",
                createVendorCredit: "Pages.Tenant.Vendors.Bills.CanCreateVendorVeCredit",
                importVendorCredit: "Pages.Tenant.Vendors.Credit.Import",

                exportBillTamplate: "Pages.Tenant.Vendors.Bills.ExportExcelBillTamplate",
                exprotVendorCreditTamplte: "Pages.Tenant.Vendors.Credit.ExportVendorCreditTamplate",
                getItemReceiptPurchase: "Pages.Tenant.Vendors.ItemReceipts.GetItemReceipts.ItemIssueVendorCredit",
                getItemIssueVendorCrdit: "Pages.Tenant.Customers.ItemIssues.GetItemIssues.ForVendorCredit",
                setting: "Pages.Tenant.Vendors.Bills.Setting",
                canDeleteMulti: "Pages.Tenant.Vendors.Bills.MultiDelete",
            },
            payBill: {
                get: "Pages.Tenant.Vendors.PayBills.GetList",
                create: "Pages.Tenant.Vendors.PayBills.Create",
                delete: "Pages.Tenant.Vendors.PayBills.Delete",
                multiDelete: "Pages.Tenant.Vendors.PayBills.MultiDelete",
                update: "Pages.Tenant.Vendors.PayBills.Update",
                detail: "Pages.Tenant.Vendors.PayBills.GetDetail",
                find: "Pages.Tenant.Vendors.PayBills.Find",
                updateToDraft: "Pages.Tenant.Vendors.PayBills.UpdateStatusToDraft",
                updateToVoid: "Pages.Tenant.Vendors.PayBills.UpdateStatusToVoid",
                updateToPublish: "Pages.Tenant.Vendors.PayBills.UpdateStatusToPublish",
                viewHistory: "Pages.Tenant.Vendors.PayBills.ViewBillHistory",
                viewVendorCreditHistory: "Pages.Tenant.Vendors.PayBills.ViewVendorCreditHistory",
                canEditAccount: "Pages.Tenant.Vendors.PayBills.CanEditAccount",
                canViewAccount: "Pages.Tenant.Vendors.PayBills.CanViewAccount",
                canPayByCredit: "Pages.Tenant.Vendors.PayBills.CanPayByCredit",
                editExchangeRate: "Pages.Tenant.Vendors.PayBills.EditExchangeRate"
            },
            purchasePrices: {
                get : "Pages.Tenant.PurchasePrices",
                delete : "Pages.Tenant.PurchasePrices.Delete",
                getDetail : "Pages.Tenant.PurchasePrices.GetDetail",
                getList : "Pages.Tenant.PurchasePrices.GetList",
                update : "Pages.Tenant.PurchasePrices.Update",
                create : "Pages.Tenant.PurchasePrices.Create",
                find : "Pages.Tenant.PurchasePrices.Find",
                export : "Pages.Tenant.PurchasePrices.Export",
            }
        },
        format: {
            findNumber: "Pages.Tenant.Formats.FindNumber",
            findDate: "Pages.Tenant.Formats.FindDate"
        },
        inventory: {
            main: "Pages.Tenant.Inventorys",
            inventoryTransaction: {
                get: "Pages.Tenant.Inventorys.InventoryTransactions.GetList",
                createItemReceipt: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt",
                createItemReceiptCustomerCredit: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.CustomerCredit",
                createItemReceiptTransfer: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.Transfer",
                createItemReceiptProduction: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.Production",
                createItemReceiptAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.Adjustment",
                createItemReceiptOther: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.Other",
                createItemIssue: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue",
                editConvertInvoice: "Pages.Tenant.Inventorys.InventoryTransactions.ItemIssueSale.EditConvertInvoice",
                showConvertInvoice: "Pages.Tenant.Inventorys.InventoryTransactions.ItemIssueSale.ShowConvertInvoice",
                createItemIssueVendorCredit: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.VendorCredit",
                createItemIssueTransfer: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Transfer",
                createItemIssueProduction: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Production",
                createItemIssueAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Adjustment",
                createItemIssueOther: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Other",
                getDetail: "Pages.Tenant.Inventorys.InventoryTransactions.Detail",
                update: "Pages.Tenant.Inventorys.InventoryTransactions.Update",
                delete: "Pages.Tenant.Inventorys.InventoryTransactions.Delete",
                void: "Pages.Tenant.Inventorys.InventoryTransactions.Void",
                draft: "Pages.Tenant.Inventorys.InventoryTransactions.Draft",
                canSeePrice: "Pages.Tenant.Inventorys.InventoryTransactions.CanSeePrice",
                canEditAccount: "Pages.Tenant.Inventorys.InventoryTransactions.CanEditAccount",
                canViewAccount: "Pages.Tenant.Inventorys.InventoryTransactions.CanViewAccount",
                publish: "Pages.Tenant.Inventorys.InventoryTransactions.Publish",
                cantransfer: "Pages.Tenant.Inventory.TransferOrder.ForItemIssueTransfer",
                canPO: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.CanPurchaseOrder",
                canBill: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.CanBill",
                canSO: "Pages.Tenant.Inventorys.InventoryTransactions.ItemIssueSale.CanInvoice",
                canInvoice: "Pages.Tenant.Inventorys.InventoryTransactions.ItemIssueSale.CanSaleOrder",
                canDelivery: "Pages.Tenant.Inventorys.InventoryTransactions.ItemIssueSale.CanDelivery",
                canProductionOrderItemIssue: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Production.CanProductionOrder",
                canProductionOrderItemReceipt: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.CanProductionOrder",
                canTransferOrderItemIssue: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.Transfer.CanTransferOrder",
                canTransferOrderItemReceipt: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceipt.Transfer.CanTransferOrder",
                canVendorCredit: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.VendorCredit.CanVendorCredit",
                canitemReceiptPurchase: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemIssue.VendorCredit.CanItemReceiptPurchase",
                canCustomerCredit: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceiptCustomerCredit.CanCustomerCredit",
                canItemIssueSale: "Pages.Tenant.Inventorys.InventoryTransactions.CreateItemReceiptCustomerCredit.CanIssueSale",
                importItemIssueAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.ImportExcelItemIssueAdjustment",
                importItemReceiptAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.ImportExcelItemReceiptAdjustment",
                importItemReceiptOther: "Pages.Tenant.Inventorys.InventoryTransactions.ImportExcelItemReceiptOther",
                exportItemIssueAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.ExportExcelItemIssueAdjustment",
                exportItemReceiptAdjustment: "Pages.Tenant.Inventorys.InventoryTransactions.ExportExcelItemReceiptAdjustment",
                exportItemReceiptOther: "Pages.Tenant.Inventorys.InventoryTransactions.ExportExcelItemReceiptOther",
            },
            journalTransactionType :{            
                get: "Pages.Tenant.Inventory.JournalTransactionTypes.GetList",
                create: "Pages.Tenant.Inventory.JournalTransactionTypes.Create",           
                update: "Pages.Tenant.Inventory.JournalTransactionTypes.Update",
                detail: "Pages.Tenant.Inventory.JournalTransactionTypes.GetDetail",
                enable: "Pages.Tenant.Inventory.JournalTransactionTypes.Enable",
                disable: "Pages.Tenant.Inventory.JournalTransactionTypes.Disable",
                delete: "Pages.Tenant.Inventory.JournalTransactionTypes.Delete",
            },
            transferOrder: {
                get: "Pages.Tenant.Inventory.TransferOrder.GetList",
                create: "Pages.Tenant.Inventory.TransferOrder.Create",
                delete: "Pages.Tenant.Inventory.TransferOrder.Delete",
                update: "Pages.Tenant.Inventory.TransferOrder.Update",
                detail: "Pages.Tenant.Inventory.TransferOrder.GetDetail",
                find: "Pages.Tenant.Inventory.TransferOrder.Find",
                draft: "Pages.Tenant.Inventory.TransferOrder.Draft",
                void: "Pages.Tenant.Inventory.TransferOrder.Void",
                publish: "Pages.Tenant.Inventory.TransferOrder.Publish",
                autoInventory: "pages.Tenant.Inventory.TransferOrder.AutoInventory",
            },
            physical: {
                get: "Pages.Tenant.Inventory.PhysicalCount.GetList",
                create: "Pages.Tenant.Inventory.PhysicalCount.Create",
                delete: "Pages.Tenant.Inventory.PhysicalCount.Delete",
                update: "Pages.Tenant.Inventory.PhysicalCount.Update",
                detail: "Pages.Tenant.Inventory.PhysicalCount.GetDetail",
                find: "Pages.Tenant.Inventory.PhysicalCount.Find",
                draft: "Pages.Tenant.Inventory.PhysicalCount.Draft",
                void: "Pages.Tenant.Inventory.PhysicalCount.Void",
                publish: "Pages.Tenant.Inventory.PhysicalCount.Publish",
                print: "Pages.Tenant.Inventory.PhysicalCount.Print",
                setting: "Pages.Tenant.Inventory.PhysicalCount.Setting",
                close: "Pages.Tenant.Inventory.PhysicalCount.Close",
                seePrice: "Pages.Tenant.Inventory.PhysicalCount.CanSeePrice",
                fillIn: "Pages.Tenant.Inventory.PhysicalCount.FillIn",
                exportPdf: "Pages.Tenant.Inventory.PhysicalCount.ExportPdf",
                importExcel: "Pages.Tenant.Inventory.PhysicalCount.ImportExcel",
                syncInventory: "Pages.Tenant.Inventory.PhysicalCount.SyncInventory",
            },
            kitchenOrder : {
                get: "Pages.Tenant.Inventory.KitchenOrders.GetList",
                create: "Pages.Tenant.Inventory.KitchenOrders.Create",
                delete: "Pages.Tenant.Inventory.KitchenOrders.Delete",
                update: "Pages.Tenant.Inventory.KitchenOrders.Update",
                detail: "Pages.Tenant.Inventory.KitchenOrders.Detail",
                import: "Pages.Tenant.Inventory.KitchenOrders.Import",        
                seePrice: "Pages.Tenant.Inventory.KitchenOrders.SeePrice",             

            }
          
        },

        bank: {
            main: "Pages.Tenant.Banks",
            bankTransaction: {
                get: "Pages.Tenant.Banks.BankTransactions.GetList",
                viewreceivePayment: "Pages.Tenant.Banks.BankTransactions.ReceivePayment.View",
                viewPayBill: "Pages.Tenant.Banks.BankTransactions.PayBill.View",
                deleteReceivePayment: "Pages.Tenant.Banks.BankTransactions.ReceivePayment.Delete",
                deletePayBill: "Pages.Tenant.Banks.BankTransactions.PayBill.Delete",
                createReceivePayment: "Pages.Tenant.Banks.BankTransactions.Receivepayment.Create",
                createpayBill: "Pages.Tenant.Banks.BankTransactions.PayBill.Create",
                updateReceivePayment: "Pages.Tenant.Banks.BankTransactions.Receivepayment.Update",
                updatePayBill: "Pages.Tenant.Banks.BankTransactions.PayBill.Update",
            },
            bankTransfer: {
                get: "Pages.Tenant.Banks.Transfers.GetList",
                find: "Pages.Tenant.Banks.Transfers.Find",
                create: "Pages.Tenant.Banks.Transfers.Create",
                update: "Pages.Tenant.Banks.Transfers.Update",
                void: "Pages.Tenant.Banks.Transfers.Void",
                draft: "Pages.Tenant.Banks.Transfers.Draft",
                publish: "Pages.Tenant.Banks.Transfers.Publish",
                delete: "Pages.Tenant.Banks.Transfers.Delete",
                getDetail: "Pages.Tenant.Banks.Transfers.GetDetail",
            },
            deposit: {
                create: "Pages.Tenant.Banks.Deposits.Create",
                delete: "Pages.Tenant.Banks.Deposits.Delete",
                update: "Pages.Tenant.Banks.Deposits.Update",
                detail: "Pages.Tenant.Banks.Deposits.GetDetail",
            },
            withdraw: {
                create: "Pages.Tenant.Banks.Withdraws.Create",
                delete: "Pages.Tenant.Banks.Withdraws.Delete",
                update: "Pages.Tenant.Banks.Withdraws.Update",
                detail: "Pages.Tenant.Banks.Withdraws.GetDetail",
                draft: "Pages.Tenant.Banks.Withdraws.Draft",
                void: "Pages.Tenant.Banks.Withdraws.Void",
                publish: "Pages.Tenant.Banks.Withdraws.Publish"
            }
        },
        Productions: {
            main: "Pages.Tenant.Production",
            productionOrder: {
                get: "Pages.Tenant.Production.ProductionOrder.GetList",
                find: "Pages.Tenant.Production.ProductionOrder.Find",
                create: "Pages.Tenant.Production.ProductionOrder.Create",
                update: "Pages.Tenant.Production.ProductionOrder.Update",
                void: "Pages.Tenant.Production.ProductionOrder.UpdateStatusToVoid",
                draft: "Pages.Tenant.Production.ProductionOrder.UpdateStatusToDraft",
                publish: "Pages.Tenant.Production.ProductionOrder.UpdateStatusToPublish",
                delete: "Pages.Tenant.Production.ProductionOrder.Delete",
                getDetail: "Pages.Tenant.Production.ProductionOrder.GetDetail",
                canSeePrice: "Pages.Tenant.Production.ProductionOrder.CanSeePrice",
                canEditAccount: "Pages.Tenant.Production.ProductionOrder.CanEditAccount",
                canViewAccount: "Pages.Tenant.Production.ProductionOrder.CanViewAccount",
                canAutoInventory: "Pages.Tenant.Production.ProductionOrder.AutoInventory",
                getListProductionOrderItemReceipt: "Pages.Tenant.Production.ProductionOrder.GetListProductionOrderForItemReceipt",
                getListProductionOrderItemIssue: "Pages.Tenant.Production.ProductionOrder.GetListProductionOrderForItemIssue",
                calculate: "Pages.Tenant.Production.ProductionOrder.Calculate",
                canViewCalculationState: "Pages.Tenant.Production.ProductionOrder.CanViewCalculationState"
            },
            productionProcess: {
                get: "Pages.Tenant.Production.Process.GetList",
                find: "Pages.Tenant.Production.Process.Find",
                create: "Pages.Tenant.Production.Process.Create",
                update: "Pages.Tenant.Production.Process.Update",
                disable: "Pages.Tenant.Production.Process.UpdateStatusToDisable",
                enable: "Pages.Tenant.Production.Process.UpdateStatusToEnable",
                delete: "Pages.Tenant.Production.Process.Delete",
                getDetail: "Pages.Tenant.Production.Process.GetDetail",
            },
            productionPlan: {
                get: "Pages.Tenant.Production.Plan.GetList",
                find: "Pages.Tenant.Production.Plan.Find",
                create: "Pages.Tenant.Production.Plan.Create",
                update: "Pages.Tenant.Production.Plan.Update",
                close: "Pages.Tenant.Production.Plan.Close",
                open: "Pages.Tenant.Production.Plan.Open",
                delete: "Pages.Tenant.Production.Plan.Delete",
                getDetail: "Pages.Tenant.Production.Plan.GetDetail",
                calculate: "Pages.Tenant.Production.Plan.Calculate",
            },
            productionLine: {
                get: "Pages.Tenant.Production.Line.GetList",
                find: "Pages.Tenant.Production.Line.Find",
                create: "Pages.Tenant.Production.Line.Create",
                update: "Pages.Tenant.Production.Line.Update",
                disable: "Pages.Tenant.Production.Line.Disable",
                enable: "Pages.Tenant.Production.Line.Enable",
                delete: "Pages.Tenant.Production.Line.Delete",
                getDetail: "Pages.Tenant.Production.Line.GetDetail",
            }
        },

        customers: {
            main: "Pages.Tenant.Customers",
            customer: {
                get: "Pages.Tenant.Customer.GetList",
                enable: "Pages.Tenant.Customer.Enable",
                disable: "Pages.Tenant.Customer.Disable",
                create: "Pages.Tenant.Customer.Create",
                delete: "Pages.Tenant.Customer.Delete",
                update: "Pages.Tenant.Customer.Update",
                detail: "Pages.Tenant.Customer.GetDetail",
                find: "Pages.Tenant.Customer.Find",
                exportExcel: "Pages.Tenant.Customer.ExportExcel",
                importExcel: "Pages.Tenant.Customer.ImportExcel"

            },

            saleOrder: {
                get: "Pages.Tenant.Customers.SaleOrder.GetList",
                enable: "Pages.Tenant.Customers.SaleOrder.Enable",
                disable: "Pages.Tenant.Customers.SaleOrder.Disable",
                create: "Pages.Tenant.Customers.SaleOrder.Create",
                delete: "Pages.Tenant.Customers.SaleOrder.Delete",
                update: "Pages.Tenant.Customers.SaleOrder.Update",
                detail: "Pages.Tenant.Customers.SaleOrder.GetDetail",
                find: "Pages.Tenant.Customers.SaleOrder.Find",
                draft: "Pages.Tenant.Customers.SaleOrder.UpdateToDraft",
                close: "Pages.Tenant.Customers.SaleOrder.UpdateToClose",
                void: "Pages.Tenant.Customers.SaleOrder.UpdateToVoid",
                publish: "Pages.Tenant.Customers.SaleOrder.UpdateToPublish",
                canSeePrice: "Pages.Tenant.Customers.SaleOrder.CanSeePrice",
                updateInventoryStatus: "Pages.Tenant.Customers.SaleOrder.UpdateInventoryStatus",
                editExchangeRate: "Pages.Tenant.Customers.SaleOrder.EditExchangeRate"
            },

            deliverySchedule: {
                main:"Pages.Tenant.Customers.DeliverySchedules",
                get: "Pages.Tenant.Customers.DeliverySchedules.GetList",              
                create: "Pages.Tenant.Customers.DeliverySchedules.Create",
                delete: "Pages.Tenant.Customers.DeliverySchedules.Delete",
                update: "Pages.Tenant.Customers.DeliverySchedules.Update",
                detail: "Pages.Tenant.Customers.DeliverySchedules.GetDetail",
                find: "Pages.Tenant.Customers.DeliverySchedules.Find",            
                close: "Pages.Tenant.Customers.DeliverySchedules.UpdateToClose",
                void: "Pages.Tenant.Customers.DeliverySchedules.UpdateToVoid",
                publish: "Pages.Tenant.Customers.DeliverySchedules.UpdateToPublish",
                draft: "Pages.Tenant.Customers.DeliverySchedules.UpdateToDraft",
            },

            card: {
                main :"Pages.Tenant.Customer.Cards",
                get: "Pages.Tenant.Customer.Cards.GetList",
                enable: "Pages.Tenant.Customer.Cards.Enable",
                disable: "Pages.Tenant.Customer.Cards.Disable",
                create: "Pages.Tenant.Customer.Cards.Create",
                delete: "Pages.Tenant.Customer.Cards.Delete",
                update: "Pages.Tenant.Customer.Cards.Update",
                detail: "Pages.Tenant.Customer.Cards.View",
                find: "Pages.Tenant.Customer.Cards.Find",
                import :"Pages.Tenant.Customer.Cards.Import",
                export :"Pages.Tenant.Customer.Cards.Export",
                deactivate :"Pages.Tenant.Customer.Cards.Deactivate"
            },
            invoice: {
                get: "Pages.Tenant.Customers.Invoices.GetList",
                create: "Pages.Tenant.Customers.Invoices.Create",
                delete: "Pages.Tenant.Customers.Invoices.Delete",
                update: "Pages.Tenant.Customers.Invoices.Update",
                detail: "Pages.Tenant.Customers.Invoices.GetDetail",
                find: "Pages.Tenant.Customers.Invoices.Find",
                getInvoice: "Pages.Tenant.Customers.Invoices.GetInvoice",
                getInvoiceItem: "Pages.Tenant.Customers.Invoices.GetInvoiceItems",
                updateToDraft: "Pages.Tenant.Customers.Invoices.UpdateToDraft",
                updateToVoid: "Pages.Tenant.Customers.Invoices.UpdateToVoid",
                updateToPublish: "Pages.Tenant.Customers.Invoices.UpdateToPublish",
                canSeePrice: "Pages.Tenant.Customers.Invoices.CanSeePrice",
                canEditAccount: "Pages.Tenant.Customers.Invoices.CanEditAccount",
                canViewAccount: "Pages.Tenant.Customers.Invoices.CanViewAccount",
                canEditQty: "Pages.Tenant.Customers.Invoices.EditQty",
                canSaleOrder: "Pages.Tenant.Customers.Invoices.CanSaleOrder",
                canItemIssue: "Pages.Tenant.Customers.Invoices.CanItemIssue",
                chooseAccounts: "Pages.Tenant.Customers.Invoices.ChooseAccounts",
                editExchangeRate: "Pages.Tenant.Customers.Invoices.EditExchangeRate",
                customerCreditChooseAccounts: "Pages.Tenant.Customers.Invoices.CustomerCreditChooseAccounts",
                createCustomerCredit: "Pages.Tenant.Customers.Invoices.CreateCustomerCredit",
                import: "Pages.Tenant.Customers.Invoices.ImportExcel",
                setting: "Pages.Tenant.Customers.Invoices.Setting",
                importCustomer: "Pages.Tenant.Customers.Credit.Import",
                tamplateCustomerCredit: "Pages.Tenant.Customers.Credit.ExportCustomerCreditTamplate",
                tamplateInvoice: "Pages.Tenant.Customers.Invoices.ExportExcelTamplate",
                getItemIssueSale: "Pages.Tenant.Customers.ItemIssues.GetItemIssues.ForCustomerCredit",
                getItemReceiptCustomerCredit: "Pages.Tenant.Vendors.ItemReceipts.GetItemReceipts.CustomerCredit",
                canDeleteVoid: "Pages.Tenant.Common.DeleteVoid",
                canMultiDelete: "Pages.Tenant.Customer.Invoice.MultiDelete",
            },

            invoiceTemplate: {
                page: "Pages.Tenant.Customer.InvoiceTemplates",
                delete: "Pages.Tenant.Customer.InvoiceTemplates.Delete",
                create: "Pages.Tenant.Customer.InvoiceTemplates.Create",
                update: "Pages.Tenant.Customer.InvoiceTemplates.Update",
                disable: "Pages.Tenant.Customer.InvoiceTemplates.Disable",
                enable: "Pages.Tenant.Customer.InvoiceTemplates.Enable",
                getList: "Pages.Tenant.Customer.InvoiceTemplates.GetList",
                getDetail: "Pages.Tenant.Customer.InvoiceTemplates.GetDetail",
            },

            itemIssue: {
                get: "Pages.Tenant.Customers.ItemIssues.GetList",
                create: "Pages.Tenant.Customers.ItemIssues.Create",
                delete: "Pages.Tenant.Customers.ItemIssues.Delete",
                update: "Pages.Tenant.Customers.ItemIssues.Update",
                detail: "Pages.Tenant.Customers.ItemIssues.GetDetail",
                find: "Pages.Tenant.Customers.ItemIssues.Find",
                getInvoice: "Pages.Tenant.Customers.ItemIssues.GetInvoice",
                getInvoiceItem: "Pages.Tenant.Customers.ItemIssues.GetInvoiceItems",
                updateToDraft: "Pages.Tenant.Customers.ItemIssues.UpdateStatusToDraft",
                updateToVoid: "Pages.Tenant.Customers.ItemIssues.UpdateStatusToVoid",
                updateToPublish: "Pages.Tenant.Customers.ItemIssues.UpdateStatusToPublish",
                canSeePrice: "Pages.Tenant.Customers.ItemIssues.CanSeePrice",
                canEditAccount: "Pages.Tenant.Customers.ItemIssues.CanEditAccount",
                canViewAccount: "Pages.Tenant.Customers.ItemIssues.CanViewAccount",
                canSaleOrder: "Pages.Tenant.Customers.ItemIssues.CanSaleOrder",
                canInvoice: "Pages.Tenant.Customers.ItemIssues.CanInvoice",
                editConvertInvoice: "Pages.Tenant.Customers.ItemIssues.EditConvertInvoice",
                showConvertInvoice: "Pages.Tenant.Customers.ItemIssues.ShowConvertInvoice",
                canCreateAdjustment: "Pages.Tenant.Customers.ItemIssues.CreateAdjustment",
                canCreateOther: "Pages.Tenant.Customers.ItemIssues.CreateOther",
                canCreateTransfer: "Pages.Tenant.Customers.ItemIssues.CreateTransfers",
                canCreateVendorCredit: "Pages.Tenant.Customers.ItemIssues.CreateVendorCredits",
                canCreateProductionOrder: "Pages.Tenant.Customers.ItemIssues.CreateProductionOrder",
                canproductionOrder: "Pages.Tenant.Production.ProductionOrder.GetProductionOrderForItemIssue",
                canItemRceiptPurchase: "Pages.Tenant.Vendors.ItemReceipts.GetItemReceipts.VendorCredit",
                canvendorCredit: "Pages.Tenant.Vendors.Bills.GetListForItemReceipt",
                importItemIssueAdjustment: "Pages.Tenant.Customers.ItemIssues.ImportExcelItemIssueAdjustment",
                exportExcelTemplateItemIssueAdjustment: "Pages.Tenant.Customers.ItemIssues.ExportExcelItemIssueAdjustment",
                canDelivery: "Pages.Tenant.Customers.ItemIssues.CanDelivery",
            },
            receivePayment: {
                get: "Pages.Tenant.Customers.ReceivePayments.GetList",
                create: "Pages.Tenant.Customers.ReceivePayments.Create",
                delete: "Pages.Tenant.Customers.ReceivePayments.Delete",
                update: "Pages.Tenant.Customers.ReceivePayments.Update",
                detail: "Pages.Tenant.Customers.ReceivePayments.GetDetail",
                find: "Pages.Tenant.Customers.ReceivePayments.Find",
                updateToDraft: "Pages.Tenant.Customers.ReceivePayments.UpdateStatusToDraft",
                updateToVoid: "Pages.Tenant.Customers.ReceivePayments.UpdateStatusToVoid",
                updateToPublish: "Pages.Tenant.Customers.ReceivePayments.UpdateStatusToPublish",
                viewInvoiceHistory: "Pages.Tenant.Customers.ReceivePayments.ViewInvoiceHistory",
                viewCustomerCreditHistory: "Pages.Tenant.Customers.ReceivePayments.ViewCustomerCreditHistory",
                canEditAccount: "Pages.Tenant.Customers.ReceivePayments.CanEditAccount",
                canViewAccount: "Pages.Tenant.Customers.ReceivePayments.CanViewAccount",
                canDeleteVoid: "Pages.Tenant.Common.DeleteVoid",
                multiDelete: "Pages.Tenant.Customers.ReceivePayments.MultiDelete",
                exportExcel: "Pages.Tenant.Customers.ReceivePayments.Export.Excel",
                editExchangeRate: "Pages.Tenant.Customers.ReceivePayments.EditExchangeRate"
                //canPayByCredit: "Pages.Tenant.Customers.ReceivePayments.CanPayByCredit"
            },
            itemPrices: {
                get: "Pages.Tenant.ItemPrices.GetList",
                create: "Pages.Tenant.ItemPrices.Create",
                delete: "Pages.Tenant.ItemPrices.Delete",
                update: "Pages.Tenant.ItemPrices.Update",
                detail: "Pages.Tenant.ItemPrices.GetDetail",
                find: "Pages.Tenant.ItemPrices.Find",
                export: "Pages.Tenant.ItemPrices.Export",
            },
        },
        accounting: {
            main: "Pages.Tenant.Accounting",
            generalJournal: {
                get: "Pages.Tenant.Accounting.Journals.GetList",
                enable: "Pages.Tenant.Accounting.Journals.Enable",
                disable: "Pages.Tenant.Accounting.Journals.Disable",
                create: "Pages.Tenant.Accounting.Journals.Create",
                import: "Pages.Tenant.Accounting.Journals.ImportExcel",
                export: "Pages.Tenant.Accounting.Journals.ExportExcel",
                delete: "Pages.Tenant.Accounting.Journals.Delete",
                update: "Pages.Tenant.Accounting.Journals.Update",
                find: "Pages.Tenant.Accounting.Journals.Find",
                void: "Pages.Tenant.Accounting.Journals.UpdateStatusToVoid",
                draft: "Pages.Tenant.Accounting.Journals.UpdateStatusToDraft",
                publish: "Pages.Tenant.Accounting.Journals.UpdateStatusToPublish",
                getDetail: "Pages.Tenant.Accounting.Journals.GetDetail"
            },
            lockTransaction:
            {
                get: "Pages.Tenant.Accounting.Locks.GetList",
                create: "Pages.Tenant.Accounting.Locks.CreateOrUpdate",
            }
        },
        closePeriod: {
            get: "Pages.Tenant.Close.Period.GetList",
            create: "Pages.Tenant.Close.Period.Create",
            delete: "Pages.Tenant.Close.Period.Delete",
        },
        report: {
            main: "Pages.Tenant.Report",
            create: "Pages.Tenant.Report.Create",
            update: "Pages.Tenant.Report.Update",
            delete: "Pages.Tenant.Report.Delete",
            viewAllTemplate: "Pages.Tenant.Report.ViewOriginal",
            viewSaveTemplate: "Pages.Tenant.Report.ViewTemplate",
            canEditAllReport: "Pages.Tenant.Report.CanEditAllTemplate",
            generalJournal: {
                get: "Pages.Tenant.Report.Journals",
                update: "Pages.Tenant.Report.Journals.Update",
                exportExcel: "Pages.Tenant.Report.Journals.ExportExcel",
                exportPdf: "Pages.Tenant.Report.Journals.ExportPdf"
            },
            inventory: {
                get: "Pages.Tenant.Report.Inventory.Summary",
                exportExcel: "Pages.Tenant.Report.Inventory.Summary.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Inventory.Summary.Export.Pdf",
                recalculateAvg: "Pages.Tenant.Report.Inventory.Summary.RecalculateAvg",
            },
            inventoryDetail: {
                get: "Pages.Tenant.Report.Inventory.Detail",
                exportExcel: "Pages.Tenant.Report.Inventory.Detail.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Inventory.Detail.Export.Pdf",
                recalculateAvg: "Pages.Tenant.Report.Inventory.Detail.RecalculateAvg",
            },
            traceability: {
                get: "Pages.Tenant.Report.Traceability",
                print: "Pages.Tenant.Report.Traceability.Print",
                viewCustomer: "Pages.Tenant.Report.Traceability.ViewCustomer",
                download: "Pages.Tenant.Report.Traceability.Download"
            },
            batchNoBalance: {
                get: "Pages.Tenant.Report.BatchNoBalance",
                exportPdf: "Pages.Tenant.Report.BatchNoBalance.ExportPdf",
                exportExcel: "Pages.Tenant.Report.BatchNoBalance.ExportExcel"
            },
            production: {
                get: "Pages.Tenant.Report.ProductionPlan",
                exportPdf: "Pages.Tenant.Report.ProductionPlan.ExportPdf",
                exportExcel: "Pages.Tenant.Report.ProductionPlan.ExportExcel",
                calculate: "Pages.Tenant.Report.ProductionPlan.Calculate",
            },
            productionOrder: {
                get: "Pages.Tenant.Report.ProductionOrder",
                exportPdf: "Pages.Tenant.Report.ProductionOrder.ExportPdf",
                exportExcel: "Pages.Tenant.Report.ProductionOrder.ExportExcel",
                calculate: "Pages.Tenant.Report.ProductionOrder.Calculate",
            },
            stockbalance: {
                get: "Pages.Tenant.Report.Stock.Balance",
                exportExcel: "Pages.Tenant.Report.Stock.Balance.Export.Excel",
                exportPdf: "Pages.Tenant.Report.Stock.Balance.Export.Pdf",
            },
            assetbalance: {
                get: "Pages.Tenant.Report.Asset.Balance",
                exportExcel: "Pages.Tenant.Report.Asset.Balance.Export.Excel",
                exportPdf: "Pages.Tenant.Report.Asset.Balance.Export.Pdf",
            },
            inventoryTransaction: {
                get: "Pages.Tenant.Report.Inventory.InventoryTransaction",
                exportExcel: "Pages.Tenant.Report.Inventory.InventoryTransaction.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Inventory.InventoryTransaction.Export.Pdf",
            },
            saleInvoice: {
                get: "Pages.Tenant.Report.SaleInvoice",
                exportExcel: "Pages.Tenant.Report.SaleInvoice.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleInvoice.Export_Pdf",
            },
            saleInvoiceDetail: {
                get: "Pages.Tenant.Report.SaleInvoiceDetail",
                exportExcel: "Pages.Tenant.Report.SaleInvoiceDetail.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleInvoiceDetail.Export_Pdf",
            },
            saleInvoiceByItemProperty: {
                exportExcel : "Pages.Tenant.Report.SaleInvoiceByProperty.Export_Excel",
                exportPdf : "Pages.Tenant.Report.SaleInvoiceByProperty.Export_Pdf",
                get : "Pages.Tenant.Report.SaleInvoiceByProperty",
            },
            saleReturn: {
                get: "Pages.Tenant.Report.SaleReturn",
                exportExcel: "Pages.Tenant.Report.SaleReturn.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleReturn.Export_Pdf",
            },
            purchasing: {
                get: "Pages.Tenant.Report.Purchasing",
                exportExcel: "Pages.Tenant.Report.Purchasing.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Purchasing.Export.Pdf"
            },
            profitLoss: {
                get: "Pages.Tenant.Report.Income",
                exportExcel: "Pages.Tenant.Report.Income.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Income.Export.Pdf"
            },
            balanceSheet: {
                get: "Pages.Tenant.Report.BalanceSheet",
                exportExcel: "Pages.Tenant.Report.BalanceSheet.ExportExcel",
                exportPdf: "Pages.Tenant.Report.BalanceSheet.ExportPdf"
            },
            ledger: {
                get: "Pages.Tenant.Report.Ledger",
                exportExcel: "Pages.Tenant.Report.Ledger.ExportExcel",
                exportPdf: "Pages.Tenant.Report.Ledger.ExportPdf"
            },
            cash: {
                get: "Pages.Tenant.Report.Cash",
                exportExcel: "Pages.Tenant.Report.Cash.ExportExcel",
                exportPdf: "Pages.Tenant.Report.Cash.ExportPdf",
            },
            cashFlow: {
                get: "Pages.Tenant.Report.CashFlow",
                exportExcel: "Pages.Tenant.Report.CashFlow.ExportExcel",
                exportPdf: "Pages.Tenant.Report.CashFlow.ExportPdf",
            },
            customerAging: {
                get: "Pages.Tenant.Report.Customer.CustomerAging",
                exportExcel: "Pages.Tenant.Report.Customer.CustomerAging.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Customer.CustomerAging.Export_Pdf"
            },
            customerByInvoice: {
                get: "Pages.Tenant.Report.Customer.CustomerByInvoice",
                exportExcel: "Pages.Tenant.Report.Customer.CustomerByInvoice.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Customer.CustomerByInvoice.Export_Pdf"
            },
            arByInvoiceWithPayment: {
                get: "Pages.Tenant.Report.Customer.CustomerByInvoiceWithPayment",
                exportExcel: "Pages.Tenant.Report.Customer.CustomerByInvoiceWithPayment.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Customer.CustomerByInvoiceWithPayment.Export_Pdf"
            },
            vendorAging: {
                get: "Pages.Tenant.Report.Vendor.VendorAging",
                exportExcel: "Pages.Tenant.Report.Vendor.VendorAging.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Vendor.VendorAging.Export_Pdf"
            },
            vendorByBill: {
                get: "Pages.Tenant.Report.Vendor.VendorByBill",
                exportExcel: "Pages.Tenant.Report.Vendor.VendorByBill.Export_Excel",
                exportPdf: "Pages.Tenant.Report.Vendor.VendorByBill.Export_Pdf"
            },
            purchaseByItemProperty: {
                get:  "Pages.Tenant.Report.Vendor.PurchaseByItemProperty",
                exportExcel : "Pages.Tenant.Report.Vendor.PurchaseByItemProperty.Export_Excel",
                exportPdf : "Pages.Tenant.Report.Vendor.PurchaseByItemProperty.Export_Pdf",
            },
            purchaseOrder: {
                get: "Pages.Tenant.Report.PurchaseOrder",
                exportExcel: "Pages.Tenant.Report.PurchaseOrder.Export_Excel",
                exportPdf: "Pages.Tenant.Report.PurchaseOrder.Export_Pdf"
            },
            saleOrder: {
                get: "Pages.Tenant.Report.SaleOrder",
                exportExcel: "Pages.Tenant.Report.SaleOrder.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleOrder.Export_Pdf"
            },
            saleOrderDetail: {
                get: "Pages.Tenant.Report.SaleOrderDetail",
                exportExcel: "Pages.Tenant.Report.SaleOrderDetail.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleOrderDetail.Export_Pdf",
            },
            saleOrderByItemProperty: {
                get: "Pages.Tenant.Report.SaleOrderByItemProperty",
                exportExcel: "Pages.Tenant.Report.SaleOrderByItemProperty.Export_Excel",
                exportPdf: "Pages.Tenant.Report.SaleOrderByItemProperty.Export_Pdf",
            },
            DeliveryScheduleDetail: {              
                get: "Pages.Tenant.Report.DeliverySchedule.Detail",
                exportExcel: "Pages.Tenant.Report.DeliverySchedule.Detail.Export_Excel",
                exportPdf: "Pages.Tenant.Report.DeliverySchedule.Detail.Export_Pdf",
            },
            DeliveryScheduleSummary: {              
                get: "Pages.Tenant.Report.DeliverySchedule.Summary",
                exportExcel: "Pages.Tenant.Report.DeliverySchedule.Summary.Export_Excel",
                exportPdf: "Pages.Tenant.Report.DeliverySchedule.Summary.Export_Pdf",
            },
            deliveryScheduleByItemProperty: {
                get: "Pages.Tenant.Report.DeliveryScheduleByItemProperty",
                exportExcel: "Pages.Tenant.Report.DeliveryScheduleByItemProperty.Export_Excel",
                exportPdf: "Pages.Tenant.Report.DeliveryScheduleByItemProperty.Export_Pdf",
            },
            profitByInvoice: {
                get: "Pages.Tenant.Report.ProfitByInvoice",
                exportExcel: "Pages.Tenant.Report.ProfitByInvoice.Export_Excel",
                exportPdf: "Pages.Tenant.Report.ProfitByInvoice.Export_Pdf"
            },
            trialBalance: {
                get: "Pages.Tenant.Report.TrialBalance",
                exportExcel : "Pages.Tenant.Report.TrialBalance.ExportExcel",
                exportPdf : "Pages.Tenant.Report.TrialBalance.ExportPdf"
            },
            qcTest: {
                exportExcel: "Pages.Tenant.Report.QCTest.Export_Excel",
                exportPdf: "Pages.Tenant.Report.QCTest.Export_Pdf",
                get : "Pages.Tenant.Report.QCTest"
            }
        },
        administrator: {
            userGroups: {
                create: "Pages.Administration.UserGroups.Create",
                update: "Pages.Administration.UserGroups.Update",
                delete: "Pages.Administration.UserGroups.Delete",
                enable: "Pages.Administration.UserGroups.Enable",
                disable: "Pages.Administration.UserGroups.Disable",
                get: "Pages.Administration.UserGroups.GetList",
                getDetail: "Pages.Administration.UserGroups.GetDetail",
                find: "Pages.Administration.Roles.UserGroups.Find",
            },



        },
        userActivies: {
            get: "Pages.Tenant.UserActivities.GetList",
            export: "Pages.Tenant.UserActivities.ExportExcel",
        },
        app: {
            get: "Pages.Tenant.App",
        },
        pos: {
            pos: "Pages.Tenant.Customers.POS",
            get: "Pages.Tenant.Customers.POS.GetList",
            create: "Pages.Tenant.Customers.POS.Create",
            void: "Pages.Tenant.Customers.POS.UpdateToVoid",
            print: "Pages.Tenant.Customers.POS.Print",
            detail: "Pages.Tenant.Customers.POS.GetDetail",
            canSeePrice: "Pages.Tenant.Customers.POS.CanSeePrice",
            createCustomer: "Pages.Tenant.Customer.CreatePOS",
            updateCustomer: "Pages.Tenant.Customer.UpdatePOS",
            enableCustomer: "Pages.Tenant.Customer.EnablePOS",
            disableCustomer: "Pages.Tenant.Customer.DisablePOS",
            deleteCustomer: "Pages.Tenant.Customer.DeletePOS",
            getlistCustomer: "Pages.Tenant.Customer.GetListPOS",
            getDetailCustomer: "Pages.Tenant.Customer.GetDetailPOS",

            saleReturn: "Pages.Tenant.Customers.Invoice.SaleReturn",
            createSaleReturn: "Pages.Tenant.Customers.Invoice.CreateSaleReturn",
            getListSaleReturn: "Pages.Tenant.Customers.Invoice.ListSaleReturn",
            getListSaleReturnUnpaid: "Pages.Tenant.Customers.Invoice.ListSaleReturn.Unpaid",
            voidSaleReturn: "Pages.Tenant.Customers.Invoice.VoidSaleReturn",
            updateSaleReturn: "Pages.Tenant.Customers.Invoice.UpdateSaleReturn",
            deleteVoideSaleReturn: "Pages.Tenant.Customers.Invoice.DeleteVoideSaleReturn",
            viewSaleReturn: "Pages.Tenant.Customers.Invoice.ViewSaleReturn",
            viewPosSetting :"Pages.Tenant.Customers.POSSetting_GetDetail",
            createPosSetting:"Pages.Tenant.Customers.POSSetting_CreateOrUpdate",
            deletePosSetting:"Pages.Tenant.Customers.POSSetting_Delete"

        },

        cleanRounding: "Pages.Tenant.CleanRounding",
        changeJournalDate: "Pages.Tenant.ChangeJournalDate"
    };

    // host module
    public static host = {
        client: {
            get: "Pages.Host.Client",
            accountType: {
                get: "Pages.Host.Client.AccountTypes",
                enable: "Pages.Host.Client.AccountTypes_Enable",
                disable: "Pages.Host.Client.AccountTypes_Disable",
                create: "Pages.Host.Client.AccountTypes_Create",
                delete: "Pages.Host.Client.AccountTypes_Delete",
                update: "Pages.Host.Client.AccountTypes_Edit",
                exportExcel: "Pages.Host.Client.AccountTypes.ExportExcel",
                importExcel: "Pages.Host.Client.AccountTypes.ImportExcel",
            },

            referral: {
                main: "Pages.Host.Referrals",
                get: "Pages.Host.Referrals.GetList",
                enable: "Pages.Host.Referrals.Enable",
                disable: "Pages.Host.Referrals.Disable",
                create: "Pages.Host.Referrals.Create",
                delete: "Pages.Host.Referrals.Delete",
                update: "Pages.Host.Referrals.Edit",  
                view: "Pages.Host.Referrals.GetDetail",                   
            },

            currency: {
                get: "Pages.Host.Client.Currencies.GetList",
                sync: "Pages.Host.Client.Currencies.Sync"
            },
            itemType: {
                get: "Pages.Host.Client.ItemType.GetList",
                sync: "Pages.Host.Client.ItemType.Sync"
            },
            format: {
                get: "Pages.Host.Client.Formats.GetList",
                sync: "Pages.Host.Client.Formats.Sync"
            },
            paymentMethod: {
                page: "Pages.Host.Client.PaymentMethods",
                create: "Pages.Host.Client.PaymentMethods.Create",
                update: "Pages.Host.Client.PaymentMethods.Update",
                delete: "Pages.Host.Client.PaymentMethods.Delete",
                enable: "Pages.Host.Client.PaymentMethods.Enable",
                disable: "Pages.Host.Client.PaymentMethods.Disable",
                getList: "Pages.Host.Client.PaymentMethods.GetList",
                getDetail: "Pages.Host.Client.PaymentMethods.GetDetail",
            },
            calculationSchedule: {
                execute: "Pages.Host.Client.CalculationSchedule",
                create: "Pages.Host.Client.CalculationSchedule.Create",
                edit: "Pages.Host.Client.CalculationSchedule.Edit",
                delete: "Pages.Host.Client.CalculationSchedule.Delete",
                getList: "Pages.Host.Client.CalculationSchedule.GetList",
                getDetail: "Pages.Host.Client.CalculationSchedule.GetDetail",
                enable: "Pages.Host.Client.CalculationSchedule.Enable",
                disable: "Pages.Host.Client.CalculationSchedule.Disable",
            },
            batchNoFormula: {
                page: "Pages.Host.Client.BatchNoFormula",
                create: "Pages.Host.Client.BatchNoFormula.Create",
                edit: "Pages.Host.Client.BatchNoFormula.Edit",
                delete: "Pages.Host.Client.BatchNoFormula.Delete",
                getList: "Pages.Host.Client.BatchNoFormula.GetList",
                getDetail: "Pages.Host.Client.BatchNoFormula.GetDetail",
                find: "Pages.Host.Client.BatchNoFormula.Find",
                enable: "Pages.Host.Client.BatchNoFormula.Enable",
                disable: "Pages.Host.Client.BatchNoFormula.Disable",
            },
            packagePromotion: {
                page : "Pages.Host.Client.PackagePromotions",
                create : "Pages.Host.Client.PackagePromotions.Create",
                update : "Pages.Host.Client.PackagePromotions.Update",
                delete : "Pages.Host.Client.PackagePromotions.Delete",
                enable : "Pages.Host.Client.PackagePromotions.Enable",
                disable : "Pages.Host.Client.PackagePromotions.Disable",
                getList : "Pages.Host.Client.PackagePromotions.GetList",
                getDetail : "Pages.Host.Client.PackagePromotions.GetDetail",
                find : "Pages.Host.Client.PackagePromotions.Find",
            },
            package: {
                page : "Pages.Host.Client.Packages",
                create : "Pages.Host.Client.Packages.Create",
                update : "Pages.Host.Client.Packages.Update",
                delete : "Pages.Host.Client.Packages.Delete",
                enable : "Pages.Host.Client.Packages.Enable",
                disable : "Pages.Host.Client.Packages.Disable",
                getList : "Pages.Host.Client.Packages.GetList",
                getDetail : "Pages.Host.Client.Packages.GetDetail",
                find : "Pages.Host.Client.Packages.Find",
            }



        },

        tenantByHost: {
            signUps: {
                main: "Pages.Tenants.SignUps",
                delete: "Pages.Tenants.SignUps.Delete",
                enable: "Pages.Tenants.SignUps.Enable",
                disable: "Pages.Tenants.SignUps.Disable",
                get: "Pages.Tenants.SignUps.GetList",
                find: "Pages.Tenants.SignUps.Find",
                edit: "Pages.Tenants.SignUps.Edit",
                view: "Pages.Tenants.SignUps.GetDetail",
                create: "Pages.Tenants.SignUps.Create",
                linkTenant: "Pages.Tenants.SignUps.LinkTenant",
                updateStatus: "Pages.Tenants.SignUps.UpdateStatus"
            },
            hosttenant: {
                get: "Pages.Tenants.GetList",
                create: "Pages.Tenants.Create",
                edit: "Pages.Tenants.Edit",
                changeFeatures: "Pages.Tenants.ChangeFeatures",
                delete: "Pages.Tenants.Delete",
                impersonation: "Pages.Tenants.Impersonation",
            },
            apiClient: {
                main: "Pages.Administration.Developer.ApiClients",
                create: "Pages.Administration.Developer.ApiClients.Create",
                delete: "Pages.Administration.Developer.ApiClients.Delete",
                enable: "Pages.Administration.Developer.ApiClients.Enable",
                disable: "Pages.Administration.Developer.ApiClients.Disable",
                update: "Pages.Administration.Developer.ApiClients.Update",
                detail: "Pages.Administration.Developer.ApiClients.Detail",
            }


        }


    }


}
