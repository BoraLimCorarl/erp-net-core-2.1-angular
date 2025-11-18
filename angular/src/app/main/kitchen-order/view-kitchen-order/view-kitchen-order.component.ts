import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { PdfPreviewComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import * as moment from 'moment';
import {
    EntityDtoOfGuid, CAddress as Address,
    GetListViewHistoryInput, ReceivePaymentServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy,
    KitchenOrderServiceProxy,
    KitchendOrderDetailOutput,
    CreateKitchenOrderItemAndBOMItemInput,
    CreateOrUpdateKitchenOrderItemInput
} from '@shared/service-proxies/service-proxies';
import { Title } from '@angular/platform-browser';
import { NgForm } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BrowseBomForKitchenOrderComponent } from '../browse-bom-for-kitchen-order/browse-bom-for-kitchen-order.component';

@Component({
    selector: 'app-view-kitchen-order',
    templateUrl: './view-kitchen-order.component.html',
    styleUrls: ['./view-kitchen-order.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewKitchenOrderComponent extends PdfPreviewComponentBase implements OnInit {

    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    roundingCost: number = this.appSession.tenant.accountCycle != null ? this.appSession.tenant.accountCycle.roundingDigit : 2;
    canViewHistory: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.viewInvoiceHistory);
    canDraft: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToDraft);
    canVoid: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToVoid);
    canPublish: boolean = this.permission.isGranted(PermissionName.tenant.customers.receivePayment.updateToPublish);
    loading: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canSeePrice);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.update);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.delete);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.canViewAccount);
    canChooseAccounts: boolean = this.permission.isGranted(PermissionName.tenant.customers.invoice.chooseAccounts);
    model: KitchendOrderDetailOutput;
    date: Date;
    orderDate: Date;
    issueDate: Date;
    IsCurrency: boolean = false;
    IsMultiCurrency: boolean = false;
    symbolMultiCurrrency: string;
    etd: Date;
    moreSetting: boolean = false;
    title: string;
    activeTap: number;
    viewHistory: boolean = false;
    isAccount: boolean;
    entity: EntityDtoOfGuid;
    symbol: string;
    receivePaymentInput: GetListViewHistoryInput;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    constructor(injector: Injector,
        private _kitchenOrderService: KitchenOrderServiceProxy,
        private titleService: Title,
        private _lockService : LockServiceProxy,
        private _receivePaymentService: ReceivePaymentServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute) {
        super(injector);
        this.titleService.setTitle(this.l("ViewKitchenOrder") + this.corarlApp);
    }


    ngOnInit() {
        this.symbol = String(this.appSession.tenant.currency.code);
        this.entity = new EntityDtoOfGuid();
        this.model = new KitchendOrderDetailOutput();
        this.getDetail();
        this.receivePaymentInput = new GetListViewHistoryInput();
        this.IsMultiCurrency = this.appSession.tenant.isMultiCurrency;
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [7];
        this.getLockTransaction();

    }

    private getDetail() {      
        this.symbol = String(this.appSession.tenant.currency.code);
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._kitchenOrderService.getDetail(this.entity.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            if (this.IsMultiCurrency == true && x.multiCurrency != null)
            {
                this.symbolMultiCurrrency = x.multiCurrency.code;
            }
            if (this.currency == x.multiCurrency.code) {

                this.IsCurrency = false;
            }
            else {
                this.IsCurrency = true;
            }       
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            this.model.orderItems = x.orderItems.map(i => {
                i.discountRate = i.discountRate * 100;
                i.bomName = i.bomName;
                return i;
            });          
        });
    }

    
    viewBomItem(param :CreateOrUpdateKitchenOrderItemInput, index :number) {
        let modalRef = this.modalService.show(
            BrowseBomForKitchenOrderComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-full',
                
                initialState: {                  
                   bomId : param.bomId,
                   itemIds : [param.itemId],   
                   bomName : param.bomName,
                   isView : true,
                  orderItem: param,                                        
                },
                ignoreBackdropClick: true,
            }
        );
        modalRef.content.onSelect.subscribe((result: any) => {        
        });
        
    }


  

    close(form: NgForm): void {
        this.backToPrevious();
    }
    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
    }

    removeData(){
        this.primengTableHelper.showLoadingIndicator();
        this._kitchenOrderService.remove(this.isConfirm, this.permissionLockId, this._route.snapshot.params['id'])
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.backToPrevious();
            });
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

    confirm(params: any) {  
        //validate lock     
        if(this.itemListsLock){
            for(let lock of this.itemListsLock){
                let lockDate = moment(new Date(lock.lockDate.year(), lock.lockDate.month(), lock.lockDate.date(), 0, 0, 0));
                let orderDate = moment(params.date);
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
    confirmPassword(event?: number){
        this.isConfirm = true;
        this.permissionLockId = event;
        this.removeData();
        this.itemListsLock = [];      
        this.isConfirm = false;
    }
   
    private updateToDraft(params: any, index: number): void {
        this.message.confirm(
            this.l('DraftWarningMessage', params.journalNo),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.entity.id = params.id;
                    this._receivePaymentService.updateStatusToDraft(this.entity).subscribe((result) => {
                        this.primengTableHelper.records[index].status = 1;
                        this.notify.info(this.l('SavedSuccessfully'));
                    });
                }
            }
        );
    }

}
