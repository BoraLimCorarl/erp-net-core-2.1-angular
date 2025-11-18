import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { SaleOrderServiceProxy, CreateSaleOrderInput, CAddress as Address, CreateOrUpdateSaleOrderItemInput, ItemServiceProxy, ItemIdsListInput, MultiCurrencyDetailOutput, LockServiceProxy, GetListFindLockInput, GetListLockOutput, ExChangeServiceProxy, GetExchangeRateDto } from '@shared/service-proxies/service-proxies';
import { EditItemPopupComponent } from '@app/main/sale-orders/edit-item-popup/edit-item-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { PrintSaleOrderComponent } from '../print-sale-order/print-sale-order.component';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { CreateDeliveryScheduleDialogComponent } from '../create-delivery-schedule-dialog/create-delivery-schedule-dialog.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
@Component({
    selector: 'app-create-sale-order',
    templateUrl: './create-sale-order.component.html',
    styleUrls: ['./create-sale-order.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateSaleOrderComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('editItemModal') editModal: EditItemPopupComponent;
    /*@ViewChild('viewSaleOrderPrint') viewSaleOrderPrint: PrintSaleOrderComponent;*/
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    status: string;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    model: CreateSaleOrderInput;
    itemObj: any;
    unit: number = 1;
    index: number;
    orderDate: Date = new Date();
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.editExchangeRate);
    canCreateDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.create);
    isAutoSequence: boolean = false;
    eTa: Date = new Date();
    item: any;
    country: any;
    itemSubObj: any;
    errorList: any[];
    locationId: string;
    locationIds = [];
    requireReference: boolean;
    hideMultiCurrency: boolean;
    Iscurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    IsMultiCurrency: boolean = false;
    multiCurrencyId: string;
    symbolMultiCurrrency: string;
    loading: boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate: boolean = false;
    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    activeTap: number = 1;

    constructor(injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("CreateSaleOrder") + this.corarlApp);
    }


    ngOnInit() {
        this.initVariable();
        this.lockInput.transactionLockType = [5]; 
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
        for (let i of this.model.saleOrderItems) {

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
        if (form.valid && this.model.saleOrderItems.length > 0 && this.model.customerId
            && this.errorList.length == 0 && requireReference
        ) {
            if (print) {
                this.savePrint(form);
                this.backToPrevious();
            } else {
              
                this.save(form, false);
               
            }
        } else {
            this.model.isConfirm = true;
           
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

    updateStatus(status) {
        this.model.status = status;
    }
    locationChange(id) {

        this.model.customerId = undefined;
        this.locationIds = [id];
        let itemInput = new ItemIdsListInput();
        itemInput.date = moment(this.orderDate);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.model.saleOrderItems.map(x => {
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.orderDate, [Number(this.locationId)]);
            this.customerCombo.filterCustomer("");
        }, 10);

        this._itemService.checkItemExist(itemInput)
            .subscribe(x => {
                let existItem = [];
                x.forEach(x => {
                    var index = this.model.saleOrderItems.findIndex(t => t.itemId === x.id);
                    if (index >= 0) {
                        existItem.push(this.model.saleOrderItems[index]);
                    }
                });
                this.model.saleOrderItems = existItem;
            });

        //this.locationId = id;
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

    private initVariable() {

        this.itemListsLock = new Array<GetListLockOutput>();
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 7;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
        this.model = new CreateSaleOrderInput();
        this.model.reference = "";

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = String(this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? String(this.appSession.tenant.locationId) : undefined;
        }

        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {
            this.hideMultiCurrency = true;
            this.multiCurrencyId = this.appSession.tenant.currencyId.toString();
            this.symbolMultiCurrrency = this.currency;
        }
        this.model.currencyId = this.appSession.tenant.currencyId;
        this.model.useExchangeRate = this.hasExchangeRateFeature && this.appSession.tenant.useExchangeRate;
        this.model.sameAsShippingAddress = true;
        this.model.saleOrderItems = [];
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.model.subTotal = 0;
        this.model.total = 0;
        this.status = this.l("Publish");
        this.model.status = 2;
        this.model.tax = 0;
        this.model.deliverySchedules = [];
       
    }
    onOrderDateChange(date: Date) {
        this.eTa = date;
        //if (this.orderDate > this.eTa) {
        //    this.eTa = this.orderDate;
        //}
        if (this.showExchangeRate) this.getExchange();
    }

    transactionsaleSelectedTypeChange(id) {
        this.model.saleTypeId = id;
    }

    onEtdChange(date: Date) {
        if (date < this.orderDate) {
            this.orderDate = date;
        }
    }

    private setValue() {
        if (this.model.sameAsShippingAddress) {
            this.model.shippingAddress = this.model.billingAddress;
        }
        this.model.locationId = Number(this.locationId);
        this.model.orderDate = moment(this.toUTCDate(this.orderDate));
        this.model.multiCurrencyId = +this.multiCurrencyId;
        this.model.etd = moment(this.toUTCDate(this.eTa));
        this.model.saleOrderItems.map(x => {
            x.discountRate = x.discountRate / 100;
            x.multiCurrencyTotal = x.multiCurrencyTotal;
            x.multiCurrencyUnitCost = x.multiCurrencyUnitCost;
        });
    }
    private savePrint(form: NgForm) {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        this.setValue();
        this._saleOrderService.createAndPrint(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.reset(form);
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;              
                /*this.viewSaleOrderPrint.show(filePath);*/
                this.showPreview(filePath);
            });
    }
    private save(form, bool: boolean): void {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        this.setValue();
        this._saleOrderService.create(this.model)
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
        let obj = CreateOrUpdateSaleOrderItemInput.fromJS({
            id: null,
            itemId: params.id,
            item: params,
            //accountId: params.purchaseAccountId,
            //account: params.purchaseAccount,
            taxId: params.saleTaxId,
            tax: params.saleTax,
            description: "",
            qty: this.unit ? this.unit : 1,
            unitCost: params.salePrice ? params.salePrice : 0,
            multiCurrencyUnitCost: 0,
            discountRate: 0,
            total: params.salePrice,
            taxRate: params.saleTax ? params.saleTax.taxRate : 0,                
        });
        this.model.multiCurrencyTax = 0;
        this.model.saleOrderItems.push(obj);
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
        this.model.saleOrderItems[this.index].init(params);
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
    private deleteItem(index: number) {
        this.model.saleOrderItems.splice(index, 1);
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
        for (let i of this.model.saleOrderItems) {
            let subTotal = i.qty * i.unitCost;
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
        for (let i of this.model.saleOrderItems) {
            let msubTotal = i.qty * i.multiCurrencyUnitCost;
            let totaldiscount = (msubTotal * i.discountRate) / 100;

            i.multiCurrencyTotal = msubTotal - totaldiscount;// get total of item 
            let totalTaxRate = i.multiCurrencyTotal * i.taxRate;//get total tax of item

            this.model.multiCurrencySubTotal += i.multiCurrencyTotal;
            this.model.multiCurrencyTax += totalTaxRate;
        }
        this.model.multiCurrencyTotal = this.model.multiCurrencySubTotal + this.model.tax;
    }

    getCustomerObjChange(params) {
        this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
        this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();
    }

    // Functionality for get object when item select from add new item into list
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    checkListError() {
        this.errorList = [];
        for (let i of this.model.saleOrderItems) {
            if (!i.qty) { 
                this.errorList.push(i.item.itemName);
            }
        }
    }

    onSubmit(form: NgForm, bool: boolean, print = false) {
        this.isSubmitted = true;
        let requireReference = true;
       
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        this.checkListError();
        if ( form.valid && this.model.saleOrderItems.length > 0 && this.model.customerId
            && this.errorList.length == 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false)
            {
                if (print) {
                    this.savePrint(form);
                } else {
                
                    this.save(form, bool);
                }
            }
        } else {
            this.scrollTop(); 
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

    addDeliverySchedule() {
        let modalRef = this.modalService.show(
            CreateDeliveryScheduleDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    saleOrder: this.model,
                    initialDate: this.orderDate,
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSave.subscribe((result) => {
            if (result) this.model.deliverySchedules.push(result);
        });
    }

    deleteDeliverySchedule(index) {
        this.model.deliverySchedules.splice(index, 1);
    }

    viewDeliverySchedule(model, index) {
        let modalRef = this.modalService.show(
            CreateDeliveryScheduleDialogComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                    model: model,
                    view: true
                },
                ignoreBackdropClick: true,
            }
        );
    }
    get checkAddScheduleItem(): boolean {

        for (let item of this.model.saleOrderItems) {

            if (!item.id) item.id = this.guid();

            let qty = 0;
            for (let schedule of this.model.deliverySchedules) {
                for (let i of schedule.items) {
                    if (i.saleOrderItemId == item.id) qty += i.qty;
                }
            }

            item['scheduleQty'] = qty;
        }

        return this.model.saleOrderItems && this.model.saleOrderItems.find(f => f.qty > f['scheduleQty']) != undefined;
    }

    public guid(): string {
        function s4() {
            return Math.floor((1 + Math.random()) * 0x10000)
                .toString(16)
                .substring(1);
        }
        return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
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
