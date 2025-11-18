import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    PhysicalCountServiceProxy, CAddress as Address,
    EntityDtoOfGuid, ItemReceiptPhysicalCountDetailOutput, ItemReceiptServiceProxy, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import * as moment from 'moment';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { ViewItemBatchNoPopupComponent } from '../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';

@Component({
    selector: 'app-item-receipt-physical-count',
    templateUrl: './item-receipt-physical-count.component.html',
    animations: [appModuleAnimation()]
})
export class ItemReceiptPhysicalCountComponent extends AppComponentBase implements OnInit {
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.delete) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.update) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);
    loading: boolean = false;
    model: ItemReceiptPhysicalCountDetailOutput;
    date: Date;
    billDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;

    permissionLockId: number;
    isConfirm : boolean = false;    
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    constructor(injector: Injector,
        private _physicalCountService: PhysicalCountServiceProxy,
        private _itemReceiptService: ItemReceiptServiceProxy,
        private _route: ActivatedRoute,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("ViewItemReceiptTransfer") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new ItemReceiptPhysicalCountDetailOutput();
        this.getDetail();
        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
    }

    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._itemReceiptService.delete(this.isConfirm, this.permissionLockId, this.id)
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
                        s.transactionNo == this.model.receiveNo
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

    delete(params: any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._physicalCountService.getItemReceipt(this.entity.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.itemReceiptItems = x.itemReceiptItems.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                this.date = this.toLocalDate(x.date);
                this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
                this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            });
    }
    close(form: NgForm): void {
        this.backToPrevious();
    }

    viewItemBatchNos(item) {
        let modalRef = this.modalService.show(
            ViewItemBatchNoPopupComponent,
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
    }
}
