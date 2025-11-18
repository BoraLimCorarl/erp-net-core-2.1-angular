import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { NgForm } from '@angular/forms';
import { EditPopupComponent } from './../edit-popup/edit-popup.component';
import * as moment from 'moment';
import {
    PurchaseOrderServiceProxy, CAddress as Address, EntityDtoOfGuid, PurchaseOrderDetailOutput, VendorSummaryOutput, LockServiceProxy, GetListLockOutput, GetListFindLockInput
} from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';

@Component({
    selector: 'app-view-detail',
    templateUrl: './view-detail.component.html',
    styleUrls: ['./view-detail.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewDetailComponent extends AppComponentBase implements OnInit {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    isSubmitted: boolean = false;
    moreSetting: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    model: PurchaseOrderDetailOutput;
    itemObj: any;
    unit: number = 1;
    index: number;
    orderDate: Date;
    eTa: Date;
    item: any;
    country: any;
    entity: EntityDtoOfGuid;
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.update);
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.canSeePrice);
    canClose: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.close);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.vendors.purchaseOrder.publish);

    id : any;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbol: string;
    symbolMultiCurrrency: string;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    constructor(injector: Injector,
        private _purchaseOrderService: PurchaseOrderServiceProxy,
        private _route: ActivatedRoute,
        private titleService: Title,
        private _lockService : LockServiceProxy,
    ) {
        super(injector);
        this.titleService.setTitle(this.l("ViewPurchaseOrder") + this.corarlApp);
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

    isConfirm: boolean;
    permissionLockId: number;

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
        this._purchaseOrderService.delete(this.isConfirm, this.permissionLockId, this.entity.id)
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
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [1];
        this.getLockTransaction();
    }

    private getDetail() {
        this.loading = true;
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity.id = this._route.snapshot.params['id'];
        this._purchaseOrderService.getDetail(this.entity.id).subscribe(res => {
            this.model = res;
            if (this.IsMultiCurrency == true && res.multiCurrency != null) {
                this.symbolMultiCurrrency = res.multiCurrency.code;
            }
            if (res.multiCurrency != null && this.currency == res.multiCurrency.code) {

                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }
            this.model.purchaseOrderItems = res.purchaseOrderItems.map(x => {
                x.discountRate = x.discountRate * 100;
                return x;
            });
            this.orderDate = new Date(res.orderDate.toString());
            this.eTa = new Date(res.eta.toString());
            this.loading = false;
        });
    }

    private initVariable() {
        this.model = new PurchaseOrderDetailOutput();
        this.model.vendor = new VendorSummaryOutput();
        this.model.subTotal = 0;
        this.model.total = 0;
        this.model.tax = 0;
        this.model.shippingAddress = new Address();
        this.model.billingAddress = new Address();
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
                    this._purchaseOrderService.updateStatusToPublish(this.entity).subscribe((result) => {                        
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.backToPrevious();
                    });
                }
            }
        );
    }

    updateToClose(params: any, index: number) {
        this.message.confirm(
            this.l('CloseWarningMessage', params.orderNumber),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._purchaseOrderService.updateStatusToClose(this.entity).subscribe((result) => {
                        this.notify.info(this.l('SavedSuccessfully'));
                        this.backToPrevious();
                    });
                }
            }
        );
    }
}
