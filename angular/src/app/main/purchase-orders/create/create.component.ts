import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { EditPopupComponent } from './../edit-popup/edit-popup.component';
import * as moment from 'moment';
import { Title } from '@angular/platform-browser';
import {
    PurchaseOrderServiceProxy, CreatePurchaseOrderInput, PurchaseOrderItemDetailOut,
    CAddress as Address, CreateOrUpdatePurchaseOrderItemInput, ItemIdsListInput, ItemServiceProxy, MultiCurrencyDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';
import { finalize, find } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { from } from 'rxjs';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';

@Component({
    selector: 'app-create',
    templateUrl: './create.component.html',
    styleUrls: ['./create.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateComponent extends AppComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('editItemPurchaseModal') editModal: EditPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    status: string;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    model: CreatePurchaseOrderInput;
    multiCurrencyId: number;
    symbolMultiCurrrency: string;
    itemObj: any;
    Iscurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    unit: number = 1;
    index: number;
    orderDate: Date = new Date();
    eTa: Date = new Date();
    item: any;
    country: any;
    itemSubObj: any;
    IsMultiCurrency: boolean = false;
    locationId: string;
    purchaseOrderItems: PurchaseOrderItemDetailOut[];
    errorList: any[];
    isAutoSequence: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.editExchangeRate);
    requireReference: boolean = false;
    locationIds = [];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    hideMultiCurrency: boolean;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];
    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");   

    constructor(injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewPurchaseOrder") + this.corarlApp);
    }  

    
    ngOnInit() {
        this.initVariable();
       
        this.lockInput.transactionLockType = [1];
        this.getLockTransaction();
    }

    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.multiCurrencyId && +this.multiCurrencyId != this.model.currencyId;
    }

    getExchange() {
        this.saving = true;
        this._exchangeService.getExchangeRate(moment(this.orderDate), +this.multiCurrencyId, this.model.currencyId)
            .pipe(finalize(() => this.saving = false))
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
        for (let i of this.purchaseOrderItems) {

            let unitCost = this.trimRoundValueUnitCost(i.multiCurrencyUnitCost * rate);
            i.unitCost = unitCost;

            let subTotal = this.trimRoundValue(i.unit * i.unitCost);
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
   
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.model.isConfirm = this.isConfirm;
        this.model.permissionLockId = event;
        this.isSubmitted = true;
        this.checkListError();
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.purchaseOrderItems.length > 0 && this.errorList.length == 0 && this.model.vendorId && requireReference) 
        {          
            this.save(form, false);                              
        } 
        else {
            this.scrollTop();
        }
        
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.orderDate);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == Number(this.locationId) &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                } else{this.isValidate = false;}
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

    getTaxItemChange(params: any, index: number) {
        if (!params) return;
        console.log(params);
        this.purchaseOrderItems[index].taxRate = params.obj.taxRate;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    updateStatus(status) {
        this.model.status = status;
    }

    getMultiCurrencyChangeObj(params) {

        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;
        if (this.currency == params.obj.code) {
            this.hideMultiCurrency = true;
            this.Iscurrency = false;
        }
        else {
            this.Iscurrency = true;
        }

        if (this.showExchangeRate) this.getExchange();
    }

    locationChange(id) {
        this.locationId = id;

        this.model.vendorId = undefined;
        this.locationIds = [id];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.orderDate);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.purchaseOrderItems.map(x => {
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.orderDate, [Number(this.locationId)]);
            this.vendorCombo.filterVendor("");
        }, 10);

        this._itemService.checkItemExist(itemInput)
            .subscribe(x => {
                let existItem = [];
                x.forEach(x => {
                    var index = this.purchaseOrderItems.findIndex(t => t.itemId === x.id);
                    if (index >= 0) {
                        existItem.push(this.purchaseOrderItems[index]);
                    }
                });
                this.purchaseOrderItems = existItem;
            });
    }

    private initVariable() {
        this.itemListsLock = new Array<GetListLockOutput>();
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 1;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreatePurchaseOrderInput();
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        
        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = String(this.appSession.tenant.defaultUserLocationId);
            this.locationIds = [this.locationId];
        } else {
            this.locationId = this.appSession.tenant.locationId ? String(this.appSession.tenant.locationId) : undefined;
            this.locationIds = [this.locationId];
        }

        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {
            this.hideMultiCurrency = true;
            this.multiCurrencyId = this.appSession.tenant.currencyId;
            this.symbolMultiCurrrency = this.currency;
        }
        this.model.sameAsShippingAddress = true;
        this.model.purchaseOrderItems = [];
        this.purchaseOrderItems = new Array<PurchaseOrderItemDetailOut>();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.reference = "";
        this.status = this.l("Publish");
        this.model.status = 2;
        this.model.tax = 0;
    }

    onOrderDateChange(date: Date) {
        this.eTa = this.orderDate;
        //if (this.orderDate > this.eTa) {
        //    this.eTa = this.orderDate;
        //}

        if (this.showExchangeRate) this.getExchange();
    }

    onEtdChange(date: Date) {
        if (this.eTa < this.orderDate) {
            this.orderDate = this.eTa;
        }
    }

    save(form, bool: boolean): void {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        if (this.model.sameAsShippingAddress) {// verify if same as has check value must be the same
            this.model.shippingAddress = this.model.billingAddress;
        }       
        this.model.purchaseOrderItems = [];
        this.model.locationId = Number(this.locationId);
        this.model.mulitCurrencyId = Number(this.multiCurrencyId);  
        this.model.orderDate = moment(this.toUTCDate(this.orderDate));      
        this.model.eta = moment(this.toUTCDate(this.eTa));
        this.purchaseOrderItems.map(x => {
            x.discountRate = x.discountRate / 100;
            x.multiCurrencyTotal = x.multiCurrencyTotal;
            x.multiCurrencyUnitCost = x.multiCurrencyUnitCost;
            this.model.purchaseOrderItems.push(x);
        });
        this._purchaseOrderService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {              
                this.notify.info(this.l('SavedSuccessfully'));                
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    
    /** Start Functionality for purchase order item setting **/
    addItem(params) {
        if (!params) return;
        
        let obj = PurchaseOrderItemDetailOut.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            description: "",
            unit: this.unit ? this.unit : 1,
            unitCost: params.purchaseCost && (!this.IsMultiCurrency || +this.multiCurrencyId == this.model.currencyId) ? params.purchaseCost : 0,
            multiCurrencyUnitCost: this.IsMultiCurrency && params.purchaseCost ? params.purchaseCost : 0,          
            discountRate: 0,
            total: 0,
            taxRate: params.purchaseTax && params.purchaseTax.taxRate ? params.purchaseTax.taxRate : 0
        });
        this.model.multiCurrencyTax = 0;
        this.purchaseOrderItems.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        //clear select after add
        this.item = null;
        this.unit = 1;
        this.itemObj = null;
    }
    private editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.symbolMultiCurrrency, this.IsMultiCurrency, this.model.useExchangeRate);
        this.index = index;
    }
    updateItem(params: any, ind) {
        this.purchaseOrderItems[this.index].init(params);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    private deleteItem(index: number) {
        this.purchaseOrderItems.splice(index, 1);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    /** End Functionality for purchase order item setting **/

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
    private calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.purchaseOrderItems) {
            let subTotal = i.unit * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;

            i.total = subTotal - totaldiscount;// get total of item 
            let totalTaxRate = i.total * i.taxRate;//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
    }

    calculateMultiCurrencyTotalItem() {

        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.purchaseOrderItems) {
            let msubTotal = i.unit * i.multiCurrencyUnitCost;
            let totaldiscount = (msubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = msubTotal - totaldiscount;// get total of item 
            let totalTaxRate = i.multiCurrencyTotal * i.taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.tax;
    }

    getVendorObjChange(params) {
        this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
        this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
    }

    // Functionality for get object when item select from add new item into list
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    // Functionality for get sub item obect when change
    getSubItemObj(params) {
        this.itemSubObj = params.obj;
    }
    private subItemChange(params: any, index: number) {
        params.purchaseAccountId = this.itemSubObj.purchaseAccountId;
        params.taxId = String(this.itemSubObj.purchaseTaxId);
        params.description = this.itemSubObj.description;
        params.unitCost = this.itemSubObj.purchaseCost;
        params.taxRate = this.itemSubObj.purchaseTax ? this.itemSubObj.purchaseTax.taxRate : 0;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }

    close(form: NgForm): void {        
        this.reset(form);
        this.backToPrevious();
    }
    
    onSubmit(form : NgForm,bool: boolean) {
        this.isSubmitted = true;             
        this.checkListError();
      
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.purchaseOrderItems.length > 0 && this.errorList.length == 0 && this.model.vendorId && requireReference
        ) {  
            this.confirm(this.model); 
            if(this.isValidate == false)
            {
            this.save(form, false); 
            }                             
        } 
        else {
            this.scrollTop();
        }
    }

    checkListError() {
        this.errorList = [];
        for (let i of this.purchaseOrderItems) {
            if (!i.unit) {
                this.errorList.push(i.item.itemName);
            }
        }
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;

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
