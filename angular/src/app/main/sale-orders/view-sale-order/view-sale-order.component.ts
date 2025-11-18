import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import * as moment from 'moment';
import {
    SaleOrderServiceProxy, CAddress as Address, EntityDtoOfGuid, SaleOrderDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy, GetListDeliveryScheduleOutput, DeliveryScheduleServiceProxy
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { finalize } from 'rxjs/operators';
import { AppConsts } from '@shared/AppConsts';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { PrintSaleOrderComponent } from '@app/main/sale-orders/print-sale-order/print-sale-order.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { CacheService } from '../../shared/cache.service';
@Component({
    selector: 'app-view-sale-order',
    templateUrl: './view-sale-order.component.html',
    styleUrls: ['./view-sale-order.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewSaleOrderComponent extends PdfPreviewComponentBase implements OnInit {
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent; 
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    @ViewChild('confirmDeliverySchedulePopup') confirmDeliveryScheduleModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordDeliverySchedulePopupModal') confirmPasswordDeliveryScheduleModal: ConfirmPasswordPopupComponent;

    permissionLockId: number;
    isConfirm : boolean = false;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    model: SaleOrderDetailOutput;
    itemObj: any;
    unit: number = 1;
    index: number;
    orderDate: Date;
    eTd: Date;
    item: any;
    country: any;
    entity: EntityDtoOfGuid;
    id : any;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbol: string;
    symbolMultiCurrrency: string;
    
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.canSeePrice);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.delete);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.close);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.publish);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.void);

    canViewDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.detail);
    canCreateDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.create);
    canEditDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.update);
    canDeleteDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.delete);
    canVoidDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.void);
    canCloseDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.close);
    canDraftDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.draft);
    canPublishDeliverySchedule: boolean = this.permission.isGranted(PermissionName.tenant.customers.deliverySchedule.publish);
    canUpdateInventoryStatus: boolean = this.permission.isGranted(PermissionName.tenant.customers.saleOrder.updateInventoryStatus);
    
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock: GetListLockOutput[];

    deliverySchedules: GetListDeliveryScheduleOutput[] = [];
    activeTap: number = 1;
    cacheName = "view-sale-order-tab-cache";

    constructor(injector: Injector,
        private _saleOrderService: SaleOrderServiceProxy,
        private _deliveryScheduleService: DeliveryScheduleServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _cacheService: CacheService,
        private _lockService : LockServiceProxy,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ViewSaleOrder") + this.corarlApp);
    }

    get displayExchangeRate(): string {
        if (!this.model.exchangeRate || this.model.exchangeRate.fromCurrencyId == this.model.exchangeRate.toCurrencyId) return "";

        return `${this.model.exchangeRate.fromCurrencyCode}/${this.model.exchangeRate.toCurrencyCode} = ${this.model.exchangeRate.isInves ? "1/" + this.model.exchangeRate.bid : this.model.exchangeRate.ask}`;
    }

    get showExchangeRate(): boolean {
        return this.IsMultiCurrency && this.model && this.model.useExchangeRate && this.model.multiCurrency && +this.model.multiCurrency.id != this.model.currencyId;
    }

    delete(params: any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }
    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.orderDate);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == this.model.orderNumber
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordModal.show(checks);
                    return;
                }
            }
        }       
        this.removeData();
    }
    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._saleOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
        .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
        .subscribe((result) => {
            this.backToPrevious();           
        });
    }
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];
        this.isConfirm = false;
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

    ngOnInit() {
        this.initVariable();
        this.entity = new EntityDtoOfGuid();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.getDetail();
        this.lockInput.transactionLockType = [5];
        this.getLockTransaction();
        this.getDeliverySchedules();
        this.initTabFromCache();
    }

    initTabFromCache() {
        let cache = this._cacheService.getCache(this.cacheName);
        this.activeTap = cache ? cache : 1;
        if (this.activeTap == 2) {
            this.innerHeight = 300;
            this.setMinHeightTable();
        }
    }

    tabClick(tab: number) {
        this.activeTap = tab;
        this._cacheService.setCache(this.cacheName, this.activeTap);
        if (tab == 2) {
            this.innerHeight = 300;
            this.setMinHeightTable();
        }
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this.symbol = String(this.appSession.tenant.currency.code);
        this._saleOrderService.getDetail(this.entity.id).subscribe(res => {
            this.model = res;
            this.model.saleOrderItems = res.saleOrderItems.map(x => {
                x.discountRate = x.discountRate * 100;
                return x;
            });

            if (this.IsMultiCurrency == true && res.multiCurrency != null) {
                this.symbolMultiCurrrency = res.multiCurrency.code;
            }
            if ( res.multiCurrency != null && this.currency == res.multiCurrency.code) {

                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }

            this.orderDate = new Date(res.orderDate.toString());
            this.eTd = new Date(res.etd.toString());
            this.loading = false;
        });
    }
    printSaleOrder() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._saleOrderService.print(this.entity).pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                let filePath = AppConsts.remoteServiceBaseUrl + result.fileUrl;
                //this.viewSaleOrderPrint.show(filePath);
                this.showPreview(filePath);
        });
    }
    private initVariable() {
        this.model = new SaleOrderDetailOutput();
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
        this.itemListsLock = new Array<GetListLockOutput>();
    }

    close(form: NgForm): void {
        this.reset(form);
        this.backToPrevious();
    }

    private reset(form: NgForm) {
        this.isSubmitted = false;
        form.reset();
        this.initVariable();
    }

    updateToPublish(params: any): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._saleOrderService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.backToPrevious();
                    });
                }
            }
        );
    }

    updateToClose(params: any) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._saleOrderService.updateStatusToClose(this.entity).subscribe((result) => {
                        this.backToPrevious();
                    });
                }
            }
        );
    }

    updateToVoid(params: any) {
        this.message.confirm(
            this.l('VoidWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._saleOrderService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.backToPrevious();
                    });
                }
            }
        );
    }


    private getDeliverySchedules() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._saleOrderService.getListDeliverySchedules(this.entity.id).subscribe(result => {
            this.deliverySchedules = result.items;
            this.loading = false;
        });
    }


    updateDeliveryScheduleToVoid(params: any, index: number): void {
        this.message.confirm(
            this.l('VoidWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToVoid(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getDeliverySchedules();
                    });
                }
            }
        );
    }

    updateDeliveryScheduleToPublish(params: any, index: number): void {
        this.message.confirm(
            this.l('PublishWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToPublish(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getDeliverySchedules();
                    });
                }
            }
        );
    }

    updateDeliveryScheduleToClose(params: any, index: number) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateStatusToClose(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getDeliverySchedules();
                    });
                }
            }
        );
    }

    updateInventoryStatus(params: any, index: number): void {
        this.message.confirm(
            this.l('UpdateInventoryStatusWarningMessage', params.deliveryNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._deliveryScheduleService.updateInventoryStatus(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.getDeliverySchedules();
                    });
                }
            }
        );
    }

    scheduleId: string;

    deleteDeliverySchedule(params: any, index: number): void {
        this.scheduleId = params.id;
        this.index = index;
        this.confirmDeliveryScheduleModal.show(params);
    }

    confirmDeliverySchedule(params: any) {
        //validate lock     
        if (this.itemListsLock) {
            for (let lock of this.itemListsLock) {
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.finalDeliveryDate);
                let days = orderDate.diff(lockDate, "days");

                let checks = lock.permissionLocks == undefined ? undefined :
                    lock.permissionLocks.filter(s =>
                        s.lockAction == 3 &&
                        s.transactionNo == params.deliveryNo
                    );

                if (days <= 0 && (checks != undefined && checks.length)) {
                    this.confirmPasswordDeliveryScheduleModal.show(checks);
                    return;
                }
            }
        }
        this.removeDeliveryScheduleData();
    }
    removeDeliveryScheduleData() {
        this.entity.id = this.scheduleId;
        this.primengTableHelper.showLoadingIndicator();
        this._deliveryScheduleService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('DeleteSuccessfully'));
                this.getDeliverySchedules();
            });
    }
    confirmPasswordDeliverySchedule(event?: number) {
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeDeliveryScheduleData();
        this.itemListsLock = [];
        this.isConfirm = false;
    }
    
}
