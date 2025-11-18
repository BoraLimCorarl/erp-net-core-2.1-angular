import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    CustomerCreditServiceProxy, CAddress as Address, CustomerCreditDetailOutput,
    ChartAccountDetailOutput, CustomerCreditDetailInput, UpdateCustomerCreditInput, UpdateCustomerCreditInputStatus, MultiCurrencyDetailOutput, ItemIdsListInput, ItemServiceProxy, CustomerSummaryDetailOutput, ItemIssueSummaryOutput, ItemReceiptCusotmerCreditSummaryOutput, ItemReceiptCustomerCreditServiceProxy, ItemIssueServiceProxy, GetListItemIssueInput, ChartAccountSummaryOutput, UpdateCustomerCreditInputReceiveFrom, GetListFindLockInput, GetListLockOutput, LockServiceProxy, ExChangeServiceProxy, CreateOrUpdateExchangeInput, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';

import {
    ChartAccountCombo, ChartAccountComboComponent
} from './../../shared/chart-account-combo.component';
import { TabsetComponent, BsModalService } from 'ngx-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { CustomerCreditEditPopupComponent } from '@app/main/customer-credits/edit-popup/customer-credit-edit-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { LazyLoadEvent } from 'primeng/api';
import { ViewItemIssueSaleComponent } from '@app/main/customer-credits/view-item-issue-sale/view-item-issue-sale.component';
import { Paginator } from 'primeng/primeng';
import { ViewItemReceiptCustomerCreditComponent } from '@app/main/customer-credits/view-item-receipt-customer-credit-popup/view-item-receipt-customer-credit-popup.component';
import { SwitchViewReceiptComponent } from '@app/main/customer-credits/switch-view -receipt-customer-credit/switch-view-receipt.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditItemBatchNoComponent } from '../../item-issues/edit-item-batch-no/edit-item-batch-no.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';

