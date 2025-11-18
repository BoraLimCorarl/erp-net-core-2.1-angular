import { Component, OnInit, Injector, ViewChild} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ActivatedRoute } from '@angular/router';
import {
    ItemReceiptCustomerCreditServiceProxy, CAddress as Address,
    EntityDtoOfGuid, ItemReceiptCustomerCreditDetailOutput, GetListFindLockInput, GetListLockOutput, LockServiceProxy
} from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { ConfirmPopupComponent } from '@app/shared/common/custom/confirm-popup.component';
import { ConfirmPasswordPopupComponent } from '@app/shared/common/custom/confirm-password-popup.component';
import * as moment from 'moment';
import { ViewItemBatchNoPopupComponent } from '../batch-no/view-item-batch-no-popup/view-item-batch-no-popup.component';
import { BsModalService } from '../../../../node_modules/ngx-bootstrap';
@Component({
    selector: 'app-item-receipt-customer-credits',
    templateUrl: './item-receipt-customer-credits.component.html',
    styleUrls: ['./item-receipt-customer-credits.component.css'],
    animations: [appModuleAnimation()]
})
export class ItemReceiptCustomerCreditsComponent extends AppComponentBase implements OnInit {

    loading: boolean = false;
    @ViewChild('confirmPopup') confirmModal: ConfirmPopupComponent;
    @ViewChild('confirmPasswordPopupModal') confirmPasswordModal: ConfirmPasswordPopupComponent;
    model: ItemReceiptCustomerCreditDetailOutput;
    date: Date;
    orderDate: Date;
    invoiceDate: Date;
    entity: EntityDtoOfGuid;
    moreSetting: boolean = false;
    canSeePrice: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canSeePrice);
    canDelete: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.delete) ||  this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.delete) ;
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.update) || this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.update) ;
    canSeePriceInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canSeePrice);
    canEditAccountInventoryTransaction: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canEditAccount);
    canViewAccount: boolean = this.permission.isGranted(PermissionName.tenant.inventory.inventoryTransaction.canViewAccount) || this.permission.isGranted(PermissionName.tenant.vendors.itemReceipt.canViewAccount) ;

    permissionLockId: number;
    isConfirm : boolean = false;
    lockInput : GetListFindLockInput = new GetListFindLockInput();
    itemListsLock : GetListLockOutput[];
    id : any;
    constructor(injector: Injector,
        private _itemReceiptCustomerCreditService: ItemReceiptCustomerCreditServiceProxy,
        private titleService: Title,
        private _lockService: LockServiceProxy,
        private modalService: BsModalService,
        private _route: ActivatedRoute) {
        super(injector);
        //this.titleService.setTitle(this.l("ViewItemIssue") + this.corarlApp);
    }

    ngOnInit() {
        this.entity = new EntityDtoOfGuid();
        this.model = new ItemReceiptCustomerCreditDetailOutput();
        this.getDetail();

        this.itemListsLock = new Array<GetListLockOutput>();
        this.lockInput.transactionLockType = [2,10];
        this.getLockTransaction();
    }


    removeData(){
        this.entity.id = this.id;
        this.primengTableHelper.showLoadingIndicator();
        this._itemReceiptCustomerCreditService.delete(this.isConfirm, this.permissionLockId, this.id)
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


    //delete(): void {
    //    this.message.confirm(
    //        this.l('DeleteWarningMessage', this.model.receiveNo),
    //        (isConfirmed) => {
    //            if (isConfirmed) {
    //                this.entity.id = this._route.snapshot.params['id'];
    //                this.loading = true;
    //                this._itemReceiptCustomerCreditService.delete(this.entity.id)
    //                    .pipe(finalize(() => this.loading = false))
    //                    .subscribe((result) => {
    //                        this.backToPrevious();
    //                    });
    //            }
    //        }
    //    );
    //}

    delete(params : any): void {
        this.id = params.id;
        this.confirmModal.show(params);
    }

    private getDetail() {
        this.loading = true;
        this.entity.id = this._route.snapshot.params['id'];
        this._itemReceiptCustomerCreditService.getDetail(this.entity.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
                this.model.items = x.items.map(i => {
                    i.discountRate = i.discountRate * 100;
                    return i;
                });
                this.date = this.toLocalDate(x.date);
            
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
