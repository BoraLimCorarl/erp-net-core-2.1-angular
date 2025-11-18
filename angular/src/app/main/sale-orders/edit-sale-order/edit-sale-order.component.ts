import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    SaleOrderServiceProxy, CreateSaleOrderInput, UpdateSaleOrderInputStatus,
    CAddress as Address, EntityDtoOfGuid, SaleOrderDetailOutput, UpdateSaleOrderInput, CreateOrUpdateSaleOrderItemInput, CustomerSummaryDetailOutput, ChartAccountSummaryOutput, ItemServiceProxy, ItemIdsListInput, MultiCurrencyDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, ExChangeServiceProxy, GetExchangeRateDto
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { EditItemPopupComponent } from '@app/main/sale-orders/edit-item-popup/edit-item-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { LocationCustomDto, LocationComboComponent } from '@app/main/shared/location-combo.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { PrintSaleOrderComponent } from '../print-sale-order/print-sale-order.component';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { EditExchangeRateDialogComponent } from '../../bill/edit-exchange-rate-dialog/edit-exchange-rate-dialog.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
@Component({
  selector: 'app-edit-sale-order',
  templateUrl: './edit-sale-order.component.html',
    styleUrls: ['./edit-sale-order.component.css'],
    animations: [appModuleAnimation()]
})
export class EditSaleOrderComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('location') locationCombo: LocationComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    locationData: LocationCustomDto[] = [];
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('editItemModal') editModal: EditItemPopupComponent;
    //@ViewChild('viewSaleOrderPrint') viewSaleOrderPrint: PrintSaleOrderComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);
    canEditExchangeRate: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.editExchangeRate);
    isAutoSequence: boolean = false;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    status: string;
    model: SaleOrderDetailOutput;
    modelEdit: UpdateSaleOrderInput;
    customerObj: CustomerSummaryDetailOutput;
    itemObj: any;
    unit: number = 1;
    index: number;
    orderDate: Date = new Date();
    lockDate : Date= new Date();
    eTd: Date = new Date();
    itemSubObj: any;
    item: any;
    country: any;
    locationId: number;
    entity: EntityDtoOfGuid;
    errorList: any[];
    locationIds = [];
    requireReference: boolean;
    disableDisplayCombo: boolean;

    hideMultiCurrency: boolean;
    multiCurrencyId: string;
    symbolMultiCurrrency: string;
    IsCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    IsMultiCurrency: boolean = false;   
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    
    constructor(injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private _exchangeService: ExChangeServiceProxy,
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute, private titleService: Title
    ) {

        super(injector);
        this.titleService.setTitle(this.l("EditSaleOrder") + this.corarlApp);
    }


    ngOnInit() {
        this.customerObj = new CustomerSummaryDetailOutput();
        this.initVariable();
        this.entity = new EntityDtoOfGuid();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.getDetail();
        this.itemListsLock = new Array<GetListLockOutput>();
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


    confirmPassword(form: NgForm, bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;
        let requireReference = true;
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        this.checkListError();
        if (form.valid && this.model.saleOrderItems.length > 0 &&
            this.errorList.length == 0 && this.model.customerId && requireReference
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

    }

    transactionSaleSelectedTypeChange(id) {
        this.model.saleTransactionTypeId = id;
    }

    updateStatus(status) {
        this.modelEdit.status = status;
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._saleOrderService.getDetail(this.entity.id).subscribe(res => {
            this.disableDisplayCombo = true;
            this.model = res;

            this.multiCurrencyId = String(res.multiCurrencyId);
            if (this.IsMultiCurrency == true && res.multiCurrency != null) {
                this.symbolMultiCurrrency = res.multiCurrency.code;
            }
            if (res.multiCurrency != null && this.currency == res.multiCurrency.code) {

                this.hideMultiCurrency = true;
                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }

            this.locationData = [
                new LocationCustomDto({
                    value: res.locationId,
                    label: res.location
                })
            ];
            this.locationCombo.addLocation(this.locationData);
            this.locationId = res.locationId;
            this.modelEdit.status = res.status == 1 ? UpdateSaleOrderInputStatus._1 : UpdateSaleOrderInputStatus._2;
            this.status = res.status == 1 ? this.l("Draft") : this.l("Publish");
            this.model.saleOrderItems = res.saleOrderItems.map(x => {
                x.discountRate = x.discountRate * 100;
                return x;
            });
            this.orderDate = this.toLocalDate(res.orderDate);
            this.lockDate = this.toLocalDate(res.orderDate);
            this.eTd = this.toLocalDate(res.etd);
            this.loading = false;
            this.customerObj = CustomerSummaryDetailOutput.fromJS({
                customerCode: res.customer.customerCode,
                customerName: res.customer.customerName,
                id: res.customer.id,
                accountId: res.customer.accountId
            });
            setTimeout(() => {
                this.customerCombo.addItem(this.customerObj);
            }, 10);
       
        });
    }

    private initVariable() {
        this.model = new SaleOrderDetailOutput();
        this.modelEdit = new UpdateSaleOrderInput();
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();     
        this.model.saleOrderItems = [];
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 7;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.requireReference = checkerAutoNo.requireReference;
    }

    onOrderDateChange(date: Date) {
        this.eTd = this.orderDate;
        //if (this.orderDate > this.eTd) {
        //    this.eTd = this.orderDate;
        //}

        if (this.showExchangeRate) this.getExchange();
    }

    onEtdChange(date: Date) {
        if (this.eTd < this.orderDate) {
            this.orderDate = this.eTd;
        }
    }

    private savePrint() {
        this.loading = true;
        let entity = new EntityDtoOfGuid({
            id: this.model.id
        });
        this._saleOrderService.print(entity)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl
                //this.viewSaleOrderPrint.show(filePath);
                this.showPreview(filePath);
            });
    }
    private save(form, print: boolean): void {
        if (this.validateExchangeRate()) return;

        this.saving = true;

        this.calculateExchange();
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.locationId = Number(this.locationId);
        if (this.model.sameAsShippingAddress) {// verify if same as has check value must be the same
            this.modelEdit.shippingAddress = this.model.billingAddress;
        }
        this.modelEdit.multiCurrencyTax = this.model.multiCurrencyTax;
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;
        this.modelEdit.saleTypeId = this.model.saleTransactionTypeId;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.orderNumber = this.model.orderNumber;
        this.modelEdit.orderDate = moment(this.toUTCDate(this.orderDate));
        this.modelEdit.dateCompare = moment(this.toUTCDate(this.lockDate));
        this.modelEdit.etd = moment(this.toUTCDate(this.eTd));
        this.modelEdit.useExchangeRate = this.model.useExchangeRate;
        this.modelEdit.exchangeRate = this.model.exchangeRate;
        this.modelEdit.saleOrderItems = this.model.saleOrderItems.map(x => {
            let res = {
                id: x.id,
                itemId: x.itemId,
                taxId: x.taxId,
                description: x.description,
                qty: x.qty,
                unitCost: x.unitCost,
                discountRate: x.discountRate / 100,
                total: x.total,
                taxRate: x.taxRate,
                multiCurrencyTotal: x.multiCurrencyTotal,
                multiCurrencyUnitCost: x.multiCurrencyUnitCost,
            };
            return CreateOrUpdateSaleOrderItemInput.fromJS(res);
        });
        this.modelEdit.id = this.model.id;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.total = this.model.total;
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.saleTypeId = this.model.saleTransactionTypeId;
        this._saleOrderService.update(this.modelEdit)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (print) {
                    this.savePrint();
                } else {
                    this.backToPrevious();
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
            taxRate: params.saleTax ? params.saleTax.taxRate : 0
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
    editItem(params: any, index: number) {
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

    getTaxItemChange(params: any, index: number) {
        if (!params) return;
        console.log(params);
        this.model.saleOrderItems[index].taxRate = params.obj.taxRate;
        this.model.saleOrderItems[index].tax = params.obj;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }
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
        this.model.tax = 0;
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

    
    // Functionality for get sub item obect when change
    getSubItemObj(params) {
        this.itemSubObj = params.obj;
    }
    subItemChange(params: any, index: number) {
        params.accountId = this.itemSubObj.purchaseAccountId;
        params.account = this.itemSubObj.purchaseAccount;
        params.item = this.itemSubObj;
        params.taxId = String(this.itemSubObj.purchaseTaxId);
        params.description = this.itemSubObj.description;
        params.unitCost = this.itemSubObj.purchaseCost;
        params.taxRate = this.itemSubObj.purchaseTax ? this.itemSubObj.purchaseTax.taxRate : 0;
        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();
    }

    getCustomerObjChange(params) {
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
        for (let i of this.model.saleOrderItems) {
            if (!i.qty) {
                this.errorList.push(i.item.itemName);
            }
        }
    }

    onSubmit(form: NgForm, print: boolean) {
        this.isSubmitted = true;
        let requireReference = true;       
              
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        this.checkListError();
        if (form.valid && this.model.saleOrderItems.length > 0 &&
            this.errorList.length == 0 && this.model.customerId && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false ){
                this.save(form, print); 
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
