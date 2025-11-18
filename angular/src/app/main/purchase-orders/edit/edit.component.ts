import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { EditPopupComponent } from './../edit-popup/edit-popup.component';
import * as moment from 'moment';
import {
    PurchaseOrderServiceProxy, CreatePurchaseOrderInput, CreateOrUpdatePurchaseOrderItemInput, UpdatePurchaseOrderInputStatus,
    CAddress as Address, EntityDtoOfGuid, PurchaseOrderDetailOutput, UpdatePurchaseOrderInput, PurchaseOrderItemDetailOut, VendorSummaryDetailOutput, LocationSummaryOutput, ItemIdsListInput, ItemServiceProxy, MultiCurrencyDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { VendorComboComponent } from '@app/main/shared/vendor-combo.component';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
@Component({
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['./edit.component.css'],
    animations: [appModuleAnimation()]
})
export class EditComponent extends AppComponentBase implements OnInit {
    @ViewChild('location') locationCombo: LocationComboComponent;
    @ViewChild('editItemPurchaseModal') editModal: EditPopupComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('vendorCombo') vendorCombo: VendorComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    requireReference: boolean = false;
    locationId: number;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    status: string;
    model: PurchaseOrderDetailOutput;
    modelEdit: UpdatePurchaseOrderInput;
    itemObj: any;
    unit: number = 1;
    index: number;
    orderDate: Date = new Date();
    eTa: Date = new Date();
    lockDate : Date = new Date();
    locationIds = [];
    itemSubObj: any;
    vendorObj: VendorSummaryDetailOutput;
    item: any;
    country: any;
    locationData: LocationCustomDto[] =  [];
    entity: EntityDtoOfGuid;
    errorList: any[];
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.editExchangeRate);
    isAutoSequence: boolean = false;
    disableDisplayCombo: boolean;
    hideMultiCurrency: boolean;
    multiCurrencyId: string;
    symbolMultiCurrrency: string;
    IsCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    IsMultiCurrency: boolean = false;   
    isConfirm: boolean = false;
    isValidate : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];

    constructor(injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _itemService: ItemServiceProxy,
        private modalService: BsModalService,
        private _lockService : LockServiceProxy,
        private _route: ActivatedRoute, private titleService: Title
    ) {
        super(injector);
        this.titleService.setTitle(this.l("EditPurchaseOrder") + this.corarlApp);
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    ngOnInit() {
        this.vendorObj = new VendorSummaryDetailOutput;
        this.initVariable();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.entity = new EntityDtoOfGuid();
        this.getDetail();       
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
        for (let i of this.model.purchaseOrderItems) {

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
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        this.checkListError();
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.model.purchaseOrderItems.length > 0
            && this.errorList.length == 0 && this.model.vendorId
            && requireReference
        ) {
            this.save(form, false);
        } else {
            this.scrollTop();
        }
        
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.orderDate);
                let days = orderDate.diff(lockDate,"days");
                let oldDate = moment(params.orderDate);
                let olddays = oldDate.diff(lockDate, "days");
                
                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 2 &&
                        s.transactionNo == this.model.orderNumber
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

    getMultiCurrencyChangeObj(params) {

        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;
        if (this.currency == params.obj.code) {
            this.hideMultiCurrency = true;
            this.IsCurrency = false;
        }
        else {
            this.IsCurrency = true;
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
        this.model.purchaseOrderItems.map(x => {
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
                    var index = this.model.purchaseOrderItems.findIndex(t => t.itemId === x.id);
                    if (index >= 0) {
                        existItem.push(this.model.purchaseOrderItems[index]);
                    }
                });
                this.model.purchaseOrderItems = existItem;
            });
    }

    private getDetail() {
        this.loading = true;       
        this.entity.id = this._route.snapshot.params['id'];
        this._purchaseOrderService.getDetail(this.entity.id).subscribe(res => {
            this.disableDisplayCombo = true;
            this.model = res;
            
            this.multiCurrencyId = String(res.multiCurrencyId);
            if (this.IsMultiCurrency == true && res.multiCurrency != null) {
                this.symbolMultiCurrrency = res.multiCurrency.code;
            }
            if (res.multiCurrency != null && this.currency ==  res.multiCurrency.code) {
                this.hideMultiCurrency = true;
                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }
            this.locationId = res.locationId;
            this.locationIds = [this.locationId];
            this.modelEdit.status = res.status == 1 ? UpdatePurchaseOrderInputStatus._1 : UpdatePurchaseOrderInputStatus._2;
            this.status = res.status == 1 ? this.l("Draft") : this.l("Publish");
            this.model.purchaseOrderItems = res.purchaseOrderItems.map(x => {
                x.discountRate = x.discountRate * 100;
                return x;
            });
            this.vendorObj = VendorSummaryDetailOutput.fromJS({
                id: res.vendor.id,
                vendorCode: res.vendor.vendorCode,
                vendorName: res.vendor.vendorName,               
            });

            setTimeout(() => {
                this.vendorCombo.addItem(this.vendorObj);
            }, 10);

            this.orderDate = this.toLocalDate(res.orderDate);
            this.eTa = this.toLocalDate(res.eta);
            this.lockDate = this.toLocalDate(res.orderDate);
            this.loading = false;
            this.locationData = [
                new LocationCustomDto({
                    value: res.locationId,
                    label: res.locationName
                })
            ];
            this.locationCombo.addLocation(this.locationData);
        });
    }

    private initVariable() {
        this.itemListsLock = new Array<GetListLockOutput>();
        this.model = new PurchaseOrderDetailOutput();
        this.modelEdit = new UpdatePurchaseOrderInput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.purchaseOrderItems = [];

        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 1;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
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
    private save(form, bool: boolean): void {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        if (this.model.sameAsShippingAddress) {// verify if same as has check value must be the same
            this.modelEdit.shippingAddress = this.model.billingAddress;
        }
        this.modelEdit.multiCurrencyTax = this.model.multiCurrencyTax;
        this.modelEdit.mulitCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.orderNumber = this.model.orderNumber;
        this.modelEdit.orderDate = moment(this.toUTCDate(this.orderDate));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.eta = moment(this.toUTCDate(this.eTa));
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;

        this.modelEdit.purchaseOrderItems = this.model.purchaseOrderItems.map(x => {
            let res = {
                id: x.id,
                itemId: x.itemId,
                taxId: x.taxId,
                description: x.description,
                unit: x.unit,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                taxRate: x.taxRate,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,

            };
            return CreateOrUpdatePurchaseOrderItemInput.fromJS(res);
        });
        this.modelEdit.id = this.model.id;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.total = this.model.total;
        this.modelEdit.vendorId = this.model.vendorId;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        
        this._purchaseOrderService.update(this.modelEdit)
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
            purchaseAccountId: params.purchaseAccountId,
            taxId: params.purchaseTaxId,
            tax: params.purchaseTax,
            description: "",
            unit: this.unit ? this.unit : 1,
            unitCost: params.purchaseCost && (!this.IsMultiCurrency || +this.multiCurrencyId == this.model.currencyId) ? params.purchaseCost : 0,
            discountRate: 0,
            total: 0,
            multiCurrencyUnitCost: this.IsMultiCurrency && params.purchaseCost ? params.purchaseCost : 0,
            taxRate: params.purchaseTax && params.purchaseTax.taxRate ? params.purchaseTax.taxRate : 0
        });
        //let existing = this.checkIfExist(this.model.purchaseOrderItems, "itemId", params.id);
        //if (!existing.bool) {
        //    this.model.purchaseOrderItems.push(obj);
        //} else {
        //    this.model.purchaseOrderItems[existing.key].unit += obj.unit;
        //}
        this.model.purchaseOrderItems.push(obj);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
        //clear select after add
        this.item = null;
        this.unit = 1;
        this.itemObj = null;
    }
    editItem(params: any, index: number) {
        let obj = Object.assign({}, params);
        this.editModal.show(obj, this.symbolMultiCurrrency, this.IsMultiCurrency, this.model.useExchangeRate);
        this.index = index;
    }
    updateItem(params: any, ind) {
        this.model.purchaseOrderItems[this.index].init(params);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    private deleteItem(index: number) {
        this.model.purchaseOrderItems.splice(index, 1);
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
        for (let i of this.model.purchaseOrderItems) {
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
        this.model.tax = 0;
        for (let i of this.model.purchaseOrderItems) {
            let msubTotal = i.unit * i.multiCurrencyUnitCost;
            let totaldiscount = (msubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = msubTotal - totaldiscount;// get total of item 
            let totalTaxRate = i.multiCurrencyTotal * i.taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.tax;
    }


    // Functionality for get sub item obect when change
    getSubItemObj(params) {
        this.itemSubObj = params.obj;
    }

    subItemChange(params: any, index: number) {
        params.purchaseAccountId = this.itemSubObj.purchaseAccountId;
        params.taxId = String(this.itemSubObj.purchaseTaxId);
        params.description = this.itemSubObj.description;
        params.unitCost = this.itemSubObj.purchaseCost;
        params.taxRate = this.itemSubObj.purchaseTax ? this.itemSubObj.purchaseTax.taxRate : 0;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }

    getVendorObjChange(params) {
        this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
        this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    checkListError() {
        this.errorList = [];
        for (let i of this.model.purchaseOrderItems) {
            if (!i.unit) {
                this.errorList.push(i.item.itemName);
            }
        }
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        this.checkListError();
       
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if ( form.valid && this.model.purchaseOrderItems.length > 0
            && this.errorList.length == 0 && this.model.vendorId
            && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false)
            {
            this.save(form, bool);
            }
        } else {
            this.scrollTop();
        }
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        this.initVariable();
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
