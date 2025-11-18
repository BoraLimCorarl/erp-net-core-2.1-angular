import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    CAddress as Address, 
    
    ItemGetListOutput,
    CustomerSummaryDetailOutput,
    MultiCurrencyDetailOutput, ItemSummaryDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetItemListInputFindFilterType,
    CreateOrUpdateKitchenOrderItemInput,
    KitchenOrderServiceProxy,
    BomItemInput,
    BOMServiceProxy,
    CreateKitchenOrderItemAndBOMItemInput,
    GetBomItemDetail,
    ItemSummaryOutput,
    GetListItemForBOMInput,
    KitchendOrderDetailOutput,
    UpdateKitchenOrderInput
} from '@shared/service-proxies/service-proxies';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from 'ngx-bootstrap';

import { BrowseItemForKitchenOrderComponent } from '../browse-item-for-kitchen-order/browse-item-for-kitchen-order.component';
import { BrowseBomForKitchenOrderComponent } from '../browse-bom-for-kitchen-order/browse-bom-for-kitchen-order.component';
import { ActivatedRoute } from '@angular/router';
@Component({
    selector: 'edit-kitchen-order',
    templateUrl: './edit-kitchen-order.component.html',
    styleUrls: ['./edit-kitchen-order.component.css'],
    animations: [appModuleAnimation()]
})
export class EditKitchenOrderComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('paginator') paginator: Paginator;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    status: string = this.l("Publish");
    customerObj: CustomerSummaryDetailOutput;
    isSubmitted: boolean = false;
    hide: boolean = false;
    moreSetting: boolean = false;
    loading: boolean = false;
    errorList = [];
    errorValidationList = [];
    saving: boolean = false;   
    date: Date = new Date(); 
    customers: Array<string>;
    locationId: number;
    locationIds: any;
    disableItem: boolean = false;
    disabledCustomer: boolean = false;
    classId: string = "";
    itemObj: any;
    itemId: string;
    index: number;
    qty: number;
    oldMultiCurrencyId: number;
    multicurrencyIds: any;
    Iscurrency: boolean = false;
    multiCurrencyId: string = "";
    IsMultiCurrency: boolean = false;
    multiCurrencyObj: MultiCurrencyDetailOutput;
    symbolMultiCurrrency: string;
    sybolCurrency: string;
    model: KitchendOrderDetailOutput; 
    lotObj: any;
    requiredBomId: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.inventory.kitchenOrder.seePrice);
    isAutoSequence: boolean = false;
    requireReference: boolean;
    totalItemSaleOrder: number;
    totalItemIssue: number;
    hideMultiCurrency: boolean;
    filePath: string;
    filterType: GetItemListInputFindFilterType = 3;
    filterTypeName: string = "Exact";
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    modelEdit : UpdateKitchenOrderInput = new UpdateKitchenOrderInput();
    constructor(
        injector: Injector,
        private _lockService: LockServiceProxy,
        private _kitchenOrderService: KitchenOrderServiceProxy,
        private _bomService :BOMServiceProxy,
        private titleService: Title,
        private modalService: BsModalService,
        private _route: ActivatedRoute
    ) {
        super(injector);
        this.titleService.setTitle(this.l("CreateNewKitchenOrder") + this.corarlApp);
    }

    updateStatus(status) {
        this.model.status = status;
    }
    ngOnInit() {
        this.customerObj = new CustomerSummaryDetailOutput();
        this.initVariable();
        this.itemListsLock = Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();     
    }

    lotSelectedChange(params) {
        this.lotObj = params;
    }
    confirmPassword(form: NgForm,bool: boolean, event?: number){
        this.isConfirm = true;
        this.isValidate = true;      
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.permissionLockId = event;
        this.isSubmitted = true;      
        let requireReference = true;
        this.checkbomId();
        this.confirm(this.model);
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && requireReference &&
            this.model.customerId && this.model.orderItems.length > 0 && !this.requiredBomId
        ) {
            this.save(form, bool);         
        } else {
            this.scrollTop(); 
        }     
    }  
    BrowseItem() {
        let modalRef = this.modalService.show(
            BrowseItemForKitchenOrderComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                
                initialState: {
                    isHasAccountId: false,
                    locationId : this.locationId,
                    date: this.date,
                    includeService : true,                
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {
            if (result && result.items && result.items.length) {
                this.locationId = result.locationId;
                result.items.map(s => {
                   this.addItem(s);
                });
            }
        });
        
    }
    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(this.date);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == this.locationId &&
                        s.permissionDate != undefined &&
                        orderDate.year() == s.permissionDate.year() &&
                        orderDate.month() == s.permissionDate.month() &&
                        orderDate.date() == s.permissionDate.date()
                    );

                if (days <= 0 && checks != undefined && checks.length) {
                    this.confirmPasswordModal.show(checks);
                    this.isValidate = true;
                    return;
                }
                else
                {
                    this.isValidate = false;
                }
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

    initVariable() {
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 21;
        });
        if ((checkerAutoNo != null || checkerAutoNo != undefined) && checkerAutoNo.customFormat == false) {
            this.isAutoSequence = true;
        }
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        if (this.IsMultiCurrency) {

            this.multiCurrencyId = String(this.appSession.tenant.currencyId);
            this.symbolMultiCurrrency = this.currency;
           // this.hideMultiCurrency = true;
        }
        this.multicurrencyIds = this.multiCurrencyId ? [this.multiCurrencyId] : [];
        this.requireReference = checkerAutoNo.requireReference;
        this.qty = 1;
        this.model = new KitchendOrderDetailOutput();
        this.model.reference = "";       
        this.model.orderItems = [];
        this.model.subTotal = 0;
        this.model.tax = 0;
        this.customers = [];     
        this.model.status = 2;
        this.status = this.l("Publish");
        this.model.total = 0;    
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address(); 
        this.classId = String(this.appSession.tenant.classId);
        if (this.appSession.tenant.defaultUserLocationId) {
            this.locationId = this.appSession.tenant.defaultUserLocationId;
        } else {
            this.locationId = this.appSession.tenant.locationId ? this.appSession.tenant.locationId : undefined;
        }
        this.locationIds = this.locationId ? [this.locationId] : [];  
        this.getDetail();
    }
     getDetail() {      
        this.loading = true;
        this.model.id = this._route.snapshot.params['id'];
        this._kitchenOrderService.getDetail(this.model.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            if (this.IsMultiCurrency == true && x.multiCurrency != null)
            {
                this.symbolMultiCurrrency = x.multiCurrency.code;
            }     
            if (x.multiCurrency != null && this.IsMultiCurrency == true) {
                this.multiCurrencyId = String(x.multiCurrency.id);
                this.symbolMultiCurrrency = x.multiCurrency.code;
                this.multicurrencyIds = [x.multiCurrency.id];
            }   
            
            if (x.multiCurrency.code == this.currency) {
                this.Iscurrency = false;
                this.hideMultiCurrency = true;
            } else {
                this.Iscurrency = true;
            }
            
            this.classId = String(x.classId);
            this.locationId = x.locationId;
            this.locationIds = [x.locationId];   
            this.multiCurrencyId = String(x.multiCurrencyId);
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.model.orderItems = x.orderItems.map(i => {
                i.discountRate = i.discountRate * 100;
                i.bomName = i.bomName;
                i.kitchenOrderItemAndBOMItem = i.kitchenOrderItemAndBOMItem;
                return i;
            });          
        });
    }

    clearItem() {
           this.disableItem = false;      
            this.model.orderItems = [];
            this.clearSelected();
         
    }

    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    journalSelected($event) {
        this.status = $event;
    }

    getCustomerObjChange(params) {
        this.customers = [];
        if (params) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
            this.model.sameAsShippingAddress = params.obj.sameAsShippngAddress ? params.obj.sameAsShippngAddress : false;
            this.model.billingAddress = params.obj.billingAddress ? params.obj.billingAddress : new Address();
            this.model.shippingAddress = params.obj.shippingAddress ? params.obj.shippingAddress : new Address();            
            this.customers.push(this.model.customerId);          
        } else {
            this.model.customerId = undefined;        
            this.model.billingAddress = new Address();
            this.model.shippingAddress = new Address();
        }
    }

   

    /**********************************************************
     * Start functionality for add edit delete list in table
     *********************************************************/
    addItem(params: ItemGetListOutput) {
        if (!params) return;
        this.initInvoiceItem(params, this.qty);                            
        this.calculateTotalItem();
       
        this.itemId = null;
        this.itemObj = null;
        this.qty = 1;
    }

    initInvoiceItem(params, qty: number) {    
        let obj = CreateOrUpdateKitchenOrderItemInput.fromJS({
            id: null,        
            bomId: params.bomId,
            itemId: params.id,
            item: ItemSummaryDetailOutput.fromJS({             
                id: params.id,
                itemName: params.itemName,
                itemCode: params.itemCode,   
                salePrice: params.salePrice,           
            }),
            description: "",
            taxId: params.saleTaxId,      
            qty: qty,
            unitCost: params.salePrice ? params.salePrice : 0,
            multiCurrencyUnitCost: 0,
            discountRate: 0,
            total: qty *  (params.salePrice ? params.salePrice : 0),    
            kitchenOrderItemAndBOMItem : params.kitchenOrderItemAndBOMItem ? params.kitchenOrderItemAndBOMItem : Array<CreateKitchenOrderItemAndBOMItemInput>(),
        });
       if(!params.kitchenOrderItemAndBOMItem) {
        this.findSubItem(obj);
       } 
       
      
    }
    findSubItem(obj :CreateOrUpdateKitchenOrderItemInput){
        if(!obj.bomId){
            return this.model.orderItems.push(obj);
        }
        let input = new BomItemInput();    
        input.bomId = obj.bomId;
        input.locations = this.locationIds;
        this._bomService.getBomItemByBomId(input)
        .subscribe(x => {          
           x.map(i=>{
            let objSubItem = CreateKitchenOrderItemAndBOMItemInput.fromJS({
                 
                id  : null,
                qty  : i.qty,
                totalQty:  obj.qty * i.qty,
                itemId  : i.itemId,        
                bomItemId : i.id,
                kitchenOrderItemId : null,     
                lotId : i.lotId,
                taxId  :i.saleTaxId,        
                taxRate : 0,
                bomItem : GetBomItemDetail.fromJS({
                bomId : obj.bomId,
                qty  : obj.qty}),
                item : ItemSummaryOutput.fromJS({
                    id : i.itemId,
                    itemName : i.itemName,                 
                    itemCode : i.itemCode,
                })
            });
                obj.kitchenOrderItemAndBOMItem.push(objSubItem);
           });    
           this.model.orderItems.push(obj);         
        });      
    }

    
    editItem(param :any, index :number) {
        let modalRef = this.modalService.show(
            BrowseBomForKitchenOrderComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                
                initialState: {                  
                   bomId : param.bomId,
                  itemIds : [param.itemId],   
                  orderItem: param,
                  locationIds :this.locationIds,                                      
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => { 
           this.checkbomId();       
        });
        
    }


    deleteItem(index: number) { 
        this.model.orderItems.splice(index, 1);

        this.calculateTotalItem();
        this.calculateMultiCurrencyTotalItem();     
    }

    private calculateTotalItem() {
        this.model.subTotal = 0;
        this.model.tax = 0;
        for (let i of this.model.orderItems) {
            let subTotal = i.qty * i.unitCost;
            let totaldiscount = (subTotal * i.discountRate) / 100;

            i.total = this.trimRoundValue(subTotal - totaldiscount);// get total of item
            let taxRate = i.tax ? i.tax.taxRate : 0;
            let totalTaxRate = i.total * taxRate;//get total tax of item

            this.model.subTotal += i.total;
            this.model.tax += totalTaxRate;
        }
        this.model.total = this.model.subTotal + this.model.tax;
        this.calculateMultiCurrencyTotalItem();
    }

    private calculateMultiCurrencyTotalItem() {
        this.model.multiCurrencySubTotal = 0;
        this.model.multiCurrencyTax = 0;
        for (let i of this.model.orderItems) {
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


    getMultiCurrencyChangeObj(params) {
        this.hideMultiCurrency = false;
        this.multiCurrencyObj = params.obj;
        this.symbolMultiCurrrency = params.obj.code;
        if (this.currency == params.obj.code) {
            this.Iscurrency = false;
            this.hideMultiCurrency = true;
        }
        else {
            this.Iscurrency = true;
        }

    }

    clearSelected() {
   
        this.disabledCustomer = false;
        this.hide = false;
        this.itemId = null;     
        this.model.billingAddress = new Address();
        this.model.shippingAddress = new Address();
        this.model.total = 0;
        this.model.tax = 0;
        this.model.subTotal = 0;
        this.oldMultiCurrencyId = null;
      
       
    }

  

    onDateChangedInvoiceDate(date) {
        if (!date) return;
        this.date = date;            
    }

    locationChange(id, callBack?: Function, params?: any) {      
            this.model.customerId = undefined;
            this.locationIds = [id];
            let itemInput = new GetListItemForBOMInput();
        
            itemInput.locations = this.locationIds;                          
            setTimeout(() => {
                this.itemCombo.filterItem("", this.date, [Number(this.locationId)]);
                this.customerCombo.filterCustomer("");
            }, 10);
            this._bomService.findItemItmeTypeMenu(itemInput)
                .subscribe(x => {
                    let existItem = [];
                    this.model.orderItems = existItem;
                    if (callBack) callBack(params, this);
                });
        
    }

    private setValue() {
        this.modelEdit.multiCurrencyId = Number(this.multiCurrencyId);
        this.modelEdit.classId = Number(this.classId);
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.currencyId = this.appSession.tenant.currencyId;
        this.modelEdit.orderDate = moment(this.toUTCDate(this.date));  
        this.modelEdit.billingAddress = this.model.billingAddress;
        this.modelEdit.id = this.model.id;
        this.modelEdit.sameAsShippingAddress = this.model.sameAsShippingAddress;
        this.modelEdit.shippingAddress = this.model.shippingAddress;
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.isActive = true;
        this.modelEdit.memo = this.model.memo;      
        this.model.orderItems = this.model.orderItems.map(x => {
            x.discountRate = x.discountRate / 100;
            x.multiCurrencyTotal = x.multiCurrencyTotal;
            x.multiCurrencyUnitCost = x.multiCurrencyUnitCost;
            return x;
        }) ;
        this.modelEdit.orderItems = this.model.orderItems;
        this.modelEdit.orderNumber = this.model.orderNumber;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.status = 2;
        this.modelEdit.subTotal = this.model.subTotal;
        this.modelEdit.tax = this.model.tax;
        this.modelEdit.total = this.model.total;
        this.modelEdit.multiCurrencySubTotal = this.model.multiCurrencySubTotal;
        this.modelEdit.multiCurrencyTax =this.model.multiCurrencyTax;
        this.modelEdit.multiCurrencyTotal = this.model.multiCurrencyTotal;

    }

    private save(form, bool: boolean): void {
        this.loading = true;
        this.setValue();
        this._kitchenOrderService.update(this.modelEdit)
            .pipe(finalize(() => this.loading = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }
    checkbomId(){
        this.requiredBomId = false;
        this.model.orderItems.map(x => {        
            if(!x.bomId){
                this.requiredBomId = true;         
            }       
        })     
    }
    onSubmit(form: NgForm, bool: boolean, print = false) {
       
        this.isSubmitted = true;      
        let requireReference = true;
        this.checkbomId();
        if (this.requireReference) {
            requireReference = this.model.reference != "";
        }
        if (form.valid && this.classId && this.locationId && requireReference && this.model.orderItems.length > 0    && !this.requiredBomId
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
    

    deleteAllItem() {
        this.oldMultiCurrencyId = null;
        this.model.orderItems = [];
        this.hide = false;
        this.disabledCustomer = false;
       // this.disableItem = false;
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
    }

    private reset(form: NgForm) {
        form.reset();        
        this.isSubmitted = false;
        this.clearSelected();
        // temp 
        let status = this.status;
        let statusNumber = this.model.status;
        this.initVariable();
        // assign back
        this.model.status = statusNumber;
        this.status = status;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    qtyChange(item) {     
        this.calculateTotalItem();
        if(item.bomId){
            this.updateTotalQty(item);
        }
    }

    updateTotalQty(item : CreateOrUpdateKitchenOrderItemInput){
       
        for (let i of item.kitchenOrderItemAndBOMItem) {
             i.totalQty = i.qty * item.qty;
        }       
    }

    fitlerTypeSubmit(param: number) {
        if (param == 1) {
            this.filterType = 1;
            this.filterTypeName = "Contain";
        } else if (param == 2) {
            this.filterType = 2;
            this.filterTypeName = "StartWith";
        }
        else {
            this.filterType = 3;
            this.filterTypeName = "Exact";
        }

    }
    resultFetch(params) {
        if (params != undefined && params.length) {
            let obj = params.find(x => x.obj.isDefaultLot);
            obj = obj != undefined ? obj.obj : params[0].obj;
            this.addItem(obj);
        }
    }
}
