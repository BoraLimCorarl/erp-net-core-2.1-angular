import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import { SaleOrderServiceProxy, CreateSaleOrderInput, CAddress as Address, CreateOrUpdateSaleOrderItemInput, ItemServiceProxy, ItemIdsListInput, MultiCurrencyDetailOutput, LockServiceProxy, GetListFindLockInput, GetListLockOutput, SaleOrderHeaderOutput, GetSaleOrderListInput, CreateDeliveryScheduleInput, DeliveryScheduleServiceProxy, DeliveryScheduleItemInput, CustomerSummaryDetailOutput, SaleOrderItemSummaryOut, ItemSummaryDetailOutput, GetDetailDeliveryScheduleOutput, UpdateDeliveryScheduleInput, UpdateItemIssueInputStatus } from '@shared/service-proxies/service-proxies';
import { EditItemPopupComponent } from '@app/main/sale-orders/edit-item-popup/edit-item-popup.component';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import { CustomerComboComponent } from '@app/main/shared/customer-combo.component';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/components/paginator/paginator';
import { ViewSaleOrderPopupComponent } from '@app/main/invoice/view-sale-order-popup/view-sale-order-popup.component';
import { ActivatedRoute } from '@angular/router';
import { LocationComboComponent, LocationCustomDto } from '@app/main/shared/location-combo.component';
import { ItemListDetailCustomDto } from '@app/main/dto/ItemList';
@Component({
    selector: 'app-edit-delivery-schedule',
    templateUrl: './edit-delivery-schedule.component.html',
    styleUrls: ['./edit-delivery-schedule.component.css'],
    animations: [appModuleAnimation()]
})
export class EditDeliveryScheduleComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('customerCombo') customerCombo: CustomerComboComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('paginator') paginator: Paginator;
    status: string;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    model: GetDetailDeliveryScheduleOutput;
    saleOrderInput: GetSaleOrderListInput;
    itemObj: any;
    unit: number = 1;
    index: number;
    initialDeliveryDate: Date = new Date();
  
    isAutoSequence: boolean = false;
    finalDeliveryDate: Date = new Date();
    item: any;
   
    errorList: any[];
    locationId: string;
    locationIds = [];
    requireReference: boolean;  
    loading: boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    isConfirm: boolean = false;
    isValidate : boolean = false;
    totalItemSaleOrder: number;
    customerObj: CustomerSummaryDetailOutput;
    saleOrderBalanceItemList: SaleOrderHeaderOutput[];
    customers : any;
    oldOrderId :string;
    modelEdit: UpdateDeliveryScheduleInput;
    locationData: LocationCustomDto[] = [];
    compareDate = new Date();
    @ViewChild('location') locationCombo: LocationComboComponent;
    @ViewChild('viewOrderItem') viewOrderModal: ViewSaleOrderPopupComponent;
    saleOrderId: string;

    constructor(injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private _deliveryScheduleService : DeliveryScheduleServiceProxy, 
        private _itemService: ItemServiceProxy,
        private _lockService: LockServiceProxy,
        private titleService: Title,
        private _route: ActivatedRoute,) {
        super(injector);
        this.titleService.setTitle(this.l("CreateDeliverySchedule") + this.corarlApp);
    }
   


    ngOnInit() {
        this.loading = true;
        this.initVariable();
        this.lockInput.transactionLockType = [16]; 
        this.getLockTransaction();

        this.saleOrderId = this._route.snapshot.queryParamMap.get('saleOrderId');
    }

    getDetail() {
        this.loading = true;
        this.modelEdit.id = this._route.snapshot.params['id'];
       
        this._deliveryScheduleService.getDetail(this.modelEdit.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.oldOrderId =x.saleOrderId;
            this.locationIds = x.locationId ? [x.locationId] : [];
            this.model.items = x.items.map(i => {             
                return i;
            });
            this.locationId =  String(x.locationId)         
            this.initialDeliveryDate = this.toLocalDate(x.initialDeliveryDate);
            this.finalDeliveryDate =  this.toLocalDate(x.finalDeliveryDate);
            this.compareDate = this.toLocalDate(x.initialDeliveryDate);
          
            this.model.items = x.items.map(i => {
                let obj = DeliveryScheduleItemInput.fromJS({
                    remain: i.saleOrderItemId ? i.remain : 0,
                    id: i.id,
                    orderNumber: this.model.saleOrderNo,
                    saleOrderItemId: i.saleOrderItemId,                 
                    itemId: i.itemId,
                    itemCode: i.itemCode,
                    itemName : i.itemName,
                    description: i.description,
                    qty: i.qty,              
                    originalQty: i.qty,
                    deliveryScheduleId : i.deliveryScheduleId,
                    
                });
                this.model.items.push(obj);     
                return obj;
            });              
            this.getSaleOrderListItem();
                
            this.status = x.status == 2 ? this.l("Publish") : this.l("Draft");
            this.modelEdit.status = x.status == 2 ? 2 : 1;

            //assign map customer combo
            this.model.customerId = x.customerId;          
            setTimeout(() => {
                this.customerCombo.addItem(this.customerObj);
            }, 10);
            let newTitle = `${this.l("Update")} ${this.l("DelivertSchedule")}`;
            this.titleService.setTitle(newTitle + this.corarlApp);
        });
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
        if (form.valid && this.model.items.length > 0 && this.model.customerId
            && this.errorList.length == 0 && requireReference
        ) {
            if (print) {
              //  this.savePrint(form);
                this.backToPrevious();
            } else {
              
                this.save(form, false);
               
            }
        } else {
            this.modelEdit.isConfirm = true;
           
        }
        
    }  

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let initialDeliveryDate = moment(this.initialDeliveryDate);
                let days = initialDeliveryDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 1 &&
                        s.locationId == Number(this.locationId) &&
                        s.permissionDate != undefined &&
                        initialDeliveryDate.year() == s.permissionDate.year() &&
                        initialDeliveryDate.month() == s.permissionDate.month() &&
                        initialDeliveryDate.date() == s.permissionDate.date()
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
        itemInput.date = moment(this.initialDeliveryDate);
        itemInput.locations = this.locationIds;
        itemInput.itemIds = [];
        this.model.items.map(x => {
            itemInput.itemIds.push(x.itemId);
        });
        setTimeout(() => {
            this.itemCombo.filterItem("", this.initialDeliveryDate, [Number(this.locationId)]);
            this.customerCombo.filterCustomer("");
        }, 10);

        this._itemService.checkItemExist(itemInput)
            .subscribe(x => {
                let existItem = [];
                x.forEach(x => {
                    var index = this.model.items.findIndex(t => t.itemId === x.id);
                    if (index >= 0) {
                        existItem.push(this.model.items[index]);
                    }
                });
                this.model.items = existItem;
            });

        //this.locationId = id;
    }

    private initVariable() {
        this.model = new  GetDetailDeliveryScheduleOutput();
        this.model.items = [];
        this.customerObj = new CustomerSummaryDetailOutput();
        this.saleOrderBalanceItemList = Array<SaleOrderHeaderOutput>();
        this.saleOrderInput = new GetSaleOrderListInput();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.modelEdit = new UpdateDeliveryScheduleInput();
        this.model.items =[];
        let checkerAutoNo = this.appSession.tenant.autoSequenceDetail.find(x => {
            return x.documentTypeNumber == 22;
        });
        if (checkerAutoNo) {
            this.isAutoSequence = checkerAutoNo.customFormat == false;
            this.requireReference = checkerAutoNo.requireReference;
        }
       
        this.model.reference = "";

        if (this.appSession.tenant.defaultUserLocationId) {//assign if has default user location
            this.locationId = String(this.appSession.tenant.defaultUserLocationId);
        } else {
            this.locationId = this.appSession.tenant.locationId ? String(this.appSession.tenant.locationId) : undefined;
        }
        this.status = this.l("Publish");
        this.model.status = 2;       
        this.getDetail();  
    }
    onOrderDateChange(date: Date) {
        this.finalDeliveryDate = date;
        
    }

  

    onEtdChange(date: Date) {
        if (date < this.initialDeliveryDate) {
            this.initialDeliveryDate = date;
        }
    }

    private setValue() {

        this.saving = true;
        
        this.modelEdit.locationId = Number(this.locationId);
        this.modelEdit.initialDeliveryDate = moment(this.toUTCDate(this.initialDeliveryDate));      
        this.modelEdit.finalDeliveryDate = moment(this.toUTCDate(this.finalDeliveryDate));
        this.modelEdit.id = this.model.id;
        this.modelEdit.customerId = this.model.customerId;
        this.modelEdit.dateCompare =  moment(this.toUTCDate(this.compareDate)); 
        this.modelEdit.deliveryNo = this.model.deliveryNo;
        this.modelEdit.isConfirm = this.isConfirm;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.reference = this.model.reference;
        this.modelEdit.saleOrderId = this.model.saleOrderId;
        this.modelEdit.items = this.model.items;

        
    }
    
    private save(form, bool: boolean): void {      
        this.setValue();
        this._deliveryScheduleService.update(this.modelEdit)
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
     deleteItem(index: number) {
        this.model.items.splice(index, 1);   
        if(this.model.items.length == 0) this.oldOrderId = undefined;
    }
    clearAll(){
        this.model.items = [];
        this.oldOrderId = undefined;
    }
    /** End Functionality for purchase order item setting **/

    /**
     * Functionality for calculate total of item when change value 
     * @param params
     */
  
    getSelectedItemChange(params) {
        this.itemObj = params.obj;
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    checkListError() {
        this.errorList = [];
        for (let i of this.model.items) {
            if (!i.qty) { 
                this.errorList.push(i.itemName);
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
        if(!this.model.deliveryNo && this.isAutoSequence)return;
        if ( form.valid && this.model.items.length > 0 && this.model.customerId
            && this.errorList.length == 0 && requireReference
        ) {
            this.confirm(this.model);
            if(this.isValidate == false)
            {
                if (print) {
                   // this.savePrint(form);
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
        this.getSaleOrderListItem();
        this.oldOrderId = undefined;

    }
    getSaleOrderListItem(event?: LazyLoadEvent) {       
        this.loading = true;
        this.saleOrderInput.maxResultCount = this.primengTableHelper.getMaxResultCount(this.paginator, event);
        this.saleOrderInput.skipCount = this.saleOrderInput.filter || !event ? 0 : this.primengTableHelper.getSkipCount(this.paginator, event);
        let customerIds = this.model.customerId ? [this.model.customerId] : [];

        this._saleOrderService.getSaleOrders(
            this.saleOrderId == null ? undefined : this.saleOrderId,
            customerIds,
            this.locationIds,
            null,
            this.saleOrderInput.filter,
            this.saleOrderInput.sorting,
            this.saleOrderInput.maxResultCount,
            this.saleOrderInput.skipCount
        ).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.saleOrderBalanceItemList = x.items;
            this.totalItemSaleOrder = x.totalCount;
        });
    }

    filterSaleOrderByCustomer(): SaleOrderHeaderOutput[] {
        if (this.model.items && this.model.items.length > 0 && this.customerObj && this.customerObj.id && this.saleOrderBalanceItemList)
            return this.saleOrderBalanceItemList.filter(f => f.customerId == this.customerObj.id);

        return this.saleOrderBalanceItemList;
    }

    getCustomerObjChange(params) {
        this.customers = [];
        if (params) {
            this.model.customerId = params.obj.id ? params.obj.id : "";
           
            this.customers.push(this.model.customerId);
            
        } else {
            this.model.customerId = undefined;
          
        }

        this.getSaleOrderListItem();
    }
  
    addItemFromSaleOrder(id: string) {
          
        if(this.oldOrderId && id != this.oldOrderId )return;
        this.loading = true;      
        this.model.saleOrderId = id;   
       
        this._saleOrderService.getItemSaleOrders(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                x.saleOrderItems.map(y => {                            
                    let obj = DeliveryScheduleItemInput.fromJS({
                        id: null,
                        saleOrderItemId: y.id,
                        orderNumber: x.orderNumber,
                        orderReference: x.reference,
                        saleOrderId: null,                                      
                        itemId: y.item.id,                      
                        description: y.description,                    
                        qty: y.remain,
                        orginalQtyFromSaleOrder: y.remain,
                        itemName: y.item.itemName,  
                        itemCode:y.item.itemCode                   
                    });
                 
                    this.model.items.push(obj);                           
                });
             
                this.locationId = String(x.locationId);
                this.locationIds = [x.locationId];            
                this.model.customerId = x.customerId;
                this.customerObj = CustomerSummaryDetailOutput.fromJS({
                    customerCode: x.customer.customerCode,
                    customerName: x.customer.customerName,
                    id: x.customer.id,
                    accountId: x.customer.accountId
                });
                this.customerCombo.addItem(this.customerObj);
                this.oldOrderId = id;
                //this.model.reference = x.reference;
                //this.model.memo = x.memo;
            }
        );
    }
    viewOrder(id: string) {
        this.viewOrderModal.showFromItemDelivery(id);
    }
}