@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./../customer-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class CustomerCreditEditComponent extends AppComponentBase implements OnInit {
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;

    canItemIssueSale: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.getItemIssueSale);
    canItemReceiptCustomerCredit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.getItemReceiptCustomerCredit);

    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEditAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.customerCreditChooseAccounts);
    canEditQty: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canEditQty);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.editExchangeRate);
    @ViewChild('location') locationCombo: LocationComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('chartOfAccountInfo') chartOfAccountInfo: ChartAccountComboComponent;
    @ViewChild('chartOfAccount') chartOfAccount: ChartAccountComboComponent;
    @ViewChild('staticTabs') staticTabs: TabsetComponent;
    @ViewChild('customerCreditEditItem') editModal: CustomerCreditEditPopupComponent;

    @ViewChild('viewItemIssueSaleModal') viewItemIssueSaleModal: ViewItemIssueSaleComponent;
    @ViewChild('viewItemItemReceiptCustomerCreditModal') viewItemItemReceiptCustomerCreditModal: ViewItemReceiptCustomerCreditComponent;
    @ViewChild('paginatorReceipt') paginatorReceipt: Paginator;
    @ViewChild('switchViewReceiptComponent') switchViewReceiptComponent: SwitchViewReceiptComponent;
    itemIssueListItem: ItemIssueSummaryOutput[];
    itemIssueVendorCreditListItem: ItemReceiptCusotmerCreditSummaryOutput[];
    hideMultiCurrency: boolean;
    customers: Array<string>;
    disableDisplayCombo: boolean;
    status: string = this.l("Draft");
    chartOfAccountObj: ChartAccountCombo;
    isSubmitted: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    errorList = [];
    date: Date = new Date();
    dueDate: Date = new Date();
    activeTap: number;
    locationId: number;
    locationIds: any;
    disabledItem: boolean = false;
    disabledCustomer: boolean = false;
    classId: string = "";
    itemObj: any;
    itemId: string;
    isDisabled: boolean = false;
    index: number;
    qty: number = 1;
    receiveFrom: string;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    Iscurrency: boolean = false;
    totalItemReceipt: number = 0;
    loading: boolean;   
    itemList: CustomerCreditDetailInput[];
    itemListOriginalList: CustomerCreditDetailInput[];
    model: CustomerCreditDetailOutput;
    modelEdit: UpdateCustomerCreditInput;
    loadingOrder: boolean = false;
    chartOfAccountId: string;
    accountId: string;
    accountObj: ChartAccountDetailOutput;
    receiveDate: Date;
    lockDate : Date;
    isAutoSequence: boolean = false;
    disableAutoConvert: boolean;
    requireReference: boolean;
    itemReceiptInput: GetListItemIssueInput;
    
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;

    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");

    constructor(
        injector: Injector,
        private _customerCreditService: CustomerCreditServiceProxy,
        private _itemService: ItemServiceProxy,
        private _itemReceiptCusotmerSevice: ItemReceiptCustomerCreditServiceProxy,
        private _itemIssueService: ItemIssueServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditCustomerCredit") + this.corarlApp);
    }


    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchange() {
        this.loading = true;
        this._exchangeService.getExchangeRate(moment(this.date), +this.multiCurrencyId, this.model.currencyId)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model.exchangeRate = result;

                this.calculateExchange();
            });
    }


    private calculateExchange() {

        if (!this.showExchangeRate) return;

        let rate = 1;
        if (this.model.exchangeRate) rate = this.model.exchangeRate.isInves ? 1 / this.model.exchangeRate.bid : this.model.exchangeRate.ask;

        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {

            let unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * rate);
            i.unitCost = unitCost;

            let subTotal = this.trimRoundValue(i.qty * i.unitCost);
            let totaldiscount = this.trimRoundValue((subTotal * i.discountRate) / 100);

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = this.trimRoundValue(i.total * taxRate);//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    validateExchangeRate(): boolean {
        if (this.showExchangeRate && (!this.model.exchangeRate || !this.model.exchangeRate.id)) {
            this.message.error(this.l("IsRequired", this.l("ExchangeRate")));

            return true;
        }

        return false;
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    ngOnInit() {
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.initVariable();
        this.getDetail();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();  
    }

    get showBatchNo(): boolean {
        return this.itemList && this.itemList.find(s => s.useBatchNo == true) != undefined;
    }

    referenceSameAsGoodsMovement(): boolean {
        return this.model.receiveFrom != 10 ||
            this.appSession.tenant.invoiceSetting == undefined ||
            this.appSession.tenant.invoiceSetting.referenceSameAsGoodsMovement;
    }

    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.customerId &&
            this.itemList.length > 0 && requireReference
        ) {
            this.save(form, bool);
        } else {
            this.scrollTop();
        }
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.creditDate);
                let olddays = oldDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.creditNo
                    );

                if ((days <= 0 || olddays <= 0) && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                
                    this.isValidate = true;
                    return;
                }else{this.isValidate = false;}
            }
        }            
    }
   
    getLockTransaction (){
        this.primengTableHelper.showLoadingIndicator();   
        this._lockService.find(       
            this.lockInput
        ).subscribe(result => {                         
             result.items.map(x => {
                let obj = GetListLockOutput.fromJS({
                    id : x.id,
                    lockDate : this.toLocalDate(x.lockDate) ,
                    isLock : x.isLock,
                    transactionLockTypeName: x.transactionLockTypeName,
                    transactionLockType: x.transactionLockType,
                    expiredTime : x.expiredTime,                    
                    permissionLocks: x.permissionLocks.map(s => {
                        s.permissionCodeGenerateDate = moment(this.toLocalDate(s.permissionCodeGenerateDate));
                        return s;
                    }),
                    generateDate: this.toLocalDate(x.generateDate),                   
                    password   : x.password,                    
                });
                this.itemListsLock.push(obj);
            });       
        });
       

    }

    locationChange(id) {
      
        this.model.customerId = undefined;
        this.locationIds = [id];
           
        const self = this;

        setTimeout(() => {
            //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
            self.customerCombo.filterCustomer("");
        }, 10);

        if (this.activeTap == 0) {
            let itemInput = new ItemIdsListInput();
            itemInput.date = moment(this.date);
            itemInput.locations = this.locationIds;
            itemInput.itemIds = [];
            this.itemList.map(x => {
                x.lotId = null;
                itemInput.itemIds.push(x.itemId);
            });


            this._itemService.checkItemExist(itemInput)
                .subscribe(x => {
                    let existItem = [];
                    x.forEach(x => {
                        var index = this.itemList.findIndex(t => t.itemId === x.id);
                        if (index >= 0) {
                            existItem.push(this.itemList[index]);
                        }
                    });
                    this.itemList = existItem;
                });
        }
      
    }
    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
        this._customerCreditService.getDetail(this.modelEdit.id)           
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.disableDisplayCombo = true;
                this.model = x;
                this.locationIds = [x.locationId];
                if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                    this.multiCurrencyId = String(x.multiCurrency.id);
                    this.symbolMultiCurrrency = x.multiCurrency.code;
                }
                this.classId = x.classId.toString();
                this.locationId = x.locationId;
                this.locationData = [
                    new LocationCustomDto({
                        value: x.locationId,
                        label: x.location.locationName
                    })
                ];
                this.locationCombo.addLocation(this.locationData);
                if (x.multiCurrency.code == this.currency) {
                    this.hideMultiCurrency = true;
                    this.Iscurrency = false;
                } else {
                    this.Iscurrency = true;
                }
                this.date = this.toLocalDate(x.creditDate);
                this.receiveDate = this.toLocalDate(x.receiveDate);
                this.lockDate = this.toLocalDate(x.creditDate);
                this.dueDate = this.toLocalDate(x.dueDate);
                this.itemList = x.itemDetail;

                this.itemList = x.itemDetail.map(x => {
                    let obj = CustomerCreditDetailInput.fromJS({
                        id: x.id,
                        itemId: x.itemId,
                        item: x.item,
                        description: x.description,
                        taxId: x.taxId,
                        tax: x.tax,
                        qty: x.qty,
                        unitCost: x.unitCost,
                        discountRate: x.discountRate * 100,
                        total: x.total,
                        accountId: x.accountId,
                        account: x.account,
                        lotId: x.lotId,
                        lotDetail: x.lotDetail,
                        multiCurrencyTotal: x.multiCurrencyTotal,
                        multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                        salePrice: x.salePrice,
                        itemIssueSaleItemId: x.itemIssueSaleItemId,
                        itemReceiptCustomerCreditItemId: x.itemReceiptCustomerCreditItemId,
                        orderId: x.orderId,
                        orderNo: x.orderNo,
                        orderRef: x.orderRef,
                        deliveryId: x.deliveryId,
                        deliveryNo: x.deliveryNo,
                        deliveryRef: x.deliveryRef,
                        useBatchNo: x.useBatchNo,
                        itemBatchNos: x.itemBatchNos,
                        trackSerial: x.trackSerial,
                        trackExpiration: x.trackExpiration
                    });
                    return obj;
                });
                this.itemListOriginalList = Object.assign([], this.itemList);
                if (x.receiveFrom == 10) {
                    this.disabledCustomer = true;
                    this.model.receiveFrom = 10;
                    this.receiveFrom = this.l("ItemReceiptCustomerCredits");
                    this.hide = true;
                    this.disabledItem = false;
                    this.isDisabled = true;
                    this.receiveDate = this.toLocalDate(x.receiveDate);
                   // this.getItemIssueVendorCreditListItem();
                }
                else if (x.receiveFrom == 11) {
                    this.model.receiveFrom = 11;
                    this.receiveFrom = this.l("ItemIssue_SaleOrder");
                    this.disabledItem = true;
                    this.disabledCustomer = true;
                    this.hide = true;
                    //this.getItemReceiptList();

                } else {
                    this.model.receiveFrom = 1;
                    this.receiveFrom = this.l("None");
                }

                this.modelEdit.status = x.status == 1 ? UpdateCustomerCreditInputStatus._1 : x.status == 2 ? UpdateCustomerCreditInputStatus._2 : UpdateCustomerCreditInputStatus._3;
                let check = this.checkIfExist(x.itemDetail, "itemId", null);
                if (check.bool) {
                    //this.staticTabs.tabs[1].active = true;
                    this.activeTap = 1;
                } else {
                    //this.staticTabs.tabs[0].active = true;
                    this.activeTap = 0;
                }
                this.chartOfAccountObj = {
                    accountCode: x.account.accountCode,
                    accountName: x.account.accountName,
                    id: x.account.id,
                    item: x.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId,
                    account: x.account
                });

                setTimeout(() => {
                    this.customerCombo.addItem(customerObj);
                }, 10);

            });
    }

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 9;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.itemIssueVendorCreditListItem = Array<ItemReceiptCusotmerCreditSummaryOutput>();
        this.itemIssueListItem = Array<ItemIssueSummaryOutput>();
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CustomerCreditDetailOutput();
        this.modelEdit = new UpdateCustomerCreditInput();      
        this.itemReceiptInput = new GetListItemIssueInput();
        this.chartOfAccountObj = new ChartAccountCombo();
        this.accountObj = new ChartAccountDetailOutput();
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.activeTap = 0;
        
        this.model.total = 0;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.itemList = Array<CustomerCreditDetailInput>();
        //this.classId = String(this.appSession.tenant.classId);
        //this.locationId = String(this.appSession.tenant.locationId);
        this.disableAutoConvert = this.appSession.tenant.autoPostCustomerCredit;
    }

    getCustomerObjChange(params) {
        if (params) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();

            this.chartOfAccountObj = {
                accountCode: params.obj.account ? params.obj.account.accountCode : "",
                accountName: params.obj.account ? params.obj.account.accountName : "",
                id: params.obj.account ? params.obj.account.id : "",
                item: params.obj.account
            };
            this.chartOfAccount.addAccount(this.chartOfAccountObj);
            this.model.accountId = params.obj.account ? params.obj.account.id : "";
        } else {
            this.model.customerId = undefined;
        }

        //if (this.model.receiveFrom == 10) {
            
        //    this.getItemIssueVendorCreditListItem();
        //}
        //if (this.model.receiveFrom == 11) {
           
        //    this.getItemReceiptList();

        //}
    }

    getAccountId(id: string) {
        this.model.accountId = id;
    }

    selectedAccount(params) {
        this.accountObj = params instanceof Object ? params.item : null;
    }
    addAccount() {
        if (!this.accountObj || !this.accountObj.accountName) return;
        let obj = CustomerCreditDetailInput.fromJS({
            id: null,
            itemId: null,
            lotId : null,
            item: null,
            description: this.accountObj.description,
            taxId: this.accountObj.tax ? this.accountObj.tax.id : null,
            tax: this.accountObj.tax,
            qty: this.qty,
            unitCost: 1,
            multiCurrencyUnitCost: 1,  
            discountRate: 0,
            total: 1,
            accountId: this.accountObj.id,
            account: this.accountObj,
        });
        this.itemList.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        this.accountObj = new ChartAccountDetailOutput();
        this.accountId = "";
        this.chartOfAccountInfo.clearSelected();
    }
    switchAccount(number: number) {
        if (this.activeTap == number) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherTap'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        //this.staticTabs.tabs[number].active = true;
                        this.activeTap = number;
                        this.itemList = [];
                        this.receiveFrom = this.l("None");
                        this.model.subTotal = 0;
                        this.model.tax = 0;
                        this.model.total = 0;
                        this.model.convertToItemReceipt = this.activeTap == 0 && this.disableAutoConvert;
                    } else {
                        //this.staticTabs.tabs[number == 1 ? 0 : 1].active = true;
                    }
                }
            );
        } else {
            this.activeTap = number;
            this.model.convertToItemReceipt = this.activeTap == 0 && this.disableAutoConvert;
        }
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
    }
    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/


    switchViewReceipt(receiveFrom: number) {

        let selected: any[] = [];
        this.itemList.map(m => {
            if (m.itemBatchNos && m.itemBatchNos.length) {
                m.itemBatchNos.map(b => selected.push({ id: m.itemIssueSaleItemId, batchNoId: b.batchNoId }));
            }
            else {
                selected.push({ id: m.itemIssueSaleItemId, batchNoId: undefined });
            }
        });


        this.switchViewReceiptComponent.show(receiveFrom, selected, this.model.id, this.itemList.length > 0 ? this.model.issueNo : "", false, this.model.locationId, this.model.customerId);
    }

    addItem(params) {
        if (!params || params.length == 0) {
            return;
        }

        if (this.model.receiveFrom == 1) {           
            for (var i of params) {
                let obj = CustomerCreditDetailInput.fromJS({
                    id: null,
                    itemId: i.id,
                    item: i,
                    description: "",
                    taxId: i.saleTaxId,
                    tax: i.saleTax,
                    qty: this.qty,
                    unitCost: i.salePrice ? i.salePrice : 0,
                    multiCurrencyUnitCost: 0,
                    discountRate: 0,
                    total: i.salePrice,
                    accountId: i.saleAccountId,
                    account: i.saleAccount,
                    salePrice: null,
                    useBatchNo: i.useBatchNo,
                    trackSerial: i.trackSerial,
                    trackExpiration: i.trackExpiration
                });
                this.itemList.push(obj);
            }
            this.disabledItem = false;
            this.calculateTotalItem();
            this.calculateMultiCurrencyTotalItem();
            this.itemId = null;
            this.itemObj = null;
        }

        else if (this.model.receiveFrom == 10) {
            var id = params[0].id;
            this.isDisabled = true;
            this.addItemFromItemIssueVendorCredit(id);
        }
        else if (this.model.receiveFrom == 11) {
            var id = params[0].itemIssueSaleId;
            this.addItemFromIssue(id, params);
        }

    }

    //addItem(params) {
    //    if (!params) return;
    //    let accId, acc;
    //    if (params.itemType.name == "Service") {
    //        accId = params.saleAccountId;
    //        acc = params.saleAccount;
    //    } else {
    //        accId = params.saleAccountId;
    //        acc = params.saleAccount;
    //    }
    //    let obj = CustomerCreditDetailInput.fromJS({
    //        id: null,
    //        itemId: params.id,
    //        item: params,
    //        description: "",
    //        taxId: params.saleTaxId,
    //        tax: params.saleTax,
    //        qty: this.qty,
    //        unitCost: params.salePrice ? params.salePrice : 0,
    //        multiCurrencyUnitCost: 0,  
    //        discountRate: 0,
    //        total: params.salePrice,
    //        salePrice: null,
    //        accountId: accId,//params.inventoryAccountId ? params.inventoryAccountId : params.purchaseAccountId,
    //        account: acc//params.inventoryAccount ? params.inventoryAccount : params.purchaseAccount
    //    });
    //    this.disabledItem = false;
    //    this.itemList.push(obj);
    //    this.calculateTotalItem();
    //    this.calculateMultiCurrencyTotalItem();
    //    this.itemId = null;
    //    this.itemObj = null;
    //}
    

    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        let isCustomerCredit = this.model.receiveFrom == 10;
       
        this.editModal.show(obj, params.itemIssueSaleId, params.orderNumber ? true : false, this.symbolMultiCurrrency, this.IsMultiCurrency, Number(this.locationId), isCustomerCredit,  this.model.useExchangeRate);
        this.index = index;
    }
    updateItem(params: CustomerCreditDetailInput, index) {
        let obj = CustomerCreditDetailInput.fromJS({
            id: params.id,
            itemId: params.itemId,
            item: params.item,
            description: params.description,
            taxId: params.taxId,
            tax: params.tax,
            lotId: this.activeTap != 1 ? params.lotId : null,
            lotDetail: params.lotDetail,
            qty: params.qty,
            unitCost: params.unitCost,
            multiCurrencyUnitCost: params.multiCurrencyUnitCost,
            multiCurrencyTotal: params.multiCurrencyTotal,
            discountRate: params.discountRate,
            total: params.total,
            accountId: params.accountId,
            account: params.account,
            useBatchNo: params.useBatchNo,
            itemBatchNos: params.itemBatchNos,
            trackSerial: params.trackSerial,
            trackExpiration: params.trackExpiration
        });
        this.itemList[this.index] = obj;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    deleteItem(index: number) {
        this.itemList.splice(index, 1);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        if (this.itemList.length == 0) {
            this.disabledCustomer = false;
            this.hide = false;
        }
    }

    calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.itemList) {
            let subTotal = i.qty * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;

            i.total = subTotal - totaldiscount;// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.total * taxRate;//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.itemList) {
            let multisubTotal = i.qty * i.multiCurrencyUnitCost;
            let totaldiscount = (multisubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = multisubTotal - totaldiscount;// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.multiCurrencyTotal * taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.multiCurrencyTax;
    }
    /****************************
    /* End Edit table list ******
    /****************************/


    clearSelected() {
        this.disableAutoConvert = false;
        this.disabledCustomer = false; 
        this.hide = false;
        this.itemId = null;
        this.disabledItem = false;
        //this.model.customerId = null;
       // this.model.accountId = null;
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.isDisabled = false;
      
    }
    getMultiCurrencyChangeObj(params) {
        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;

        if (this.currency == params.obj.code) {
            this.hideMultiCurrency = true;
            this.Iscurrency = false;
        }
        else
        {
            this.Iscurrency = true;
        }
        if (this.showExchangeRate) this.getExchange();
    }
    private save(form, bool: boolean): void {

        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();

        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;
        this.modelEdit.receiveFrom = this.model.receiveFrom == 1 ? UpdateCustomerCreditInputReceiveFrom._1 : (this.model.receiveFrom == 10 ? UpdateCustomerCreditInputReceiveFrom._10 : UpdateCustomerCreditInputReceiveFrom._11);
        this.modelEdit.itemIssueSaleId = this.model.issueSaleId;
        this.modelEdit.itemReceiptCustomerCreditId = this.model.receiptCustomerCreditId;   
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.itemReceiptReference = this.model.itemReceiptReference;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.total = this.model.total;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.customerCreditNo = this.model.creditNo;
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.creditDate = moment(this.toUTCDate(this.date));
        this.modelEdit.dueDate = moment(this.toUTCDate(this.dueDate));
        this.modelEdit.receiveDate = moment(this.toUTCDate(this.receiveDate));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.convertToItemReceipt = this.model.convertToItemReceipt;
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;
        this.modelEdit.customerCreditDetail = this.itemList.map(x => {
            let obj = CustomerCreditDetailInput.fromJS({
                id: x.id,
                itemId: x.itemId,
                description: x.description,
                taxId: x.taxId,
                qty: x.qty,
                oginalQtyFromSale: x.oginalQtyFromSale,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                accountId: x.accountId,
                lotId: x.lotId,
                item: x.item,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
                itemIssueSaleItemId: x.itemIssueSaleItemId,
                itemReceiptCustomerCreditItemId: x.itemReceiptCustomerCreditItemId,
                salePrice: x.salePrice,
                orderId: x.orderId,
                deliveryId:x.deliveryId,
                itemBatchNos: x.itemBatchNos
            });
            return obj;
        });
        this._customerCreditService.update(this.modelEdit)            
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId &&
            this.model.accountId && this.model.customerId &&
            this.itemList.length > 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false){this.save(form, bool);}
        } else {
            this.scrollTop();
        }
    }

    deleteAllItem() {
        this.itemList = [];
        this.hide = false;
        this.disabledCustomer = false;
        this.disabledItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
        this.isDisabled = false;
    }

    private reset(form: NgForm) {
        form.reset();
        this.isSubmitted = false;
        this.initVariable();
        this.clearSelected();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    onDateChangedDueDate(date) {
        if (!date) return;
        this.dueDate = date;
        if (this.dueDate < this.date) {
            this.date = this.dueDate;
        }
    }
    onDateChangedReceivingDate(date) {
        //@todo
    }
    onDateChangedCreditDate(date) {
        if (!date) return;
        this.date = date;
        this.dueDate = this.date;
        if (this.model.convertToItemReceipt == true && this.model.receiveFrom != 10) {
            this.receiveDate = this.date;
        }

        if (this.showExchangeRate) this.getExchange();
    }
    getItemReceiptList(event?: LazyLoadEvent) {
        this.loadingOrder = true;       
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);

        this._itemIssueService.getItemIssueForCutomerCredit(
            this.customers,
            this.locationIds,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount,
            this.model.id
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }


    viewItemReceipt(id: string) {
        this.viewItemIssueSaleModal.show(id, this.model.id);
    };

    viewItemIssueVendorCredit(id: string) {

        this.viewItemItemReceiptCustomerCreditModal.show(id);
    }
    clearItem() {
        if (this.model.receiveFrom == 1) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 1;
                        this.receiveFrom = this.l("None");
                        this.itemList = [];
                        this.clearSelected();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 1;
            this.receiveFrom = this.l("None");
            this.itemList = [];
            this.clearSelected();
        }
        this.itemCombo.isFilterItemType = false;
        this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

        getItemIssueVendorCreditListItem(event?: LazyLoadEvent) {
        this.loadingOrder = true;      
        this.itemReceiptInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginatorReceipt, event);
        this.itemReceiptInput.skipCount = this.itemReceiptInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginatorReceipt, event);
        this._itemReceiptCusotmerSevice.getItemIssueForCustomerCredit(
            this.customers,
            this.locationIds,
            null,null,null,null,
            this.itemReceiptInput.filter,
            this.itemReceiptInput.sorting,
            this.itemReceiptInput.maxResultCount,
            this.itemReceiptInput.skipCount
        ).pipe(finalize(() => this.loadingOrder = false)).subscribe(x => {
            this.itemIssueVendorCreditListItem = x.items;
            this.totalItemReceipt = x.totalCount;
        });
    }

    getLisItemIssueVendorCredit() {
        if (this.model.receiveFrom == 10) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 10;
                        this.receiveFrom = this.l("ItemReceiptCustomerCredits");
                        this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];
                       // this.getItemIssueVendorCreditListItem();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 10;
            this.receiveFrom = this.l("ItemReceiptCustomerCredits");
            this.activeTap = 0;
           // this.getItemIssueVendorCreditListItem();
            this.itemIssueVendorCreditListItem = [];
            this.clearSelected();

        }
        //this.itemCombo.isFilterItemType = false;
        //this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
    }

    getListReceiptItem() {
        this.disabledItem = true;
        if (this.model.receiveFrom == 11) return;
        if (this.itemList.length > 0) {
            this.message.confirm(
                this.l('YourDataWillBeEmptyWhenSwitchToAnotherReceive'),
                (isConfirmed) => {
                    if (isConfirmed) {
                        this.model.receiveFrom = 11;
                        this.receiveFrom = this.l("ItemIssue_SaleOrder");
                        this.activeTap = 0;
                        this.clearSelected();
                        this.itemList = [];
                       // this.getItemReceiptList();
                    }
                }
            );
        } else {
            this.model.receiveFrom = 11;
            this.receiveFrom = this.l("ItemIssue_SaleOrder");
            this.activeTap = 0;
           // this.getItemReceiptList();
            this.itemIssueListItem = [];
            this.clearSelected();

        }
       // this.itemCombo.isFilterItemType = true;
       // this.itemCombo.filterItem("", this.date, [Number(this.locationId)], true);
    }
   
    addItemFromIssue(id: string, params: Array<CustomerCreditDetailInput>) {
        this.loadingOrder = true;
        this._itemIssueService.getItemIssueItemForCustomerCredit(id, this.model.id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                if (this.model.issueSaleId != x.id) {
                    this.model.reference = x.reference;
                    this.model.issueNo = x.issueNo;
                }
                this.model.issueSaleId = x.id;             
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.itemList = [];
                let values: any[] = [];
                for (var i of params) {
                    let exist = x.itemIssueItems.find(s => s.id == i.id);
                    if (exist != null) {
                        let existingOriginalItem = this.itemListOriginalList.find(s => s.itemIssueSaleItemId == i.id);  
                        let obj = CustomerCreditDetailInput.fromJS({
                            id: existingOriginalItem != null ? existingOriginalItem.id : null,
                            itemId: exist.itemId,
                            lotId: exist.toLotId,
                            description: exist.description,
                            taxId: exist.item.purchaseTaxId,
                            qty: i.qty,
                            oginalQtyFromSale: exist.qty,
                            oginalQtyFromDeliverySchedule: exist.qty,
                            unitCost: exist.unitCost,
                            discountRate: exist.discountRate / 100,
                            total: exist.total,
                            accountId: exist.item.saleAccountId,
                            item: exist.item,
                            multiCurrencyTotal: exist.total,
                            multiCurrencyUnitCost: exist.unitCost,
                            itemIssueSaleItemId: exist.id,
                            itemReceiptCustomerCreditItemId: null,
                            salePrice: exist.sellingPrice,
                            orderId: i.orderId,
                            orderNo: i.orderNo,
                            orderRef: i.orderRef,
                            deliveryId: i.deliveryId,
                            deliveryNo: i.deliveryNo,
                            deliveryRef: i.deliveryRef,
                            useBatchNo: i.useBatchNo,
                            itemBatchNos: i.itemBatchNos,
                            trackSerial: i.trackSerial,
                            trackExpiration: i.trackExpiration
                        })
                        let find = values.find(f => f.itemIssueSaleItemId == i.id);
                        if (find) {
                            find.itemBatchNos.push(i.itemBatchNos[0]);
                            find.qty += i.qty;
                        }
                        else {
                            this.itemList.push(obj);
                            values.push(obj);
                        }
                    }
                }
                this.calculateTotalItem();
                this.disabledCustomer = false;
                this.disabledItem = true;
                this.model.issueSaleId = x.id,
                this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let cObj = CustomerSummaryDetailOutput.fromJS({
                    accountId: x.customer.accountId,
                    id: x.customerId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerCode,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.customer.accountId,
                        accountCode: x.customer.account ? x.customer.account.accountCode : '',
                        accountName: x.customer.account ? x.customer.account.accountName : ''
                    })
                });
                this.customerCombo.addItem(cObj);
            }
            );
    }



    addItemFromItemIssueVendorCredit(id: string) {
        this.loadingOrder = true;
        this._itemReceiptCusotmerSevice.getItemIssueCustomerItems(id)
            .pipe(finalize(() => this.loadingOrder = false))
            .subscribe(x => {
                this.model.receiptCustomerCreditId = x.id;
                this.date = new Date(x.date.toString());
                this.dueDate = new Date(x.date.toString());
                this.receiveDate = new Date(x.date.toString());
                this.model.reference = x.reference;
                this.model.itemReceiptReference = x.reference;
                //clear variable
                this.itemObj = null;
                this.hide = true;
                this.disableAutoConvert = true;
                x.items.map(y => {
                    let obj = CustomerCreditDetailInput.fromJS({
                        id: null,
                        itemId: y.itemId,
                        lotId: y.lotId,
                        description: y.description,
                        taxId: y.item.purchaseTaxId,
                        qty: y.qty,
                        unitCost: 0,
                        discountRate: y.discountRate / 100,
                        total: 0,
                        accountId: y.item.saleAccountId,
                        item: y.item,
                        multiCurrencyTotal: 0,
                        multiCurrencyUnitCost: 0,
                        itemIssueSaleItemId: null,
                        itemReceiptCustomerCreditItemId: y.id,
                        salePrice: null,
                        orderId: y.orderId,
                        orderNo: y.orderNo,
                        orderRef: y.orderRef,
                        deliveryId: y.deliveryId,
                        deliveryNo: y.deliveryNo,
                        deliveryRef: y.deliveryRef,
                        useBatchNo: y.useBatchNo,
                        itemBatchNos: y.itemBatchNos,
                        trackSerial: y.trackSerial,
                        trackExpiration: y.trackExpiration
                    });

                    this.itemList.push(obj);
                });
                this.model.convertToItemReceipt = false;
                this.calculateTotalItem();
                this.disabledCustomer = false;
                this.disabledItem = true;
                this.model.customerId = x.customerId;
                this.model.sameAsShippingAddress = x.sameAsShippingAddress;
                this.model.billingAddress = x.billingAddress;
                this.model.shippingAddress = x.shippingAddress;
                this.classId = String(x.classId);
                this.locationId = x.locationId;
                this.locationIds = [this.locationId];
                this.model.reference = x.reference;
                this.model.itemReceiptReference = x.reference;
                this.model.accountId = x.customer.accountId;
                this.chartOfAccountObj = {
                    accountCode: x.customer.account.accountCode,
                    accountName: x.customer.account.accountName,
                    id: x.customer.account.id,
                    item: x.customer.account
                };
                this.chartOfAccount.addAccount(this.chartOfAccountObj);

                let cObj = CustomerSummaryDetailOutput.fromJS({
                    accountId: x.customer.accountId,
                    id: x.currencyId,
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    chartOfAccount: ChartAccountSummaryOutput.fromJS({
                        id: x.customer.accountId,
                        accountCode: x.customer.account ? x.customer.account.accountCode : '',
                        accountName: x.customer.account ? x.customer.account.accountName : ''
                    })
                });

                this.customerCombo.addItem(cObj);

            }
            );
    }

    editItemBatchNos(item) {
        let modalRef = this.modalService.show(
            EditItemBatchNoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: item,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: boolean) => {
            if (result) this.calculateTotalItem();
        });
    }

    qtyChange(item, event) {
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();

        if (!(item.useBatchNo || item.trackSerial || item.trackExpiration)) return;

        if (item.itemBatchNos && item.itemBatchNos.length == 1) {
            item.itemBatchNos[0].qty = item.qty;
        }
    }

    editExchangeRate() {
        let modalRef = this.modalService.show(
            EditExchangeRateDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    selectedModel: this.model.exchangeRate,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result: GetExchangeRateDto) => {
            if (result) {
                if (!this.model.exchangeRate) {
                    this.model.exchangeRate = new GetExchangeRateDto(result);
                }
                else {
                    this.model.exchangeRate.bid = result.bid;
                    this.model.exchangeRate.ask = result.ask;
                }
            }
        });
    }
}
