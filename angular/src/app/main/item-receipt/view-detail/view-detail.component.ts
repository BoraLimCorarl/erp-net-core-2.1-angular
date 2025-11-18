import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    ItemReceiptServiceProxy, CAddress as Address, 
    EntityDtoOfGuid, ItemReceiptDetailOutput, LockServiceProxy, GetListFindLockInput, GetListLockOutput
} from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import * as moment from 'moment';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import { BsModalService } from '../../../../../node_modules/ngx-bootstrap';
import { ViewItemBatchNoPopupComponent } from '../../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
@Component({
    selector: 'app-view-detail',
    templateUrl: './view-detail.component.html',
    styleUrls: ['./view-detail.component.css'],
    animations: [appModuleAnimation()]
})
export class ViewDetailComponent extends AppComponentBase implements OnInit {

    loading: boolean = false;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    model: ItemReceiptDetailOutput;
    date: Date;
    billDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);;
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.delete) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete);
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.update) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update);;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) ||
                              this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount);

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    constructor(injector: Injector, private _itemReceiptService: ItemReceiptServiceProxy,
        private _route: ActivatedRoute, 
        private titleService: Title,
        private modalService: BsModalService,
        private _lockService : LockServiceProxy) {
        super(injector);
       
    }


    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new ItemReceiptDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
    }

    delete(params : any): void {
        this.id = params.id
        this.confirmModal.show(params);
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

    
    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemReceiptService.getDetail(this.entity.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
            this.model = x;
            this.model.itemReceiptItems = x.itemReceiptItems.map(i => {
                i.discountRate = i.discountRate * 100;
                return i;
            });
            this.date = this.toLocalDate(x.date);

            if (this.model.billNo != null) {
                this.billDate = this.toLocalDate(x.billDate);
            }
            this.model.billingAddress = x.billingAddress ? x.billingAddress : new Address();
            this.model.shippingAddress = x.shippingAddress ? x.shippingAddress : new Address();
            let newTitle = `${this.l("ViewOnDetail")} ${this.l("ItemReceipt")} (${x.transactionTypeName})`;
            this.titleService.setTitle(newTitle + this.corarlApp);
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
