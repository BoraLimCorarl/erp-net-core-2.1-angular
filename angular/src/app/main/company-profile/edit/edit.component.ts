import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase, GalleryComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import { ChartAccountCombo, ChartAccountComboComponent } from './../../shared/chart-account-combo.component';
import {
    CompanyProfileServiceProxy, TenantDetailOutput, UpdateTenantInput,
    CAddress as Address, AccountCycle, FormatServiceProxy, GetFormatListInput, GetLsitAutoSequenceDetailOutput, CurrencyDetailOutput, MultiCurrencyOutput, TenantSettingsServiceProxy
} from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { IAjaxResponse } from '../../../../../node_modules/abp-ng2-module/dist/src/abpHttpInterceptor';
import { FileUploader, FileUploaderOptions } from '../../../../../node_modules/ng2-file-upload';
import { AppConsts } from '../../../../shared/AppConsts';
import { TokenService } from '../../../../../node_modules/abp-ng2-module/dist/src/auth/token.service';
import { PermissionName } from '../../../shared/common/auth/permission-name.component';
import { EditLastNumberComponent } from '../edit-last-number/edit-last-number.component';
import { BsModalService } from 'ngx-bootstrap';
import { Guid } from 'guid-typescript';
@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends GalleryComponentBase implements OnInit,AfterViewInit {

    formatDates = [{ id: 1, name: this.l('YYYY') }, { id: 2, name: this.l("YY") }, { id: 3, name: this.l("None") }];
    activeTap: string = 'companyProfile';
    @ViewChild('chartOfTransitAccount') chartOfTransitAccount: ChartAccountComboComponent;
    @ViewChild('chartOfBillAccount') chartOfBillAccount: ChartAccountComboComponent;
    @ViewChild('chartOfSaleAllowanceAccount') chartOfSaleAllowanceAccount: ChartAccountComboComponent;
    @ViewChild('chartOfBankTransferAccount') chartOfBankTransferAccount: ChartAccountComboComponent;
    @ViewChild('chartOfRoundDigitAccount') chartOfRoundDigitAccount: ChartAccountComboComponent;
    @ViewChild('chartOfVendorAccount') chartOfVendorAccount: ChartAccountComboComponent;
    @ViewChild('chartOfCustomerAccount') chartOfCustomerAccount: ChartAccountComboComponent;

    @ViewChild('chartOfCustomerAccount') chartOfInventoryAccount: ChartAccountComboComponent; 
    @ViewChild('chartOfCOGSAccount') chartOfCOGSAccount: ChartAccountComboComponent; 
    @ViewChild('chartOfRevenueAccount') chartOfRevenueAccount: ChartAccountComboComponent; 
    @ViewChild('chartOfExpenseAccount') chartOfExpenseAccount: ChartAccountComboComponent; 
    
    @ViewChild('chartOfExchangeLossAndGain') chartOfExchangeLossAndGain: ChartAccountComboComponent;    

    @ViewChild('chartOfFinishProductionAccount') chartOfFinishProductionAccount: ChartAccountComboComponent;
    @ViewChild('chartOfRawProductionAccount') chartOfRawProductionAccount: ChartAccountComboComponent;
    @ViewChild('chartOfOtherAccount') chartOfOtherAccount: ChartAccountComboComponent;
    @ViewChild('chartOfCustomerCreditSaleReturn') chartOfCustomerCreditSaleReturn: ChartAccountComboComponent;
    @ViewChild('chartOfItemIssueTransferAccount') chartOfItemIssueTransferAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAdjustmentAccount') chartOfAdjustmentAccount: ChartAccountComboComponent;
    @ViewChild('chartOfPhysicalCountItemIssue') chartOfAccountPhysicalCountItemIssue: ChartAccountComboComponent;

    @ViewChild('chartOfOtherReceiptAccount') chartOfOtherReceiptAccount: ChartAccountComboComponent;
    @ViewChild('chartOfVendorCreditPurchaseReturn') chartOfVendorCreditPurchaseReturn: ChartAccountComboComponent;
    @ViewChild('chartOfItemReceiptTransferAccount') chartOfItemReceiptTransferAccount: ChartAccountComboComponent;
    @ViewChild('chartOfAdjustmentReceiptAccount') chartOfAdjustmentReceiptAccount: ChartAccountComboComponent;
    @ViewChild('chartOfPhysicalCountItemReceipt') chartOfAccountPhysicalCountItemReceipt: ChartAccountComboComponent;
    isActive: boolean = false;

    itemList: MultiCurrencyOutput[] = [];
    currencyObj = new  CurrencyDetailOutput();
    isSubmitted: boolean = false;
    format: GetFormatListInput;
    dateFormatList: any;
    numberFormatList: any;
    phoneNumberError: boolean = true;
    periodStartDate: Date;
    periodEndDate: Date;
    model: TenantDetailOutput;
    currencyId: string;
    posCurrencyId: string;
    modelEdit: UpdateTenantInput;
    chartOfTransitAccountObj: ChartAccountCombo;
    chartOfBillAccountObj: ChartAccountCombo;
    chartOfSaleAllowanceAccountObj: ChartAccountCombo;
    chartOfBankTransferAccountObj: ChartAccountCombo;
    remoteServiceBaseUrl: string = AppConsts.remoteServiceBaseUrl;
    chartOfRoundDigitAccountObj: ChartAccountCombo;

    chartOfInventoryAccountObj: ChartAccountCombo;
    chartOfCOGSAccountObj: ChartAccountCombo;
    chartOfRevenueAccountObj: ChartAccountCombo;
    chartOfExpenseAccountObj: ChartAccountCombo;

    chartOfVendorAccountObj: ChartAccountCombo;
    chartOfCustomerAccountObj: ChartAccountCombo;
    chartOfExchangeLossAndGainObj: ChartAccountCombo;

    chartOfRawProductionAccountObj: ChartAccountCombo;
    chartOfFinishProductionAccountObj: ChartAccountCombo;

    chartOfCustomerCreditSaleReturnObj: ChartAccountCombo;
    chartOfItemIssueTransferAccountObj: ChartAccountCombo;
    chartOfAdjustmentAccountObj: ChartAccountCombo;
    chartOfOtherAccountObj: ChartAccountCombo;
    chartOfPhysicalCountIssueAccountObj: ChartAccountCombo;

    chartOfVendorCreditPurchaseReturnObj: ChartAccountCombo;
    chartOfItemReceiptTransferAccountObj: ChartAccountCombo;
    chartOfAdjustmentReceiptAccountObj: ChartAccountCombo;
    chartOfOtherReceiptAccountObj: ChartAccountCombo;
    chartOfPhysicalCountReceiptAccountObj: ChartAccountCombo;
    canViewPOS = this.isGranted(PermissionName.tenant.pos.pos)
    canViewProduction = this.isGranted(PermissionName.tenant.Productions.main)
    hasPosFeature = this.feature.isEnabled("App.CustomersFeaturePOS");
    hasProductionFeature = this.feature.isEnabled("App.ProductionFeature");
    hasCustomerInvoiceFeature = this.feature.isEnabled("App.CustomersFeatureInvoices");
    hasCustomerReceivePaymentFeature = this.feature.isEnabled("App.CustomersFeatureReceivePayments"); 
    hasBankFeature = this.feature.isEnabled("App.BankFeature");
    hasVendorsFeaturePayBills  = this.feature.isEnabled("App.VendorsFeaturePayBills");;
    hasVendorsFeatureBills = this.feature.isEnabled("App.VendorsFeatureBills");
    hasBankBankTransactions = this.feature.isEnabled("App.BankFeatureBankTransactions");
    hasProductionFeatureProductionPlan = this.feature.isEnabled("App.ProductionFeatureProductionPlan");
    hasCustomersPhysicalCountFeature = this.feature.isEnabled("App.CustomersFeaturePhysicalCounts");
    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    
    hasVendorsPurchaseOrderFeature = this.feature.isEnabled("App.VendorsFeaturePurchaseOrders");
    hasSaleOrderFeature = this.feature.isEnabled("App.CustomersFeatureSaleOrders");
    canClearDefaultValue: boolean = this.permission.isGranted(PermissionName.tenant.setup.companyProfile.clearDefaultValue);
    
    loading: boolean = false;
    saving: boolean = false;
    locationId: string;
    classId: string;
    isValidPhoneNumber: boolean;
    prefix = "ITM";
    codeItem = "0001";
    isAutoItemCode = true;
    taxId : string;
    blankItemImageUrl: string = './assets/images/blank_logo.png';
    logoUploader: FileUploader;
    constructor(injector: Injector, private _companyService: CompanyProfileServiceProxy,
        private _formatService: FormatServiceProxy,
        private titleService: Title,
        private _tenantSettingsService: TenantSettingsServiceProxy,
        //private _tokenService: TokenService,
        private modalService: BsModalService
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditCompanyProfile") + this.corarlApp);
    }
    
    ngAfterViewInit() {
        this.modelEdit.logoId = this.appSession.tenant != null &&  this.appSession.tenant.logoId != null  ? this.appSession.tenant.logoId : null;
        this.loadImage(this.modelEdit.logoId);
    }
    ngOnInit() {
        console.log(this.appSession);
       // this.initUploaders();
        this.currencyObj = new CurrencyDetailOutput();
        this.chartOfItemIssueTransferAccountObj = new ChartAccountCombo();
        this.chartOfItemReceiptTransferAccountObj = new ChartAccountCombo();
        this.chartOfCustomerCreditSaleReturnObj = new ChartAccountCombo();
        this.chartOfAdjustmentAccountObj = new ChartAccountCombo();
        this.chartOfOtherReceiptAccountObj = new ChartAccountCombo();
        this.chartOfAdjustmentReceiptAccountObj = new ChartAccountCombo();
        this.chartOfVendorCreditPurchaseReturnObj = new ChartAccountCombo();
        this.chartOfOtherAccountObj = new ChartAccountCombo();
        this.chartOfPhysicalCountReceiptAccountObj = new ChartAccountCombo();
        this.chartOfPhysicalCountIssueAccountObj = new ChartAccountCombo();

        this.chartOfInventoryAccountObj = new ChartAccountCombo();
        this.chartOfCOGSAccountObj = new ChartAccountCombo();
        this.chartOfRevenueAccountObj = new ChartAccountCombo();
        this.chartOfExpenseAccountObj = new ChartAccountCombo();

        this.model = new TenantDetailOutput();
        this.modelEdit = new UpdateTenantInput();
        this.model.companyAddress = new Address();
        this.model.legalAddress = new Address();
        this.chartOfBillAccountObj = new ChartAccountCombo();
        this.chartOfTransitAccountObj = new ChartAccountCombo();
        this.model.accountCycle = new AccountCycle();
        this.modelEdit.accountCycle = new AccountCycle();
        this.modelEdit.companyAddress = new Address();
        this.modelEdit.legalAddress = new Address();
        this.model.autoItemCode = true;
        this.model.prifix = this.prefix;
        this.model.itemCode = this.codeItem;
        this.loading = true;
        this._companyService.getDetail(
            this.appSession.tenantId
        ).pipe(finalize(() => this.loading = false)).subscribe((result) => {
            this.model = result;              
            this.isActive = true;
            this.posCurrencyId = result.posCurrencyId ? String(this.model.posCurrencyId) : null;
            this.currencyId = result.currencyId ? String(this.model.currencyId) : null;
            this.periodStartDate = new Date(this.model.accountCycle.startDate.toString());
            //this.periodEndDate = new Date(this.model.accountCycle.endDate.toString());
            this.locationId = result.locationId ? String(result.locationId) : null;
            this.classId = result.classId ? String(result.classId) : null;
            this.taxId = result.taxId? String(result.taxId): null;
            //----------------
            this.chartOfItemIssueTransferAccountObj = {
                accountCode: result.itemIssueTransfer ? result.itemIssueTransfer.accountCode : '',
                accountName: result.itemIssueTransfer ? result.itemIssueTransfer.accountName : '',
                id: result.itemIssueTransfer ? result.itemIssueTransfer.id : '',
                item: result.itemIssueTransfer ? result.itemIssueTransfer : ''
            };
            
            this.itemList = result.multiCurreceis.map(i => {
                let obj = MultiCurrencyOutput.fromJS({
                    id: i.id,
                    name: i.name,
                    code: i.code,
                    symbol: i.symbol,
                    currencyId: i.id
                });
                return obj;
            });
            this.chartOfItemReceiptTransferAccountObj = {
                accountCode: result.itemRecieptTransfer ? result.itemRecieptTransfer.accountCode : '',
                accountName: result.itemRecieptTransfer ? result.itemRecieptTransfer.accountName : '',
                id: result.itemRecieptTransfer ? result.itemRecieptTransfer.id : '',
                item: result.itemRecieptTransfer ? result.itemRecieptTransfer : ''
            };

            this.chartOfCustomerCreditSaleReturnObj = {
                accountCode: result.itemRecieptCustomerCredit ? result.itemRecieptCustomerCredit.accountCode : '',
                accountName: result.itemRecieptCustomerCredit ? result.itemRecieptCustomerCredit.accountName : '',
                id: result.itemRecieptCustomerCredit ? result.itemRecieptCustomerCredit.id : '',
                item: result.itemRecieptCustomerCredit ? result.itemRecieptCustomerCredit : ''
            };

            this.chartOfAdjustmentAccountObj = {
                accountCode: result.itemIssueAdjustment ? result.itemIssueAdjustment.accountCode : '',
                accountName: result.itemIssueAdjustment ? result.itemIssueAdjustment.accountName : '',
                id: result.itemIssueAdjustment ? result.itemIssueAdjustment.id : '',
                item: result.itemIssueAdjustment ? result.itemIssueAdjustment : ''
            };

            this.chartOfOtherReceiptAccountObj = {
                accountCode: result.itemRecieptOther ? result.itemRecieptOther.accountCode : '',
                accountName: result.itemRecieptOther ? result.itemRecieptOther.accountName : '',
                id: result.itemRecieptOther ? result.itemRecieptOther.id : '',
                item: result.itemRecieptOther ? result.itemRecieptOther : ''
            };

            this.chartOfAdjustmentReceiptAccountObj = {
                accountCode: result.itemRecieptAdjustment ? result.itemRecieptAdjustment.accountCode : '',
                accountName: result.itemRecieptAdjustment ? result.itemRecieptAdjustment.accountName : '',
                id: result.itemRecieptAdjustment ? result.itemRecieptAdjustment.id : '',
                item: result.itemRecieptAdjustment ? result.itemRecieptAdjustment : ''
            };
            this.chartOfVendorCreditPurchaseReturnObj = {
                accountCode: result.itemIssueVendorCredit ? result.itemIssueVendorCredit.accountCode : '',
                accountName: result.itemIssueVendorCredit ? result.itemIssueVendorCredit.accountName : '',
                id: result.itemIssueVendorCredit ? result.itemIssueVendorCredit.id : '',
                item: result.itemIssueVendorCredit ? result.itemIssueVendorCredit : ''
            };

            this.chartOfOtherAccountObj = {
                accountCode: result.itemIssueOther ? result.itemIssueOther.accountCode : '',
                accountName: result.itemIssueOther ? result.itemIssueOther.accountName : '',
                id: result.itemIssueOther ? result.itemIssueOther.id : '',
                item: result.itemIssueOther ? result.itemIssueOther : ''
            };
            this.chartOfTransitAccountObj = {
                accountCode: result.transitAccount ? result.transitAccount.accountCode : '',
                accountName: result.transitAccount ? result.transitAccount.accountName : '',
                id: result.transitAccount ? result.transitAccount.id : '',
                item: result.transitAccount ? result.transitAccount : ''
            };

            this.chartOfBillAccountObj = {
                accountCode: result.billPaymentAccount ? result.billPaymentAccount.accountCode : '',
                accountName: result.billPaymentAccount ? result.billPaymentAccount.accountName : '',
                id: result.billPaymentAccount ? result.billPaymentAccount.id : '',
                item: result.billPaymentAccount ? result.billPaymentAccount : ''
            };

            this.chartOfSaleAllowanceAccountObj = {
                accountCode: result.saleAllowanceAccount ? result.saleAllowanceAccount.accountCode : '',
                accountName: result.saleAllowanceAccount ? result.saleAllowanceAccount.accountName : '',
                id: result.saleAllowanceAccount ? result.saleAllowanceAccount.id : '',
                item: result.saleAllowanceAccount ? result.saleAllowanceAccount : ''
            };

            this.chartOfBankTransferAccountObj = {
                accountCode: result.bankTransferAccount ? result.bankTransferAccount.accountCode : '',
                accountName: result.bankTransferAccount ? result.bankTransferAccount.accountName : '',
                id: result.bankTransferAccount ? result.bankTransferAccount.id : '',
                item: result.bankTransferAccount ? result.bankTransferAccount : ''
            };


            this.chartOfRoundDigitAccountObj = {
                accountCode: result.roundDigitAccount ? result.roundDigitAccount.accountCode : '',
                accountName: result.roundDigitAccount ? result.roundDigitAccount.accountName : '',
                id: result.roundDigitAccount ? result.roundDigitAccount.id : '',
                item: result.roundDigitAccount ? result.roundDigitAccount : ''
            };


            this.chartOfVendorAccountObj = {
                accountCode: result.vendorAccount ? result.vendorAccount.accountCode : '',
                accountName: result.vendorAccount ? result.vendorAccount.accountName : '',
                id: result.vendorAccount ? result.vendorAccount.id : '',
                item: result.vendorAccount ? result.vendorAccount : ''
            };

            this.chartOfExchangeLossAndGainObj = {
                accountCode: result.exchangeLossAndGain ? result.exchangeLossAndGain.accountCode : '',
                accountName: result.exchangeLossAndGain ? result.exchangeLossAndGain.accountName : '',
                id: result.exchangeLossAndGain ? result.exchangeLossAndGain.id : '',
                item: result.exchangeLossAndGain ? result.exchangeLossAndGain : ''
            };

            this.chartOfCustomerAccountObj = {
                accountCode: result.customerAccount ? result.customerAccount.accountCode : '',
                accountName: result.customerAccount ? result.customerAccount.accountName : '',
                id: result.customerAccount ? result.customerAccount.id : '',
                item: result.customerAccount ? result.customerAccount : ''
            };

            this.chartOfPhysicalCountIssueAccountObj = {
                accountCode: result.itemIssuePhysicalCount ? result.itemIssuePhysicalCount.accountCode : '',
                accountName: result.itemIssuePhysicalCount ? result.itemIssuePhysicalCount.accountName : '',
                id: result.itemIssuePhysicalCount ? result.itemIssuePhysicalCount.id : '',
                item: result.itemIssuePhysicalCount ? result.itemIssuePhysicalCount : ''
            };

            this.chartOfPhysicalCountReceiptAccountObj = {
                accountCode: result.itemRecieptPhysicalCount ? result.itemRecieptPhysicalCount.accountCode : '',
                accountName: result.itemRecieptPhysicalCount ? result.itemRecieptPhysicalCount.accountName : '',
                id: result.itemRecieptPhysicalCount ? result.itemRecieptPhysicalCount.id : '',
                item: result.itemRecieptPhysicalCount ? result.itemRecieptPhysicalCount : ''
            };

            this.chartOfRawProductionAccountObj = {
                accountCode: result.rawProductionAccount ? result.rawProductionAccount.accountCode : '',
                accountName: result.rawProductionAccount ? result.rawProductionAccount.accountName : '',
                id: result.rawProductionAccount ? result.rawProductionAccount.id : '',
                item: result.rawProductionAccount ? result.rawProductionAccount : ''
            };

            this.chartOfFinishProductionAccountObj = {
                accountCode: result.finishProductionAccount ? result.finishProductionAccount.accountCode : '',
                accountName: result.finishProductionAccount ? result.finishProductionAccount.accountName : '',
                id: result.finishProductionAccount ? result.finishProductionAccount.id : '',
                item: result.finishProductionAccount ? result.finishProductionAccount : ''
            };

            this.chartOfInventoryAccountObj = {
                accountCode: result.inventoryAccount ? result.inventoryAccount.accountCode : '',
                accountName: result.inventoryAccount ? result.inventoryAccount.accountName : '',
                id: result.inventoryAccount ? result.inventoryAccount.id : '',
                item: result.inventoryAccount ? result.inventoryAccount : ''
            };
            this.chartOfCOGSAccountObj = {
                accountCode: result.cogsAccount ? result.cogsAccount.accountCode : '',
                accountName: result.cogsAccount ? result.cogsAccount.accountName : '',
                id: result.cogsAccount ? result.cogsAccount.id : '',
                item: result.cogsAccount ? result.cogsAccount : ''
            };
            this.chartOfRevenueAccountObj = {
                accountCode: result.revenueAccount ? result.revenueAccount.accountCode : '',
                accountName: result.revenueAccount ? result.revenueAccount.accountName : '',
                id: result.revenueAccount ? result.revenueAccount.id : '',
                item: result.revenueAccount ? result.revenueAccount : ''
            };
            this.chartOfExpenseAccountObj = {
                accountCode: result.expenseAccount ? result.expenseAccount.accountCode : '',
                accountName: result.expenseAccount ? result.expenseAccount.accountName : '',
                id: result.expenseAccount ? result.expenseAccount.id : '',
                item: result.expenseAccount ? result.expenseAccount : ''
            };
        });
        
      
           
            
        this.format = new GetFormatListInput();
        // get date format service
        this._formatService.findDate(this.format).subscribe(result => {
            this.dateFormatList = result.items;
        });
        // get Number format Service
        this._formatService.findNumber(this.format).subscribe(result => {
            this.numberFormatList = result.items;
        });
      
    }

    loadImage(imageId: string) {
        let image = document.getElementById('editLogo') as HTMLImageElement;
        if (!image) return;

        if (imageId) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);
            });
        }
        else {
            image.src = this.blankItemImageUrl;
        }
    }

    fileChange(image: HTMLImageElement, event: Event) {
        let file = event.currentTarget as HTMLInputElement;
        if (file && file.files.length) {
            image.src = window.URL.createObjectURL(file.files[0]);
            this.upload(file.files[0], 3, (result) => {
                this.modelEdit.logoId = result.galleryId;
                this.notify.success(this.l("UploadSuccess"));
            })
        }
    }

    defaultAccount() {
        setTimeout(() => {
            this.chartOfTransitAccount.addAccount(this.chartOfTransitAccountObj);
            this.chartOfItemIssueTransferAccount.addAccount(this.chartOfItemIssueTransferAccountObj);
            this.chartOfItemReceiptTransferAccount.addAccount(this.chartOfItemReceiptTransferAccountObj);
            this.chartOfCustomerCreditSaleReturn.addAccount(this.chartOfCustomerCreditSaleReturnObj);
            this.chartOfAdjustmentAccount.addAccount(this.chartOfAdjustmentAccountObj);
            this.chartOfAdjustmentReceiptAccount.addAccount(this.chartOfAdjustmentReceiptAccountObj);
            this.chartOfVendorCreditPurchaseReturn.addAccount(this.chartOfVendorCreditPurchaseReturnObj);
            this.chartOfOtherAccount.addAccount(this.chartOfOtherAccountObj);
            this.chartOfBillAccount.addAccount(this.chartOfBillAccountObj);
            this.chartOfSaleAllowanceAccount.addAccount(this.chartOfSaleAllowanceAccountObj);
            this.chartOfBankTransferAccount.addAccount(this.chartOfBankTransferAccountObj);
            this.chartOfRoundDigitAccount.addAccount(this.chartOfRoundDigitAccountObj);
            this.chartOfVendorAccount.addAccount(this.chartOfVendorAccountObj);
            this.chartOfExchangeLossAndGain.addAccount(this.chartOfExchangeLossAndGainObj);
            this.chartOfCustomerAccount.addAccount(this.chartOfCustomerAccountObj);
            this.chartOfAccountPhysicalCountItemIssue.addAccount(this.chartOfPhysicalCountIssueAccountObj);
            this.chartOfAccountPhysicalCountItemReceipt.addAccount(this.chartOfPhysicalCountReceiptAccountObj);
            this.chartOfRawProductionAccount.addAccount(this.chartOfRawProductionAccountObj);
            this.chartOfFinishProductionAccount.addAccount(this.chartOfFinishProductionAccountObj);
            this.chartOfOtherReceiptAccount.addAccount(this.chartOfOtherReceiptAccountObj);

            this.chartOfInventoryAccount.addAccount(this.chartOfInventoryAccountObj);
            this.chartOfCOGSAccount.addAccount(this.chartOfCOGSAccountObj);
            this.chartOfRevenueAccount.addAccount(this.chartOfRevenueAccountObj);
            this.chartOfExpenseAccount.addAccount(this.chartOfExpenseAccountObj);
        }, 100);
        
    }

    getTransitAccountId(id) {
        this.model.transitAccountId = id;
    }

    getBillPaymentAccountId(id) {
        this.model.billPaymentAccountId = id;
    }

    getSaleAllowanceAccountId(id) {
        this.model.saleAllowanceAccountId = id;
    }

    getBankTransferAccountId(id) {
        this.model.bankTransferAccountId = id;
    }

    getRoundDigitAccountId(id) {
        this.model.roundDigitAccountId = id;
    }

    getVendorAccountId(id) {
        this.model.vendorAccountId = id;
    }
    getCustomerAccountId(id) {
        this.model.customerAccountId = id;
    }

    getExchangeLossAndGainId(id){
        this.model.exchangeLossAndGainId = id;
    }

    getPhysicalCountReceiptAccountId(id) {
        this.model.itemRecieptPhysicalCountId = id
    }

    getPhysicalCountIssueAccountId(id) {
        this.model.itemIssuePhysicalCountId = id
    }

    getCustomerCreditSaleReturnId(id) {
        this.model.itemRecieptCustomerCreditId = id;
    }
    getItemIssueTransferAccountId(id) {
        this.model.itemIssueTransferId = id;
    }
    getAdjustmentAccountId(id) {
        this.model.itemIssueAdjustmentId = id;
    }

    getOtherAccountId(id) {
        this.model.itemIssueOtherId = id;
    }


    getInventoryAccountId(id) {
        this.model.inventoryAccountId = id;
    }

    getCOGSAccountId(id) {
        this.model.cogsAccountId = id;
    }

    getRevenueAccountId(id) {
        this.model.revenueAccountId = id;
    }

    getExpenseAccountId(id) {
        this.model.expenseAccountId = id;
    }

    getRawProductionAccountId(params) {
        if (!params.item) return;
        this.model.rawProductionAccountId = params.item.id;
        //update finish 
        this.model.finishProductionAccountId = params.item.id;
        this.chartOfFinishProductionAccountObj = {
            accountCode: params.item.accountCode,
            accountName: params.item.accountName,
            id: params.item.id,
            item: params.item
        };
        this.chartOfFinishProductionAccount.addAccount(this.chartOfFinishProductionAccountObj);
    }

    getFinishProductionAccountId(params) {
        if (!params.item) return;
        this.model.finishProductionAccountId = params.item.id;
        //update raw
        this.model.rawProductionAccountId = params.item.id;
        this.chartOfRawProductionAccountObj = {
            accountCode: params.item.accountCode,
            accountName: params.item.accountName,
            id: params.item.id,
            item: params.item
        };
        this.chartOfRawProductionAccount.addAccount(this.chartOfRawProductionAccountObj);
    }

    getVendorCreditPurchaseReturnId(id) {

        this.model.itemIssueVendorCreditId = id

    }
    getItemReceiptTransferAccountId(id) {
        this.model.itemRecieptTransferId = id;

    }
    getAdjustmentReceiptAccountId(id) {
        this.model.itemRecieptAdjustmentId = id;
    }

    getOtherReceiptAccountId(id) {
        this.model.itemRecieptOtherId = id;
    }

    public selectedRoundChange(number) {
        this.model.accountCycle.roundingDigit = number;
    }

    public selectedRoundChangeUnitCost(number) {
        this.model.accountCycle.roundingDigitUnitCost = number;
    }

    public save(form, bool) {
        this.saving = true;
        //this.modelEdit.logoId = this.imageId;
        this.modelEdit.accountCycle.startDate = moment(this.toUTCDate(this.periodStartDate));
        //this.modelEdit.accountCycle.endDate = moment(this.toUTCDate(this.periodEndDate));
        //this.modelEdit.currentPeriod = moment(this.toUTCDate(this.periodStartDate));
        this.modelEdit.accountCycleId = this.model.accountCycleId;
        this.modelEdit.businessId = this.model.businessId;
        this.modelEdit.companyAddress = this.model.companyAddress;
        this.modelEdit.id = this.appSession.tenantId;
        this.modelEdit.currencyId = Number(this.currencyId);
        this.modelEdit.posCurrencyId = Number(this.posCurrencyId);
        this.modelEdit.email = this.model.email;
        this.modelEdit.formatDateId = this.model.formatDateId;
        this.modelEdit.formatNumberId = this.model.formatNumberId;
        this.modelEdit.legalAddress = this.model.sameAsCompanyAddress ? this.model.companyAddress : this.model.legalAddress;
        this.modelEdit.legalName = this.model.legalName;
        this.modelEdit.name = this.model.name;
        this.modelEdit.phoneNumber = this.model.phoneNumber;
        this.modelEdit.saleAllowanceAccountId = this.model.saleAllowanceAccountId;
        this.modelEdit.sameAsCompanyAddress = this.model.sameAsCompanyAddress;
        this.modelEdit.website = this.model.website;
        this.modelEdit.billPaymentAccountId = this.model.billPaymentAccountId;
        this.modelEdit.transitAccountId = this.model.transitAccountId;
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.taxId = Number(this.taxId) == 0 ? null: Number(this.taxId);
        this.modelEdit.propertyId = this.model.propertyId;
        this.modelEdit.exchangeLossAndGainId = this.model.exchangeLossAndGainId;
        this.modelEdit.itemRecieptPhysicalCountId = this.model.itemRecieptPhysicalCountId;
        this.modelEdit.itemRecieptAdjustmentId = this.model.itemRecieptAdjustmentId;
        this.modelEdit.itemRecieptOtherId = this.model.itemRecieptOtherId;
        this.modelEdit.itemRecieptTransferId = this.model.itemRecieptTransferId;
        this.modelEdit.itemIssueVendorCreditId = this.model.itemIssueVendorCreditId;
        this.modelEdit.itemRecieptCustomerCreditId = this.model.itemRecieptCustomerCreditId;
        this.modelEdit.itemIssueOtherId = this.model.itemIssueOtherId;
        this.modelEdit.itemIssueTransferId = this.model.itemIssueTransferId;
        this.modelEdit.itemIssueAdjustmentId = this.model.itemIssueAdjustmentId;
        this.modelEdit.itemIssuePhysicalCountId = this.model.itemIssuePhysicalCountId;
        this.modelEdit.bankTransferAccountId = this.model.bankTransferAccountId;
        this.modelEdit.roundingDigit = this.model.accountCycle.roundingDigit;
        this.modelEdit.roundingDigitUnitCost = this.model.accountCycle.roundingDigitUnitCost;
        this.modelEdit.rawProductionAccountId = this.model.rawProductionAccountId;
        this.modelEdit.finishProductionAccountId = this.model.finishProductionAccountId;
        this.modelEdit.roundDigitAccountId = this.model.roundDigitAccountId;
        this.modelEdit.vendorAccountId = this.model.vendorAccountId;
        this.modelEdit.customerAccountId = this.model.customerAccountId;
        this.modelEdit.splitCashCreditPayment = this.model.splitCashCreditPayment;
        this.modelEdit.useDefaultAccount = this.model.useDefaultAccount;

        this.modelEdit.inventoryAccountId = this.model.inventoryAccountId;
        this.modelEdit.cogsAccountId = this.model.cogsAccountId;
        this.modelEdit.revenueAccountId = this.model.revenueAccountId;
        this.modelEdit.expenseAccountId = this.model.expenseAccountId;
        this.modelEdit.validateProductionNetWeight = this.model.validateProductionNetWeight;
        this.modelEdit.prifix = this.model.prifix;
        this.modelEdit.autoItemCode = this.model.autoItemCode;
        this.modelEdit.itemCode = this.model.itemCode;
        this.modelEdit.items = [];
        this.modelEdit.isAutoSequence = this.model.isAutoSequence;
        this.modelEdit.useBatchNo = this.model.useBatchNo;
        this.modelEdit.productionSummaryQty = this.model.productionSummaryQty;
        this.modelEdit.productionSummaryNetWeight = this.model.productionSummaryNetWeight;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.model.autoSequenceItems.map(x => {
            x.items.map(s => {
                let result = GetLsitAutoSequenceDetailOutput.fromJS({
                    id: s.id,
                    documentType: s.documentType,
                    documentTypeName: s.documentTypeName,
                    defaultPrefix: s.defaultPrefix,
                    symbolFormat: s.symbolFormat,
                    numberFormat: s.numberFormat,
                    customFormat: s.customFormat,
                    yearFormat: s.yearFormat,
                    keyName: s.keyName,
                    lastAutoSequeneNumber: s.lastAutoSequeneNumber,
                    requireReference: s.requireReference
                });
                this.modelEdit.items.push(result);
            });
        });

        this.modelEdit.isMultiCurrency = this.model.isMultiCurrency;
        if (this.modelEdit.isMultiCurrency == false) {
            this.itemList = [];
        }
        this.modelEdit.multiCurrencies = this.itemList.map(x => {
            let obj = MultiCurrencyOutput.fromJS({               
                id: x.id,
                currencyId: x.currencyId,
            });
            return obj;
        });

        // update company profile
        this._companyService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe(res => {
                
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
                window.location.reload();
            }
        );
    }


    close(form: NgForm) {
        this.reset(form);
        this.backToPrevious();
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.isValidPhoneNumber = true;
        if (this.model.phoneNumber != "" && this.model.phoneNumber != null) {
            this.isValidPhoneNumber = this.phoneNumberError;
        } 
        if (form.valid && this.isValidPhoneNumber && this.currencyId && this.locationId && this.classId) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
    }


    // Start Functionality for check phone number is valid
    hasError($event) {
        this.phoneNumberError = $event;
    }

    getNumber($event) {
        this.model.phoneNumber = $event;
    }

    onCountryChange($event) {
        //console.log($event);
    }

    //Multicurrency
    selectedCurrency(params) {
        //this.currencyObj = params;
        this.currencyObj = params.obj instanceof Object ? params.obj : null;
    }

    addCurrency() {
        this.currencyObj.name;
        this.currencyObj.code;
        if (this.currencyObj && !this.currencyObj.code) return;
        let checkExisting = this.checkIfExist(this.itemList, "code", this.currencyObj.code);
        if (checkExisting.bool == true) return;
        let obj = MultiCurrencyOutput.fromJS({
            id: null,
            name: this.currencyObj.name,
            code: this.currencyObj.code,
            symbol: this.currencyObj.symbol,
            currencyId: this.currencyObj.id

        });
        this.itemList.push(obj);
    }

    deleteAllItem() {
        this.itemList = [];
    }

    deleteItem(index: number) {
        this.itemList.splice(index, 1);
    }




    /**
     * Start Functionality for upload application logo
     * */
  //  initUploaders(): void {
        // this.logoUploader = this.createUploader(
        //     '/TenantCustomization/UploadLogo',
        //     result => {
        //         this.appSession.tenant.logoFileType = result.fileType;
        //         this.appSession.tenant.logoId = result.id;
        //     }
        // );
    //}

    // createUploader(url: string, success?: (result: any) => void): FileUploader {
    //     const uploader = new FileUploader({ url: AppConsts.remoteServiceBaseUrl + url });

    //     uploader.onAfterAddingFile = (file) => {
    //         file.withCredentials = false;
    //     };

    //     uploader.onSuccessItem = (item, response, status) => {
    //         const ajaxResponse = <IAjaxResponse>JSON.parse(response);
    //         if (ajaxResponse.success) {
    //             this.notify.info(this.l('SavedSuccessfully'));
    //             if (success) {
    //                 success(ajaxResponse.result);
    //             }
    //         } else {
    //             this.message.error(ajaxResponse.error.message);
    //         }
    //     };

    //     const uploaderOptions: FileUploaderOptions = {};
    //     uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
    //     uploaderOptions.removeAfterUpload = true;
    //     uploader.setOptions(uploaderOptions);
    //     return uploader;
    // }

    // uploadLogo(): void {
    //     this.logoUploader.uploadAll();
    // }

       
  
    // clearLogo(): void {
    //     this._tenantSettingsService.clearLogo().subscribe(() => {
    //         this.appSession.tenant.logoFileType = null;
    //         this.appSession.tenant.logoId = null;
    //         this.notify.info(this.l('ClearedSuccessfully'));
    //     });
    // }

    autoSequenceChange(event: boolean) {
        this.model.autoSequenceItems.forEach(s => {
            s.items.map(i => {
                i.customFormat = this.model.isAutoSequence;
            });
        });
    }

    isAutoSequenceEnable(): boolean {
        
        this.model.autoSequenceItems.forEach(s => {
            s.items.forEach(i => {
                if (i.lastAutoSequeneNumber != undefined) {
                    return false;                    
                }
            });
        });

        return true;
    }

    editAutoSequence(param : any){
        let modalRef = this.modalService.show(
            EditLastNumberComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',               
                initialState: {
                   param : param
                },
                ignoreBackdropClick: true,
            }
        );     
    }

    getLastTransactionNo(param :any){
        this.loading = true;
        this._companyService.getLastNo(param.documentType,param.defaultPrefix,param.yearFormat,param.symbolFormat)
        .pipe(finalize(() => this.loading = false))
        .subscribe((result) => {
            param.lastAutoSequeneNumber = result;
        });
    }

    clearDefaultValue() {
        this.message.confirm(
            this.l('ClearDefaultValueWarningMessage'), isConfirmed => {
                if (isConfirmed) {
                    this.loading = true;
                    this._companyService.reSetDefaultValue()
                        .pipe(finalize(() => this.loading = false))
                        .subscribe((result) => {
                            window.location.reload();
                        });
                }              
            }
        );        
    }

}
